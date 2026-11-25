<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

#[Fillable(['key', 'value'])]
class Setting extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    /**
     * Fallbacks keep the site rendering if a key was never saved (fresh
     * install, or a field added after the settings were last edited).
     */
    public const DEFAULTS = [
        // contact
        'phone' => '+91 816 999 5227',
        'email' => 'hello@krearemedia.com',
        'notify_email' => 'hello@krearemedia.com',
        'instagram' => 'krearemedia',
        'address' => '401, Crescent Tower, Off New Link Road, Veera Desai Industrial Estate, Andheri West, Mumbai 400102',
        // search and sharing
        'seo_title' => 'KREARE — CREATED BY HUMANS.',
        'seo_description' => 'KREARE brings brands, artists and creative possibilities together. A premium 360° media and marketing agency in Mumbai. Content · Branding · Production.',
        'share_title' => 'KREARE — CREATED BY HUMANS.',
        'share_description' => 'Not a conventional agency. Content · Branding · Production.',
        'share_image' => 'img/og.jpg',
        'favicon' => 'img/icon.png',
        'allow_indexing' => '1',
        // brand marks
        'logo_light' => 'img/mark.png',
        'logo_red' => 'img/mark-red.png',
    ];

    /** @return array<string, string> */
    public static function allValues(): array
    {
        $stored = Cache::rememberForever('settings', fn () => static::query()->pluck('value', 'key')->all());

        return array_merge(static::DEFAULTS, array_filter($stored, fn ($v) => filled($v)));
    }

    public static function value(string $key): ?string
    {
        return static::allValues()[$key] ?? null;
    }

    /**
     * Content saved: the static website is now behind. Written straight to
     * the table (no model events), so marking a change is never a change.
     */
    public static function markChanged(): void
    {
        static::query()->getConnection()->table('settings')->updateOrInsert(['key' => 'content_changed_at'], ['value' => now()->toIso8601String(), 'updated_at' => now()]);
        Cache::forget('settings');
    }

    public static function markPublished(): void
    {
        static::query()->getConnection()->table('settings')->updateOrInsert(['key' => 'published_at'], ['value' => now()->toIso8601String(), 'updated_at' => now()]);
        Cache::forget('settings');
    }

    /** @param array<string, ?string> $values */
    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            static::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget('settings');
    }
}
