<?php

namespace App\Models;

use App\Content\Sections;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

#[Fillable(['key', 'content', 'is_visible'])]
class PageSection extends Model
{
    protected $primaryKey = 'key';

    public $incrementing = false;

    protected $keyType = 'string';

    protected function casts(): array
    {
        return [
            'content' => 'array',
            'is_visible' => 'boolean',
        ];
    }

    protected static function booted(): void
    {
        static::saved(fn () => Cache::forget('page_sections'));
        static::deleted(fn () => Cache::forget('page_sections'));
    }

    /**
     * Every section's content, merged over its defaults, plus whether it is
     * shown. Sections never saved render their launch copy.
     *
     * @return array<string, array{content: array<string, mixed>, visible: bool}>
     */
    public static function resolved(): array
    {
        $rows = Cache::rememberForever('page_sections', fn () => static::query()->get()->keyBy('key')->map(
            fn (self $s) => ['content' => $s->content, 'visible' => $s->is_visible],
        )->all());

        $out = [];
        foreach (Sections::all() as $key => $section) {
            $row = $rows[$key] ?? null;
            $out[$key] = [
                'content' => Sections::merge($key, $row['content'] ?? null),
                'visible' => ! $section['hideable'] || ($row['visible'] ?? true),
            ];
        }

        return $out;
    }
}
