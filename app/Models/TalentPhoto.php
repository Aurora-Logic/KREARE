<?php

namespace App\Models;

use App\Models\Concerns\Listable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['image', 'alt', 'row', 'sort', 'is_active'])]
class TalentPhoto extends Model
{
    use Listable;

    protected static string $uploadAttribute = 'image';

    protected function casts(): array
    {
        return [
            'row' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    protected function imageUrl(): Attribute
    {
        return Attribute::get(fn () => static::publicUrl($this->image));
    }
}
