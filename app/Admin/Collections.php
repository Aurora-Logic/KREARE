<?php

namespace App\Admin;

use App\Content\MediaPath;
use App\Models\Client;
use App\Models\Discipline;
use App\Models\Faq;
use App\Models\Opening;
use App\Models\Service;
use App\Models\TalentPhoto;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/**
 * The lists the admin edits row by row: how each is named, validated and
 * sent. Column names in the database stay snake_case; the API speaks the
 * admin's camelCase, and `visible` is the database's `is_active`.
 */
final class Collections
{
    /** @return array<string, array{model: class-string<Model>, label: string, rules: array<string, list<mixed>>, fields: list<string>}> */
    public static function all(): array
    {
        return [
            'services' => [
                'model' => Service::class,
                'label' => 'Service',
                'fields' => ['title', 'description', 'aside', 'tags'],
                'rules' => [
                    'title' => ['required', 'string', 'max:40'],
                    'description' => ['required', 'string', 'max:200'],
                    'aside' => ['nullable', 'string', 'max:80'],
                    'tags' => ['nullable', 'array', 'max:8'],
                    'tags.*' => ['required', 'string', 'max:30'],
                ],
            ],
            'disciplines' => [
                'model' => Discipline::class,
                'label' => 'Discipline',
                'fields' => ['title', 'aside'],
                'rules' => [
                    'title' => ['required', 'string', 'max:60'],
                    'aside' => ['nullable', 'string', 'max:80'],
                ],
            ],
            'clients' => [
                'model' => Client::class,
                'label' => 'Client',
                'fields' => ['name', 'logo', 'url'],
                'rules' => [
                    'name' => ['required', 'string', 'max:80'],
                    'logo' => ['required', 'string', 'max:255', new MediaPath],
                    'url' => ['nullable', 'url:https,http', 'max:255'],
                ],
            ],
            'talent' => [
                'model' => TalentPhoto::class,
                'label' => 'Talent photo',
                'fields' => ['image', 'alt', 'row'],
                'rules' => [
                    'image' => ['required', 'string', 'max:255', new MediaPath],
                    'alt' => ['required', 'string', 'max:160'],
                    'row' => ['required', 'integer', 'in:1,2'],
                ],
            ],
            'openings' => [
                'model' => Opening::class,
                'label' => 'Role',
                'fields' => ['title', 'team', 'type', 'location', 'summary', 'description'],
                'rules' => [
                    'title' => ['required', 'string', 'max:80'],
                    'team' => ['nullable', 'string', 'max:40'],
                    'type' => ['required', Rule::in(array_keys(Opening::TYPES))],
                    'location' => ['required', 'string', 'max:80'],
                    'summary' => ['required', 'string', 'max:200'],
                    'description' => ['required', 'string', 'max:4000'],
                ],
            ],
            'faqs' => [
                'model' => Faq::class,
                'label' => 'Question',
                'fields' => ['question', 'answer', 'note'],
                'rules' => [
                    'question' => ['required', 'string', 'max:160'],
                    'answer' => ['required', 'string', 'max:800'],
                    'note' => ['nullable', 'string', 'max:120'],
                ],
            ],
        ];
    }

    /** @return array<string, mixed> */
    public static function get(string $type): array
    {
        return self::all()[$type] ?? abort(404, 'There is no such list.');
    }

    /** @return array<string, mixed> */
    public static function toApi(Model $row, int $position): array
    {
        $out = ['id' => $row->getKey()];
        foreach (self::all() as $def) {
            if ($row instanceof $def['model']) {
                foreach ($def['fields'] as $field) {
                    $out[$field] = $row->{$field};
                }
            }
        }

        return $out + [
            'visible' => (bool) $row->is_active,
            'position' => $position,
            'updatedAt' => $row->updated_at?->toIso8601String(),
        ];
    }
}
