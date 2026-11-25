<?php

namespace App\Http\Controllers\Admin;

use App\Content\Sections;
use App\Http\Controllers\Controller;
use App\Models\PageSection;
use App\Traits\Auditable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Validator;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The home page and careers page, section by section. Each section's form
 * is drawn from the same schema that validates it and renders the page
 * (App\Content\Sections), so the three never drift apart.
 */
class SectionController extends Controller
{
    use Auditable;

    public function index(): Response
    {
        $resolved = PageSection::resolved();
        $numbers = Sections::numbers(array_map(fn ($s) => $s['visible'], $resolved));
        $rows = PageSection::query()->get()->keyBy('key');

        return Inertia::render('Admin/Sections/Index', [
            'sections' => array_values(array_map(
                fn (string $key) => $this->summary($key, $resolved[$key]['visible'], $numbers, $rows[$key] ?? null),
                array_keys(Sections::all()),
            )),
        ]);
    }

    public function edit(string $key): Response
    {
        $section = Sections::get($key) ?? abort(404, 'There is no such section.');
        $resolved = PageSection::resolved();
        $numbers = Sections::numbers(array_map(fn ($s) => $s['visible'], $resolved));

        return Inertia::render('Admin/Sections/Edit', [
            'section' => $this->summary($key, $resolved[$key]['visible'], $numbers, PageSection::query()->find($key)) + [
                'fields' => array_map(fn ($f) => Arr::except($f, ['default']), $section['fields']),
                'content' => $resolved[$key]['content'],
                'defaults' => Sections::defaults($key),
            ],
        ]);
    }

    /** Saves the fields sent, checked against the section's schema; a refusal names the field (cards.0.title). */
    public function update(Request $request, string $key): RedirectResponse
    {
        $section = Sections::get($key) ?? abort(404, 'There is no such section.');
        $payload = Arr::only($request->all(), array_column($section['fields'], 'name'));
        $rules = array_filter(Sections::rules($key), fn (string $path) => array_key_exists(explode('.', $path)[0], $payload), ARRAY_FILTER_USE_KEY);
        $data = Validator::make($payload, $rules)->validate();

        $row = PageSection::query()->firstOrNew(['key' => $key]);
        $content = Sections::merge($key, $row->content);
        foreach ($data as $field => $value) {
            // Lists come back as they were drawn; keep their order, drop gaps.
            $content[$field] = is_array($value) ? array_values($value) : $value;
        }
        $before = $row->content;
        $row->content = $content;
        $row->save();
        $this->audit('updated', $row, ['section' => $key, 'fields' => array_keys(array_diff_assoc(array_map('json_encode', $content), array_map('json_encode', $before ?? [])))]);

        return back()->with('success', 'Saved. The website shows it now.');
    }

    public function visibility(Request $request, string $key): RedirectResponse
    {
        $section = Sections::get($key) ?? abort(404, 'There is no such section.');
        $data = $request->validate(['visible' => ['required', 'boolean']]);
        if (! $data['visible'] && ! $section['hideable']) {
            return back()->with('error', 'This section is part of every page and can’t be hidden.');
        }

        $row = PageSection::query()->firstOrNew(['key' => $key]);
        $row->is_visible = (bool) $data['visible'];
        $row->save();
        $this->audit($data['visible'] ? 'shown' : 'hidden', $row, ['section' => $key]);

        return back()->with('success', $data['visible'] ? "{$section['label']} is back on the page." : "{$section['label']} is hidden from the page.");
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
            'href' => ($section['page'] ?? 'home') === 'careers' ? '/careers' : ($section['anchor'] ? '/#'.$section['anchor'] : '/'),
            'number' => $number,
            'visible' => $visible,
            'hideable' => $section['hideable'],
            'updatedAt' => $row?->updated_at?->toIso8601String(),
        ];
    }
}
