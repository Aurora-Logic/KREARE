<?php

namespace App\Models\Concerns;

use App\Content\Media;
use Illuminate\Database\Eloquent\Builder;

trait Listable
{
    /** New rows go to the end of the list; the admin moves them from there. */
    public static function bootListable(): void
    {
        static::creating(function ($model) {
            if (! $model->sort) {
                $model->sort = (int) static::query()->max('sort') + 1;
            }
        });
    }

    /** Rows the public site should show, in the order set in the admin. */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_active', true)->orderBy('sort')->orderBy('id');
    }

    /** Every row in the order set in the admin, shown or not. */
    public function scopeOrdered(Builder $query): Builder
    {
        return $query->orderBy('sort')->orderBy('id');
    }

    protected static function publicUrl(?string $path): ?string
    {
        return Media::url($path);
    }
}
