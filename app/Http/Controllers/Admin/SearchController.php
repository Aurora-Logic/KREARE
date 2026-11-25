<?php

namespace App\Http\Controllers\Admin;

use App\Admin\Collections;
use App\Content\Sections;
use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SearchController extends Controller
{
    private const TITLE = ['services' => 'title', 'disciplines' => 'title', 'clients' => 'name', 'talent' => 'alt', 'faqs' => 'question', 'openings' => 'title'];

    public function __invoke(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q'));
        if (mb_strlen($q) < 2) {
            return response()->json([]);
        }
        $like = '%'.str_replace(['%', '_'], ['\%', '\_'], $q).'%';
        $hits = [];

        foreach (Sections::all() as $key => $s) {
            if (Str::contains($s['label'].' '.$s['description'], $q, ignoreCase: true)) {
                $hits[] = ['kind' => 'section', 'id' => $key, 'title' => $s['label'], 'subtitle' => 'Page section', 'href' => "/page/$key"];
            }
        }
        foreach (Enquiry::query()->where(fn ($w) => $w->where('name', 'like', $like)->orWhere('email', 'like', $like))->latest()->limit(5)->get() as $e) {
            $hits[] = ['kind' => 'enquiry', 'id' => (string) $e->id, 'title' => "#{$e->reference} · {$e->name}", 'subtitle' => $e->email, 'href' => "/enquiries/{$e->id}"];
        }
        foreach (self::TITLE as $type => $column) {
            $def = Collections::get($type);
            foreach ($def['model']::query()->where($column, 'like', $like)->limit(3)->get() as $row) {
                $hits[] = ['kind' => $type, 'id' => (string) $row->id, 'title' => (string) $row->{$column}, 'subtitle' => $def['label'], 'href' => "/$type?edit={$row->id}"];
            }
        }

        return response()->json(array_slice($hits, 0, 20));
    }
}
