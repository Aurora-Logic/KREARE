<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Blade;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Anything the website shows changed: the static copy on Vercel is now behind.
        foreach ([\App\Models\PageSection::class, \App\Models\Setting::class, \App\Models\Service::class, \App\Models\Discipline::class, \App\Models\Client::class, \App\Models\TalentPhoto::class, \App\Models\Faq::class, \App\Models\Opening::class] as $model) {
            $model::saved(fn () => \App\Models\Setting::markChanged());
            $model::deleted(fn () => \App\Models\Setting::markChanged());
        }

        // Admin-entered copy keeps its line breaks, and nothing else of HTML.
        Blade::directive('br', fn (string $expr) => "<?php echo nl2br(e($expr), false); ?>");

        // A person sends one or two enquiries; anything past this is a script
        // filling the inbox and the disk with signature files.
        RateLimiter::for('enquiries', fn (Request $request) => [
            Limit::perMinute(5)->by($request->ip()),
            Limit::perDay(30)->by($request->ip()),
        ]);
    }
}
