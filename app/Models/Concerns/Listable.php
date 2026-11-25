<?php

namespace App\Models\Concerns;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Storage;

trait Listable
{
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
