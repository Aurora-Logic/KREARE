<?php

namespace App\Http\Requests;

use Closure;
use Illuminate\Foundation\Http\FormRequest;

class StoreEnquiryRequest extends FormRequest
{
    /** Decoded signatures above this are not a hand-drawn line; reject them. */
    public const MAX_SIGNATURE_BYTES = 600 * 1024;

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40', 'regex:/^[\d\s+()\-.]{6,40}$/'],
            'message' => ['required', 'string', 'min:5', 'max:3000'],
            'signature' => ['nullable', 'string', $this->validSignature(...)],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => "We'd love to know who signed.",
            'email.required' => 'Where should we write back?',
            'email.email' => "That email doesn't look quite right.",
            'phone.regex' => 'Digits, spaces and + only, please.',
            'message.required' => 'Tell us a little about what you’re making.',
            'message.min' => 'A few more words, please.',
        ];
    }

    /** The decoded PNG, once validation has passed. */
    public function signaturePng(): ?string
    {
        $data = $this->input('signature');

        return filled($data) ? base64_decode(substr($data, strlen('data:image/png;base64,')), true) : null;
    }

    /**
     * The signature arrives as a canvas data URL. Anything that is not a
     * real, reasonably sized PNG is refused, because it gets written to disk
     * and later shown in the admin.
     */
    private function validSignature(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || ! str_starts_with($value, 'data:image/png;base64,')) {
            $fail('The signature could not be read. Please sign again.');

            return;
        }

        $bytes = base64_decode(substr($value, strlen('data:image/png;base64,')), true);
        $info = $bytes === false ? false : @getimagesizefromstring($bytes);

        if ($bytes === false || strlen($bytes) > self::MAX_SIGNATURE_BYTES || $info === false
            || $info[2] !== IMAGETYPE_PNG || $info[0] > 4000 || $info[1] > 4000) {
            $fail('The signature could not be read. Please sign again.');
        }
    }
}
