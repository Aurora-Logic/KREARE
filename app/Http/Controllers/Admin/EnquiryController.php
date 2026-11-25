<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Traits\Auditable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

/** Everyone who signed the card, and everyone who applied for a role. */
class EnquiryController extends Controller
{
    use Auditable;

    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(array_keys(Enquiry::STATUSES))],
            'kind' => ['nullable', Rule::in(['project', 'career'])],
        ]);

        $query = Enquiry::query()->latest();
        if (filled($filters['search'] ?? null)) {
            $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $filters['search']).'%';
            $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like)
                ->orWhere('message', 'like', $like)->orWhere('role', 'like', $like));
        }
        if (filled($filters['status'] ?? null)) {
            $query->where('status', $filters['status']);
        }
        if (filled($filters['kind'] ?? null)) {
            $query->where('kind', $filters['kind']);
        }

        $page = $query->paginate(20)->withQueryString()->through(fn (Enquiry $e) => self::row($e));

        return Inertia::render('Admin/Enquiries/Index', [
            'enquiries' => $page,
            'filters' => $filters,
            'statuses' => Enquiry::STATUSES,
        ]);
    }

    public function show(Enquiry $enquiry): Response
    {
        return Inertia::render('Admin/Enquiries/Show', [
            'enquiry' => self::row($enquiry) + [
                'ip' => $enquiry->ip,
                'userAgent' => $enquiry->user_agent,
            ],
            'statuses' => Enquiry::STATUSES,
        ]);
    }

    public function update(Request $request, Enquiry $enquiry): RedirectResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(array_keys(Enquiry::STATUSES))]]);
        $changes = ['status' => [$enquiry->status, $data['status']]];
        $enquiry->update($data);
        $this->audit('updated', $enquiry, $changes);

        return back()->with('success', 'Marked as '.strtolower(Enquiry::STATUSES[$data['status']]).'.');
    }

    public function destroy(Enquiry $enquiry): RedirectResponse
    {
        $enquiry->delete();
        $this->audit('deleted', $enquiry);

        return redirect()->route('admin.enquiries.index')->with('success', 'Enquiry deleted.');
    }

    /** @return array<string, mixed> */
    public static function row(Enquiry $e): array
    {
        return [
            'id' => $e->id,
            'reference' => $e->reference,
            'name' => $e->name,
            'email' => $e->email,
            'phone' => $e->phone,
            'message' => $e->message,
            'status' => $e->status,
            'kind' => $e->kind === 'career' ? 'career' : 'project',
            'role' => $e->role,
            'portfolioUrl' => $e->portfolio_url,
            'createdAt' => $e->created_at?->toIso8601String(),
            'signatureUrl' => $e->signature_path ? route('enquiries.signature', $e) : null,
        ];
    }
}
