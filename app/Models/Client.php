<?php

namespace App\Models;

use App\Models\Concerns\Listable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'logo', 'url', 'sort', 'is_active'])]
class Client extends Model
{
    use Listable;

    protected static string $uploadAttribute = 'logo';

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    protected function logoUrl(): Attribute
    {
        return Attribute::get(fn () => static::publicUrl($this->logo));
    }
}
