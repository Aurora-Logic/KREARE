<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['name', 'email', 'phone', 'company', 'message', 'signature_path', 'status', 'ip', 'user_agent'])]
class Enquiry extends Model
{
    public const STATUSES = [
        'new' => 'New',
        'contacted' => 'Contacted',
        'in_progress' => 'In progress',
        'won' => 'Won',
        'closed' => 'Closed',
    ];

    /** The "Project No." the visitor sees on the signed card. */
    protected function reference(): Attribute
    {
        return Attribute::get(fn () => str_pad((string) $this->id, 3, '0', STR_PAD_LEFT));
    }
}
