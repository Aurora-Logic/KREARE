<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Storage;

trait Listable
{
    /** New rows go to the end of the list; the admin reorders by drag-and-drop. */
    public static function bootListable(): void
    {
        static::creating(function ($model) {
            if (! $model->sort) {
                $model->sort = (int) static::query()->max('sort') + 1;
            }
        });

        // Uploads replaced or deleted in the admin would otherwise pile up on
        // disk. Seeded files under img/ ship with the site and are left alone.
        if (property_exists(static::class, 'uploadAttribute')) {
            $discard = function (?string $path) {
                if (filled($path) && ! str_starts_with($path, 'img/')) {
                    Storage::disk('public')->delete($path);
                }
            };
            static::updated(fn ($model) => $model->wasChanged(static::$uploadAttribute)
                && $discard($model->getOriginal(static::$uploadAttribute)));
            static::deleted(fn ($model) => $discard($model->{static::$uploadAttribute}));
        }
    }

    /** Rows the public site should show, in the order set in the admin. */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_active', true)->orderBy('sort')->orderBy('id');
    }

    /**
     * Seeded content points at the files shipped in public/img; anything
     * uploaded through the admin lives on the public disk instead.
     */
    protected static function publicUrl(?string $path): ?string
    {
        if (blank($path)) {
            return null;
        }

        return str_starts_with($path, 'img/')
            ? asset($path)
            : Storage::disk('public')->url($path);
    }
}
