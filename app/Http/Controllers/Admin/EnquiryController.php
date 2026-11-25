<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class EnquiryController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q'));
        $status = array_intersect(explode(',', (string) $request->query('status')), array_keys(Enquiry::STATUSES));

        $rows = Enquiry::query()
            ->when($q !== '', function ($query) use ($q) {
                $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
                $query->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like)->orWhere('message', 'like', $like)
                    ->orWhere('id', ltrim($q, '#0') === '' ? -1 : (int) ltrim($q, '#0')));
            })
            ->when($status, fn ($query) => $query->whereIn('status', $status))
            ->latest()->limit(500)->get();

        return response()->json(['data' => $rows->map(fn ($e) => self::toApi($e)), 'total' => $rows->count()]);
    }

    public function show(Enquiry $enquiry): JsonResponse
    {
        return response()->json(self::toApi($enquiry));
    }

    public function update(Request $request, Enquiry $enquiry): JsonResponse
    {
        $data = $request->validate(['status' => ['required', Rule::in(array_keys(Enquiry::STATUSES))]]);
        $enquiry->update($data);

        return response()->json(self::toApi($enquiry));
    }

    public function destroy(Enquiry $enquiry): JsonResponse
    {
        $enquiry->delete();

        return response()->json(null);
    }

    /** @return array<string, mixed> */
    public static function toApi(Enquiry $e): array
    {
        return [
            'id' => (string) $e->id,
            'reference' => $e->reference,
            'name' => $e->name,
            'email' => $e->email,
            'phone' => $e->phone,
            'message' => $e->message,
            'status' => $e->status,
            'createdAt' => $e->created_at?->toIso8601String(),
            'signatureUrl' => $e->signature_path ? route('enquiries.signature', $e) : null,
        ];
    }
}
