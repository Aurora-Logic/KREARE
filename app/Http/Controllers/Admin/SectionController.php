<?php

namespace App\Http\Controllers\Admin;

use App\Content\Sections;
use App\Http\Controllers\Controller;
use App\Models\PageSection;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;

class SectionController extends Controller
{
    public function index(): JsonResponse
    {
        $resolved = PageSection::resolved();
        $numbers = Sections::numbers(array_map(fn ($s) => $s['visible'], $resolved));
        $rows = PageSection::query()->get()->keyBy('key');

        return response()->json(array_values(array_map(
            fn (string $key) => $this->summary($key, $resolved[$key]['visible'], $numbers, $rows[$key] ?? null),
            array_keys(Sections::all()),
        )));
    }

    public function show(string $key): JsonResponse
    {
        return response()->json($this->full($key));
    }

    /**
     * Saves only the fields sent (the admin sends what changed), checked
     * against the section's schema, so a refusal names the field.
     */
    public function update(Request $request, string $key): JsonResponse
    {
        $section = Sections::get($key) ?? abort(404, 'There is no such section.');
        $names = array_column($section['fields'], 'name');
        $payload = Arr::only($request->all(), [...$names, 'visible']);

        $rules = array_filter(
            Sections::rules($key),
            fn (string $path) => array_key_exists(explode('.', $path)[0], $payload),
            ARRAY_FILTER_USE_KEY,
        );
        if (array_key_exists('visible', $payload)) {
            $rules['visible'] = ['boolean', function ($attr, $value, $fail) use ($section) {
                if (! $value && ! $section['hideable']) {
                    $fail('This section is part of every page and can’t be hidden.');
                }
            }];
        }
        $data = Validator::make($payload, $rules)->validate();

        $row = PageSection::query()->firstOrNew(['key' => $key]);
        $content = Sections::merge($key, $row->content);
        foreach (Arr::except($data, 'visible') as $field => $value) {
            // Lists come back from the form as they are drawn; keep their order, drop gaps.
            $content[$field] = is_array($value) ? array_values($value) : $value;
        }
        $row->content = $content;
        if (array_key_exists('visible', $data)) {
            $row->is_visible = (bool) $data['visible'];
        }
        $row->save();

        return response()->json($this->full($key));
    }

    /** @return array<string, mixed> */
    private function full(string $key): array
    {
        $section = Sections::get($key) ?? abort(404, 'There is no such section.');
        $resolved = PageSection::resolved();
        $numbers = Sections::numbers(array_map(fn ($s) => $s['visible'], $resolved));
        $row = PageSection::query()->find($key);

        return $this->summary($key, $resolved[$key]['visible'], $numbers, $row) + [
            'fields' => array_map(fn ($f) => Arr::except($f, ['default']), $section['fields']),
            'content' => $resolved[$key]['content'],
            'defaults' => Sections::defaults($key),
        ];
    }

    /** @return array<string, mixed> */
    private function summary(string $key, bool $visible, array $numbers, ?PageSection $row): array
    {
        $section = Sections::get($key);
        $number = null;
        if (isset($numbers[$key])) {
            $number = sprintf('%02d', $numbers[$key]);
            if ($section['numbers'] > 1) {
                $number .= '–'.sprintf('%02d', $numbers[$key] + $section['numbers'] - 1);
            }
        }

        return [
            'key' => $key,
            'label' => $section['label'],
            'description' => $section['description'],
            'anchor' => $section['anchor'],
            'number' => $number,
            'visible' => $visible,
            'hideable' => $section['hideable'],
            'edited' => $row?->content !== null,
            'updatedAt' => $row?->updated_at?->toIso8601String(),
        ];
    }
}
