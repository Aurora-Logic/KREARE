<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Enquiry;
use App\Models\PageSection;
use App\Models\Setting;
use App\Content\Sections;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $request->validate([
            'from' => 'nullable|date',
            'to' => 'nullable|date|after_or_equal:from',
        ]);

        $tz = config('admin.timezone');
        $to = $request->input('to') ? Carbon::parse($request->input('to'), $tz)->endOfDay() : Carbon::now($tz)->endOfDay();
        $from = $request->input('from') ? Carbon::parse($request->input('from'), $tz)->startOfDay() : $to->copy()->subDays(29)->startOfDay();

        // Enquiries per day in the studio's time zone, every day present even when empty.
        $counts = Enquiry::query()->whereBetween('created_at', [$from->copy()->utc(), $to->copy()->utc()])->get(['created_at', 'kind'])
            ->groupBy(fn ($e) => $e->created_at->copy()->setTimezone($tz)->toDateString());
        $trend = [];
        for ($d = $from->copy(); $d->lte($to); $d->addDay()) {
            $day = $counts[$d->toDateString()] ?? collect();
            $trend[] = ['date' => $d->toDateString(), 'projects' => $day->where('kind', '!=', 'career')->count(), 'applications' => $day->where('kind', 'career')->count()];
        }

        $hidden = collect(PageSection::resolved())->filter(fn ($s) => ! $s['visible'])->keys()->map(fn ($k) => Sections::get($k)['label'])->values();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'new_enquiries' => Enquiry::query()->where('status', 'new')->where('kind', '!=', 'career')->count(),
                'new_applications' => Enquiry::query()->where('status', 'new')->where('kind', 'career')->count(),
                'in_range' => array_sum(array_map(fn ($d) => $d['projects'] + $d['applications'], $trend)),
                'hidden_sections' => $hidden,
            ],
            'trend' => $trend,
            'recentEnquiries' => Enquiry::query()->latest()->limit(5)->get()->map(fn ($e) => EnquiryController::row($e)),
            'recentActivity' => AuditLog::with('user')->orderByDesc('created_at')->limit(10)->get()->map(fn ($log) => [
                'id' => $log->id,
                'user' => $log->user?->name ?? 'System',
                'action' => $log->action,
                // The audit trait writes model_type; the template read a column that does not exist.
                'model' => $log->model_type,
                'created_at' => $log->created_at,
            ]),
            'publish' => [
                'configured' => filled(config('services.vercel.token')),
                'url' => config('services.vercel.site_url'),
                'publishedAt' => Setting::value('published_at'),
                'pending' => filled(Setting::value('content_changed_at')) && Setting::value('content_changed_at') > (Setting::value('published_at') ?? ''),
            ],
            'filters' => ['from' => $request->input('from'), 'to' => $request->input('to')],
        ]);
    }
}
