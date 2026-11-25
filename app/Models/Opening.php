<?php

namespace App\Models;

use App\Models\Concerns\Listable;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['title', 'team', 'type', 'location', 'summary', 'description', 'sort', 'is_active'])]
class Opening extends Model
{
    use Listable;

    /** Value => label, and the schema.org employmentType for structured data. */
    public const TYPES = [
        'full_time' => ['Full-time', 'FULL_TIME'],
        'part_time' => ['Part-time', 'PART_TIME'],
        'internship' => ['Internship', 'INTERN'],
        'freelance' => ['Freelance', 'CONTRACTOR'],
    ];

    protected function casts(): array
    {
        return ['is_active' => 'boolean'];
    }

    public function typeLabel(): string
    {
        return self::TYPES[$this->type][0] ?? $this->type;
    }
}
