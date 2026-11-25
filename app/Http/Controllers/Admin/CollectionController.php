<?php

namespace App\Http\Controllers\Admin;

use App\Admin\Collections;
use App\Http\Controllers\Controller;
use App\Models\Concerns\Listable;
use App\Traits\Auditable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

/**
 * The lists the website draws row by row. One controller for all six:
 * the address names the list (/admin/clients), the registry in
 * App\Admin\Collections says what a row of it holds and how it is checked.
 */
class CollectionController extends Controller
{
    use Auditable;

    /** Address slug => registry type. */
    public const SLUGS = ['services', 'disciplines', 'clients', 'talent', 'faqs', 'careers'];

    private const TYPE = ['careers' => 'openings'];

    public function index(string $list): Response
    {
        [$type, $def] = $this->resolve($list);
        $rows = $def['model']::query()->ordered()->get();

        return Inertia::render('Admin/Lists/Index', [
            'list' => $this->describe($list, $type, $def),
            'rows' => $rows->values()->map(fn (Model $row, int $i) => Collections::toApi($row, $i + 1)),
        ]);
    }

    public function create(string $list): Response
    {
        [$type, $def] = $this->resolve($list);

        return Inertia::render('Admin/Lists/Form', [
            'list' => $this->describe($list, $type, $def),
            'row' => null,
            'count' => $def['model']::query()->count(),
        ]);
    }

    public function edit(string $list, int $id): Response
    {
        [$type, $def] = $this->resolve($list);
        $row = $this->find($def, $id);
        $position = $def['model']::query()->ordered()->pluck('id')->search($row->getKey());

        return Inertia::render('Admin/Lists/Form', [
            'list' => $this->describe($list, $type, $def),
            'row' => Collections::toApi($row, $position === false ? 0 : $position + 1),
            'count' => $def['model']::query()->count(),
        ]);
    }

    public function store(Request $request, string $list): RedirectResponse
    {
        [, $def] = $this->resolve($list);
        $data = $request->validate($def['rules'] + ['visible' => ['sometimes', 'boolean']]);

        $row = new $def['model'];
        $row->fill(Arr::only($data, $def['fields']));
        $row->is_active = $data['visible'] ?? true;
        $row->save();
        $this->audit('created', $row);

        return redirect()->route('admin.lists.index', $list)->with('success', ucfirst(strtolower($def['label'])).' added to the website.');
    }

    public function update(Request $request, string $list, int $id): RedirectResponse
    {
        [, $def] = $this->resolve($list);
        $row = $this->find($def, $id);
        $data = $request->validate($def['rules'] + ['visible' => ['sometimes', 'boolean']]);

        $row->fill(Arr::only($data, $def['fields']));
        if (array_key_exists('visible', $data)) {
            $row->is_active = (bool) $data['visible'];
        }
        $changes = $row->getDirty();
        $row->save();
        $this->audit('updated', $row, $changes);

        return back()->with('success', 'Saved. The website shows it now.');
    }

    public function destroy(string $list, int $id): RedirectResponse
    {
        [, $def] = $this->resolve($list);
        $row = $this->find($def, $id);

        DB::transaction(function () use ($def, $row) {
            $row->delete();
            $this->renumber($def['model'], $def['model']::query()->ordered()->pluck('id')->all());
        });
        $this->audit('deleted', $row);

        return redirect()->route('admin.lists.index', $list)->with('success', ucfirst(strtolower($def['label'])).' deleted.');
    }

    /**
     * The whole new order, as dragged. Sending every id (not one move) means
     * two quick drags can never leave two rows claiming the same place, and
     * an order built from a stale page is refused instead of half-applied.
     */
    public function reorder(Request $request, string $list): RedirectResponse
    {
        [, $def] = $this->resolve($list);
        $data = $request->validate(['ids' => ['required', 'array'], 'ids.*' => ['integer']]);

        $current = $def['model']::query()->pluck('id')->sort()->values()->all();
        $sent = collect($data['ids'])->map(fn ($id) => (int) $id);
        if ($sent->duplicates()->isNotEmpty() || $sent->sort()->values()->all() !== $current) {
            throw ValidationException::withMessages(['ids' => 'The list changed while you were moving things. It has been reloaded; try again.']);
        }

        DB::transaction(fn () => $this->renumber($def['model'], $sent->all()));
        $this->audit('reordered', new $def['model'], ['order' => $sent->all()]);

        return back()->with('success', 'New order saved. The website shows it now.');
    }

    /** @return array{0: string, 1: array<string, mixed>} */
    private function resolve(string $list): array
    {
        $type = self::TYPE[$list] ?? $list;

        return [$type, Collections::get($type)];
    }

    private function find(array $def, int $id): Model
    {
        return $def['model']::query()->find($id)
            ?? abort(404, 'That '.strtolower($def['label']).' no longer exists. Someone may have deleted it.');
    }

    /** @param list<int> $ids in their new order */
    private function renumber(string $model, array $ids): void
    {
        foreach (array_values($ids) as $i => $id) {
            $model::query()->whereKey($id)->update(['sort' => $i + 1]);
        }
    }

    /** What the pages need to know about a list. */
    private function describe(string $list, string $type, array $def): array
    {
        return ['slug' => $list, 'type' => $type, 'label' => $def['label']];
    }
}
