<?php

namespace App\Models;

use App\Models\Concerns\Listable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['question', 'answer', 'note', 'sort', 'is_active'])]
class Faq extends Model
{
    use Listable;

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }
}
