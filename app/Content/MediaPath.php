<?php

namespace App\Content;

use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/** Accepts only an image the site really has, so a page never points at a missing or foreign file. */
class MediaPath implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! Media::exists($value)) {
            $fail('That image is no longer on the server. Upload it again.');
        }
    }
}
