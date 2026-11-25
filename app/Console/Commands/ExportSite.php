<?php

namespace App\Console\Commands;

use App\Site\Exporter;
use Illuminate\Console\Attributes\AsCommand;
use Illuminate\Console\Command;

#[AsCommand(name: 'site:export', description: 'Render the public website to static files for Vercel')]
class ExportSite extends Command
{
    protected $signature = 'site:export {dir? : Where to write it (default: storage/app/site-export)}';

    public function handle(Exporter $exporter): int
    {
        $dir = $this->argument('dir') ?: storage_path('app/site-export');
        $pages = $exporter->export($dir);
        $this->info('Exported '.implode(', ', $pages).' to '.$dir);

        return self::SUCCESS;
    }
}
