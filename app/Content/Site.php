<?php

namespace App\Content;

use App\Models\PageSection;
use App\Models\Setting;

/**
 * What every page of the site shares: the content, which sections are
 * shown, the menu, the logos and the head's SEO. The home page and the
 * careers page both start from here, so they never disagree.
 */
final class Site
{
    /**
     * Where a form posts. Served by Laravel it is this app's own route; in
     * the static export (config site.static) it is the backend's public API.
     */
    public static function formUrl(string $form): string
    {
        if (config('site.static')) {
            // No public backend yet: the form says so and offers the email address instead.
            $backend = config('site.backend_url');

            return $backend ? $backend.($form === 'apply' ? '/api/public/careers/apply' : '/api/public/enquiries') : '';
        }

        return $form === 'apply' ? route('careers.apply') : route('enquiries.store');
    }

    /** @return array<string, mixed> */
    public static function shared(string $page): array
    {
        $sections = PageSection::resolved();
        $c = array_map(fn ($s) => $s['content'], $sections);
        $show = array_map(fn ($s) => $s['visible'], $sections);
        $s = Setting::allValues();
        $h = $c['header'];

        // Off the home page the menu's anchors point back to it.
        $base = $page === 'home' ? '' : url('/');
        $nav = array_filter([
            "$base#who" => $show['who'] ? $h['navStudio'] : null,
            "$base#services" => $show['services'] ? $h['navServices'] : null,
            "$base#talent" => $show['talent'] ? $h['navTalent'] : null,
            "$base#clients" => $show['clients'] ? $h['navClients'] : null,
            "$base#founder" => $show['founder'] ? $h['navFounder'] : null,
        ]);
        $extra = array_filter([
            "$base#faq" => $show['faq'] ? $h['navFaq'] : null,
            url('/careers') => $show['careers'] ? $h['navCareers'] : null,
        ]);

        return [
            'page' => $page,
            'c' => $c,
            'show' => $show,
            'num' => Sections::numbers($show),
            'nav' => $nav,
            'navMore' => $extra,
            'contactHref' => "$base#contact",
            's' => $s,
            'logo' => Media::url($s['logo_light']),
            'seo' => self::seo($s, $c),
        ];
    }

    /** @return array<string, mixed> */
    private static function seo(array $s, array $c): array
    {
        return [
            'title' => $s['seo_title'],
            'description' => $s['seo_description'],
            'canonical' => url('/'),
            'shareTitle' => $s['share_title'],
            'shareDescription' => $s['share_description'],
            'shareImage' => Media::url($s['share_image']),
            'favicon' => Media::url($s['favicon']),
            'index' => $s['allow_indexing'] === '1',
            // What search engines read about the studio itself.
            'jsonLd' => [self::organization($s, $c)],
        ];
    }

    /** @return array<string, mixed> */
    public static function organization(array $s, array $c): array
    {
        return [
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
            'address' => ['@type' => 'PostalAddress', 'streetAddress' => $s['address'], 'addressLocality' => 'Mumbai', 'addressCountry' => 'IN'],
            'founder' => ['@type' => 'Person', 'name' => $c['founder']['name']],
            'sameAs' => ['https://instagram.com/'.$s['instagram']],
        ];
    }
}
