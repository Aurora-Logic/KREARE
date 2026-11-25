<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Storage;

#[Fillable(['name', 'email', 'phone', 'company', 'message', 'signature_path', 'status', 'ip', 'user_agent', 'kind', 'opening_id', 'role', 'portfolio_url'])]
class Enquiry extends Model
{
    public const STATUSES = [
        'new' => 'New',
        'contacted' => 'Contacted',
        'in_progress' => 'In progress',
        'won' => 'Won',
        'closed' => 'Closed',
    ];

    /**
     * The signature file lives outside the database; remove it with the row
     * however the row is deleted (single, bulk, or from code).
     */
    protected static function booted(): void
    {
        static::deleted(function (Enquiry $enquiry) {
            if ($enquiry->signature_path) {
                Storage::disk('local')->delete($enquiry->signature_path);
            }
        });
    }

    public function isApplication(): bool
    {
        return $this->kind === 'career';
    }

    /** The "Project No." the visitor sees on the signed card. */
    protected function reference(): Attribute
    {
        return Attribute::get(fn () => str_pad((string) $this->id, 3, '0', STR_PAD_LEFT));
    }
}
