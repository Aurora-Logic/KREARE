<?php

namespace App\Site;

use App\Models\PageSection;
use App\Models\Setting;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\URL;
use RuntimeException;

/**
 * Renders the public website to static files for Vercel: the same pages
 * Laravel serves, with every link pointing at the static site and the two
 * forms posting to this app's public API. Run it in its own process
 * (php artisan site:export): it changes URL and config state for the
 * whole process while it renders.
 */
class Exporter
{
    public function export(string $dir): array
    {
        $site = config('site.url') ?: throw new RuntimeException('SITE_URL is not set: the export needs to know the address it will be served from.');

        URL::forceRootUrl($site);
        URL::forceScheme(parse_url($site, PHP_URL_SCHEME) ?: 'https');
        config([
            'app.url' => $site,
            'site.static' => true,
            'filesystems.disks.public.url' => $site.'/storage',
        ]);
        if (is_file(public_path('hot'))) {
            throw new RuntimeException('The Vite dev server is running (public/hot). Stop it and run npm run build first, or the export would point at localhost.');
        }

        File::deleteDirectory($dir);
        File::ensureDirectoryExists($dir);

        $pages = ['/' => 'index.html'];
        if (PageSection::resolved()['careers']['visible']) {
            $pages['/careers'] = 'careers/index.html';
        }
        foreach ($pages as $path => $file) {
            $this->write($dir.'/'.$file, $this->render($path));
        }
        $this->write($dir.'/404.html', view('errors.404')->render());
        $this->write($dir.'/robots.txt', $this->render('/robots.txt'));
        $this->write($dir.'/sitemap.xml', $this->render('/sitemap.xml'));

        foreach (['build', 'img', 'fonts'] as $folder) {
            File::copyDirectory(public_path($folder), $dir.'/'.$folder);
        }
        if (is_dir(storage_path('app/public/uploads'))) {
            File::copyDirectory(storage_path('app/public/uploads'), $dir.'/storage/uploads');
        }
        $this->write($dir.'/vercel.json', json_encode([
            'cleanUrls' => true,
            'trailingSlash' => false,
            'headers' => [
                ['source' => '/(.*)', 'headers' => [
                    ['key' => 'X-Content-Type-Options', 'value' => 'nosniff'],
                    ['key' => 'X-Frame-Options', 'value' => 'DENY'],
                    ['key' => 'Referrer-Policy', 'value' => 'strict-origin-when-cross-origin'],
                ]],
                ['source' => '/build/(.*)', 'headers' => [['key' => 'Cache-Control', 'value' => 'public, max-age=31536000, immutable']]],
            ],
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));

        return array_keys($pages);
    }

    private function render(string $path): string
    {
        $kernel = app(Kernel::class);
        $request = Request::create($path, 'GET', server: ['HTTP_HOST' => parse_url(config('site.url'), PHP_URL_HOST), 'HTTPS' => 'on']);
        $response = $kernel->handle($request);
        if ($response->getStatusCode() !== 200) {
            throw new RuntimeException("Rendering $path answered {$response->getStatusCode()}.");
        }
        $html = $response->getContent();
        // A page rendered for a visitor carries their CSRF token; a static file is shared by everyone.
        $html = preg_replace('/<meta name="csrf-token" content="[^"]*">/', '', $html);
        $html = preg_replace('/<input type="hidden" name="_token" value="[^"]*"[^>]*>/', '', $html);
        if (str_contains($html, '127.0.0.1') || str_contains($html, 'localhost')) {
            throw new RuntimeException("The export of $path still points at this machine. Check SITE_URL and BACKEND_URL.");
        }

        return $html;
    }

    private function write(string $file, string $content): void
    {
        File::ensureDirectoryExists(dirname($file));
        File::put($file, $content);
    }
}
