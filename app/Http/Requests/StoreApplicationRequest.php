<?php

namespace App\Http\Requests;

use App\Models\Opening;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreApplicationRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            // Only a role that is open now; empty means a general application.
            'opening_id' => ['nullable', 'integer', Rule::exists(Opening::class, 'id')->where('is_active', true)],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40', 'regex:/^[\d\s+()\-.]{6,40}$/'],
            'portfolio_url' => ['nullable', 'url:https,http', 'max:500'],
            'message' => ['required', 'string', 'min:20', 'max:3000'],
        ];
    }

    public function messages(): array
    {
        return [
            'opening_id.exists' => 'That role has just closed. Pick another, or apply in general.',
            'name.required' => 'We’d love to know who you are.',
            'email.required' => 'Where should we write back?',
            'email.email' => 'That email doesn’t look quite right.',
            'phone.regex' => 'Digits, spaces and + only, please.',
            'portfolio_url.url' => 'A full link, starting with https://',
            'message.required' => 'Tell us a little about you and your work.',
            'message.min' => 'A few more words, please. Twenty letters at least.',
        ];
    }
}
