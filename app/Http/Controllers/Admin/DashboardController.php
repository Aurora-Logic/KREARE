<?php

namespace App\Http\Controllers\Admin;

use App\Content\Sections;
use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use App\Models\PageSection;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __invoke(): JsonResponse
    {
        $resolved = PageSection::resolved();
        $hidden = array_keys(array_filter($resolved, fn ($s) => ! $s['visible']));

        // Enquiries per day for the last 14 days, in India time, including empty days.
        $from = now('Asia/Kolkata')->startOfDay()->subDays(13);
        $counts = Enquiry::query()->where('created_at', '>=', $from->copy()->utc())->pluck('created_at')
            ->countBy(fn ($at) => $at->copy()->setTimezone('Asia/Kolkata')->format('Y-m-d'));
        $daily = [];
        for ($d = $from->copy(); $d->lte(now('Asia/Kolkata')); $d->addDay()) {
            $daily[] = ['label' => $d->format('j M'), 'value' => $counts[$d->format('Y-m-d')] ?? 0];
        }

        $last = PageSection::query()->latest('updated_at')->first();

        return response()->json([
            'newEnquiries' => Enquiry::query()->where('status', 'new')->count(),
            'enquiriesMonth' => Enquiry::query()->where('created_at', '>=', now('Asia/Kolkata')->startOfMonth()->utc())->count(),
            'hiddenSections' => array_map(fn ($k) => ['key' => $k, 'label' => Sections::get($k)['label']], $hidden),
            'lastEdit' => $last ? ['key' => $last->key, 'label' => Sections::get($last->key)['label'] ?? $last->key, 'at' => $last->updated_at->toIso8601String()] : null,
            'daily' => $daily,
            'recent' => Enquiry::query()->latest()->limit(5)->get()->map(fn ($e) => EnquiryController::toApi($e)),
        ]);
    }
}
