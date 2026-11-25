<?php

namespace App\Site;

use App\Models\Setting;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use RuntimeException;
use Symfony\Component\Finder\Finder;

/**
 * Exports the website and sends it to Vercel through its REST API, so the
 * server needs no Node and no Vercel CLI: only VERCEL_TOKEN.
 */
class Publisher
{
    private const API = 'https://api.vercel.com';

    public function configured(): bool
    {
        return filled(config('services.vercel.token')) && filled(config('site.url'));
    }

    /** @return string the live address */
    public function publish(): string
    {
        $dir = storage_path('app/site-export');
        // Its own process: the export bends URL and config state while it renders.
        $run = Process::path(base_path())->timeout(300)->run([PHP_BINARY, 'artisan', 'site:export', $dir]);
        if (! $run->successful()) {
            throw new RuntimeException(trim($run->errorOutput() ?: $run->output()) ?: 'The export failed.');
        }

        $files = [];
        foreach (Finder::create()->files()->in($dir)->ignoreDotFiles(false) as $file) {
            $bytes = $file->getContents();
            $sha = sha1($bytes);
            $this->api()->withHeaders(['x-vercel-digest' => $sha, 'Content-Type' => 'application/octet-stream'])
                ->withBody($bytes, 'application/octet-stream')
                ->post('/v2/files'.$this->team())->throw();
            $files[] = ['file' => str_replace('\\', '/', $file->getRelativePathname()), 'sha' => $sha, 'size' => strlen($bytes)];
        }

        $deployment = $this->api()->post('/v13/deployments'.$this->team(['skipAutoDetectionConfirmation' => 1]), [
            'name' => config('services.vercel.project'),
            'project' => config('services.vercel.project'),
            'target' => 'production',
            'files' => $files,
            'projectSettings' => ['framework' => null, 'buildCommand' => null, 'installCommand' => null, 'outputDirectory' => null],
        ])->throw()->json();

        // Wait for it to go live, so "Published" is only said when it is true.
        for ($i = 0; $i < 60; $i++) {
            $state = $this->api()->get('/v13/deployments/'.$deployment['id'].$this->team())->throw()->json('readyState');
            if ($state === 'READY') {
                break;
            }
            if (in_array($state, ['ERROR', 'CANCELED'], true)) {
                throw new RuntimeException("Vercel says the deployment ended in $state.");
            }
            sleep(2);
        }

        Setting::markPublished();
        File::deleteDirectory($dir);

        return config('site.url');
    }

    private function api()
    {
        return Http::baseUrl(self::API)->withToken(config('services.vercel.token'))->acceptJson()->timeout(60);
    }

    private function team(array $query = []): string
    {
        $query += array_filter(['teamId' => config('services.vercel.team')]);

        return $query ? '?'.http_build_query($query) : '';
    }
}
