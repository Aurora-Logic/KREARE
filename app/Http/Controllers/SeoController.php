<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Discipline;
use App\Models\Faq;
use App\Models\PageSection;
use App\Models\Service;
use App\Models\Setting;
use App\Models\TalentPhoto;
use Illuminate\Http\Response;

class SeoController extends Controller
{
    /** Follows the admin's "Show in search engines" switch; the admin and API are never crawled. */
    public function robots(): Response
    {
        $lines = ['User-agent: *'];
        if (Setting::value('allow_indexing') === '1') {
            $lines[] = 'Disallow: /admin';
            $lines[] = 'Disallow: /api';
            $lines[] = '';
            $lines[] = 'Sitemap: '.url('/sitemap.xml');
        } else {
            $lines[] = 'Disallow: /';
        }

        return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    /** One page, dated by the last change to anything it shows. */
    public function sitemap(): Response
    {
        $changed = collect([PageSection::class, Service::class, Discipline::class, Client::class, TalentPhoto::class, Faq::class, Setting::class])
            ->map(fn ($model) => $model::query()->max('updated_at'))
            ->filter()
            ->max();

        $xml = '<?xml version="1.0" encoding="UTF-8"?>'."\n"
            .'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            .'<url><loc>'.e(url('/')).'</loc>'
            .($changed ? '<lastmod>'.\Illuminate\Support\Carbon::parse($changed)->toAtomString().'</lastmod>' : '')
            .'</url>'
            .(PageSection::resolved()['careers']['visible'] ? '<url><loc>'.e(url('/careers')).'</loc></url>' : '')
            .'</urlset>'."\n";

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
