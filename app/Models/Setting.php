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
        'phone' => '+91 816 999 5227',
        'email' => 'hello@krearemedia.com',
        'notify_email' => 'hello@krearemedia.com',
        'instagram' => 'krearemedia',
        'address' => '401, Crescent Tower, Off New Link Road, Veera Desai Industrial Estate, Andheri West, Mumbai 400102',
        'founder_name' => 'Suriya',
        'founder_bio' => 'Suriya is curious by instinct. Whenever a new product appears, she is already picturing how it should meet the world: the story, the look, the moment. KREARE is that instinct turned into a studio, with her eye on every stage from first idea to final cut.',
        'founder_quote' => 'Every time something new comes out, I picture how it should meet the world.',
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

    /** @param array<string, ?string> $values */
    public static function put(array $values): void
    {
        foreach ($values as $key => $value) {
            static::query()->updateOrCreate(['key' => $key], ['value' => $value]);
        }

        Cache::forget('settings');
    }
}
