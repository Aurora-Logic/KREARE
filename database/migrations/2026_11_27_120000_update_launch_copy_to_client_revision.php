<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The client's 27 November revision changed some launch copy: Mumbai became
 * Bharat, a new founder quote, and a drawn arrow after "your logo here next?".
 * Code defaults only reach sections nobody has saved, so saved copies still
 * holding the old launch text are moved on here.
 * A value someone has since edited is not the old text, and is left alone.
 */
return new class extends Migration
{
    /** @var array<string, array<string, array{0: string, 1: string}>> section => field => [old, new] */
    private const SECTIONS = [
        'header' => ['clockCity' => ['Mumbai', 'Bharat']],
        'founder' => ['quote' => [
            'Every time something new comes out, I picture how it should meet the world.',
            'Where curiosity gets a little carried away, and the impossible starts looking interesting.',
        ]],
        'careers' => ['seoDescription' => [
            'Join KREARE, a 360° creative studio in Mumbai: content, branding and production, made by people.',
            'Join KREARE, a 360° creative studio in Bharat: content, branding and production, made by people.',
        ]],
        'footer' => ['copyright' => ['KREARE · Mumbai', 'KREARE · Bharat']],
        // The link now ends in a drawn arrow, so the typed one would be a second.
        'clients' => ['more' => ['your logo here next? →', 'your logo here next?']],
    ];

    private const SETTINGS = [
        'seo_description' => [
            'KREARE brings brands, artists and creative possibilities together. A premium 360° media and marketing agency in Mumbai. Content · Branding · Production.',
            'KREARE brings brands, artists and creative possibilities together. A premium 360° media and marketing agency in Bharat. Content · Branding · Production.',
        ],
    ];

    public function up(): void
    {
        $this->swap(0, 1);
    }

    public function down(): void
    {
        $this->swap(1, 0);
    }

    private function swap(int $from, int $to): void
    {
        foreach (self::SECTIONS as $key => $fields) {
            $row = DB::table('page_sections')->where('key', $key)->first();
            $content = $row ? json_decode($row->content ?? '[]', true) : null;
            if (! is_array($content)) {
                continue;
            }
            $changed = false;
            foreach ($fields as $field => $pair) {
                if (($content[$field] ?? null) === $pair[$from]) {
                    $content[$field] = $pair[$to];
                    $changed = true;
                }
            }
            if ($changed) {
                DB::table('page_sections')->where('key', $key)->update(['content' => json_encode($content, JSON_UNESCAPED_UNICODE)]);
            }
        }

        foreach (self::SETTINGS as $key => $pair) {
            DB::table('settings')->where('key', $key)->where('value', $pair[$from])->update(['value' => $pair[$to]]);
        }

        Cache::flush();
    }
};
