<?php

namespace App\Http\Controllers\Admin;

use App\Admin\Collections;
use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class CollectionController extends Controller
{
    public function index(string $type): JsonResponse
    {
        $def = Collections::get($type);
        $rows = $def['model']::query()->ordered()->get();

        return response()->json([
            'data' => $rows->values()->map(fn (Model $row, int $i) => Collections::toApi($row, $i + 1)),
            'total' => $rows->count(),
        ]);
    }

    public function store(Request $request, string $type): JsonResponse
    {
        $def = Collections::get($type);
        $data = $request->validate($def['rules'] + $this->common());

        $row = DB::transaction(function () use ($def, $data) {
            $row = new $def['model'];
            $row->fill(Arr::only($data, $def['fields']));
            $row->is_active = $data['visible'] ?? true;
            $row->save();
            if (isset($data['position'])) {
                $this->move($def['model'], $row, $data['position']);
            }

            return $row;
        });

        return response()->json($this->one($def['model'], $row), 201);
    }

    public function update(Request $request, string $type, int $id): JsonResponse
    {
        $def = Collections::get($type);
        $row = $this->find($def, $id);
        $sent = array_keys($request->all());
        // Only what was sent is checked, so changing one field never trips over another.
        $rules = array_filter($def['rules'] + $this->common(), fn ($path) => in_array(explode('.', $path)[0], $sent, true), ARRAY_FILTER_USE_KEY);
        $data = $request->validate($rules);

        DB::transaction(function () use ($def, $row, $data) {
            $row->fill(Arr::only($data, $def['fields']));
            if (array_key_exists('visible', $data)) {
                $row->is_active = (bool) $data['visible'];
            }
            $row->save();
            if (isset($data['position'])) {
                $this->move($def['model'], $row, $data['position']);
            }
        });

        return response()->json($this->one($def['model'], $row->fresh()));
    }

    public function destroy(string $type, int $id): JsonResponse
    {
        $def = Collections::get($type);
        $row = $this->find($def, $id);
        DB::transaction(function () use ($def, $row) {
            $row->delete();
            $this->renumber($def['model']);
        });

        return response()->json(null);
    }

    private function common(): array
    {
        return [
            'visible' => ['sometimes', 'boolean'],
            'position' => ['sometimes', 'integer', 'min:1'],
        ];
    }

    private function find(array $def, int $id): Model
    {
        return $def['model']::query()->find($id)
            ?? abort(404, 'That '.strtolower($def['label']).' no longer exists. Someone may have deleted it.');
    }

    /**
     * Places a row at a 1-based position and renumbers the whole list, so two
     * rows can never claim the same place however quickly people move them.
     */
    private function move(string $model, Model $row, int $position): void
    {
        $ids = $model::query()->ordered()->pluck('id')->reject(fn ($id) => $id === $row->getKey())->values()->all();
        $position = max(1, min($position, count($ids) + 1));
        array_splice($ids, $position - 1, 0, [$row->getKey()]);
        foreach ($ids as $i => $id) {
            $model::query()->whereKey($id)->update(['sort' => $i + 1]);
        }
    }

    private function renumber(string $model): void
    {
        foreach ($model::query()->ordered()->pluck('id') as $i => $id) {
            $model::query()->whereKey($id)->update(['sort' => $i + 1]);
        }
    }

    private function one(string $model, Model $row): array
    {
        $position = $model::query()->ordered()->pluck('id')->search($row->getKey());

        return Collections::toApi($row, $position === false ? 0 : $position + 1);
    }
}
