<?php

namespace App\Http\Controllers;

use App\Content\Media;
use App\Content\Sections;
use App\Models\Client;
use App\Models\Discipline;
use App\Models\Faq;
use App\Models\PageSection;
use App\Models\Service;
use App\Models\Setting;
use App\Models\TalentPhoto;
use Illuminate\View\View;

class HomeController extends Controller
{
    public function __invoke(): View
    {
        $sections = PageSection::resolved();
        $c = array_map(fn ($s) => $s['content'], $sections);
        $show = array_map(fn ($s) => $s['visible'], $sections);

        // Section numbers count only the sections that are shown, so hiding
        // one never leaves a gap in 01, 02, 03…
        $num = [];
        $next = 1;
        foreach (Sections::all() as $key => $section) {
            if ($section['numbers'] > 0 && $show[$key]) {
                $num[$key] = $next;
                $next += $section['numbers'];
            }
        }

        $h = $c['header'];
        $nav = array_filter([
            'who' => $show['who'] ? $h['navStudio'] : null,
            'services' => $show['services'] ? $h['navServices'] : null,
            'talent' => $show['talent'] ? $h['navTalent'] : null,
            'clients' => $show['clients'] ? $h['navClients'] : null,
            'founder' => $show['founder'] ? $h['navFounder'] : null,
        ]);

        $s = Setting::allValues();

        return view('home', [
            'c' => $c,
            'show' => $show,
            'num' => $num,
            'nav' => $nav,
            'logo' => Media::url($s['logo_light']),
            's' => $s,
            'seo' => $this->seo($s, $c),
            'services' => Service::query()->visible()->get(),
            'disciplines' => Discipline::query()->visible()->get(),
            'clients' => Client::query()->visible()->get(),
            // Row 1 then row 2: the lightbox steps through them in this order.
            'talent' => TalentPhoto::query()->visible()->reorder()->orderBy('row')->orderBy('sort')->orderBy('id')->get(),
            'faqs' => Faq::query()->visible()->get(),
        ]);
    }

    /** @return array<string, mixed> */
    private function seo(array $s, array $c): array
    {
        $instagram = 'https://instagram.com/'.$s['instagram'];

        return [
            'title' => $s['seo_title'],
            'description' => $s['seo_description'],
            'shareTitle' => $s['share_title'],
            'shareDescription' => $s['share_description'],
            'shareImage' => Media::url($s['share_image']),
            'favicon' => Media::url($s['favicon']),
            'index' => $s['allow_indexing'] === '1',
            // What search engines read about the studio itself.
            'jsonLd' => [
                '@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => 'KREARE',
                'slogan' => $c['hero']['title'],
                'description' => $s['seo_description'],
                'url' => url('/'),
                'logo' => Media::url($s['favicon']),
                'image' => Media::url($s['share_image']),
                'email' => $s['email'],
                'telephone' => preg_replace('/[^\d+]/', '', $s['phone']),
                'address' => ['@type' => 'PostalAddress', 'streetAddress' => $s['address'], 'addressCountry' => 'IN'],
                'founder' => ['@type' => 'Person', 'name' => $c['founder']['name']],
                'sameAs' => [$instagram],
            ],
        ];
    }
}
