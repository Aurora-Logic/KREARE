<?php

namespace App\Http\Controllers;

use App\Content\Media;
use App\Content\Site;
use App\Http\Requests\StoreApplicationRequest;
use App\Mail\NewEnquiry;
use App\Models\Enquiry;
use App\Models\Opening;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\View\View;
use Throwable;

class CareersController extends Controller
{
    public function index(): View
    {
        $shared = Site::shared('careers');
        abort_unless($shared['show']['careers'], 404);
        $x = $shared['c']['careers'];
        $openings = Opening::query()->visible()->get();

        $seo = $shared['seo'];
        $seo['title'] = $x['seoTitle'];
        $seo['description'] = $x['seoDescription'];
        $seo['canonical'] = url('/careers');
        // Each open role as a JobPosting, so it can appear in Google's job listings.
        foreach ($openings as $o) {
            $seo['jsonLd'][] = [
                '@context' => 'https://schema.org',
                '@type' => 'JobPosting',
                'title' => $o->title,
                'description' => nl2br(e($o->summary."\n\n".$o->description)),
                'datePosted' => $o->created_at->toDateString(),
                'validThrough' => $o->updated_at->copy()->addMonths(3)->toDateString(),
                'employmentType' => Opening::TYPES[$o->type][1] ?? 'OTHER',
                'hiringOrganization' => ['@type' => 'Organization', 'name' => 'KREARE', 'sameAs' => url('/'), 'logo' => Media::url($shared['s']['favicon'])],
                'jobLocation' => ['@type' => 'Place', 'address' => ['@type' => 'PostalAddress', 'streetAddress' => $shared['s']['address'], 'addressLocality' => 'Mumbai', 'addressCountry' => 'IN']],
                'directApply' => true,
                'url' => url('/careers').'#role-'.$o->id,
            ];
        }

        return view('careers', ['seo' => $seo, 'x' => $x, 'openings' => $openings] + $shared);
    }

    public function apply(StoreApplicationRequest $request): JsonResponse|RedirectResponse
    {
        abort_unless(\App\Models\PageSection::resolved()['careers']['visible'], 404);

        if (filled($request->input('website'))) {
            return $this->done($request->expectsJson());
        }

        $data = $request->validated();
        $opening = isset($data['opening_id']) ? Opening::query()->find($data['opening_id']) : null;

        $enquiry = Enquiry::query()->create([
            'kind' => 'career',
            'opening_id' => $opening?->id,
            'role' => $opening?->title ?? 'General application',
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'portfolio_url' => $data['portfolio_url'] ?? null,
            'message' => $data['message'],
            'ip' => $request->ip(),
            'user_agent' => Str::limit((string) $request->userAgent(), 490, ''),
        ]);

        try {
            Mail::to(Setting::value('notify_email'))->send(new NewEnquiry($enquiry));
        } catch (Throwable $e) {
            report($e);
        }

        return $this->done($request->expectsJson());
    }

    private function done(bool $json): JsonResponse|RedirectResponse
    {
        return $json
            ? response()->json(['ok' => true], 201)
            : redirect()->to(url('/careers').'#apply')->with('applied', true);
    }
}
