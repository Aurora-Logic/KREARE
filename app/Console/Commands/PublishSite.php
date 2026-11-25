<?php

namespace App\Console\Commands;

use App\Models\Setting;
use App\Site\Publisher;
use Illuminate\Console\Attributes\AsCommand;
use Illuminate\Console\Command;

#[AsCommand(name: 'site:publish', description: 'Export the website and publish it to Vercel')]
class PublishSite extends Command
{
    protected $signature = 'site:publish {--if-changed : Only when content changed since the last publish, and has been quiet for a while}';

    public function handle(Publisher $publisher): int
    {
        if (! $publisher->configured()) {
            $this->warn('Not set up: VERCEL_TOKEN and SITE_URL are needed in .env.');

            return self::SUCCESS;
        }
        if ($this->option('if-changed')) {
            $changed = Setting::value('content_changed_at');
            $quiet = config('site.auto_publish_after');
            if (! $quiet || ! $changed || $changed <= (Setting::value('published_at') ?? '') || now()->subMinutes($quiet)->toIso8601String() < $changed) {
                return self::SUCCESS;
            }
        }

        $this->info('Published to '.$publisher->publish());

        return self::SUCCESS;
    }
}
