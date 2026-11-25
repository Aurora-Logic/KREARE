<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Enquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** The bell: enquiries that came in, unread until the person marks them read. */
class NoticeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $readAt = $request->user()->notices_read_at;

        return response()->json(Enquiry::query()->latest()->limit(10)->get()->map(fn (Enquiry $e) => [
            'id' => (string) $e->id,
            'title' => $e->isApplication() ? "{$e->name} applied: {$e->role}" : "New enquiry from {$e->name}",
            'body' => Str::limit($e->message, 90),
            'at' => $e->created_at->toIso8601String(),
            'read' => $readAt !== null && $e->created_at->lte($readAt),
            'href' => "/enquiries/{$e->id}",
            'severity' => 'info',
        ]));
    }

    public function readAll(Request $request): JsonResponse
    {
        $request->user()->forceFill(['notices_read_at' => now()])->save();

        return response()->json(null);
    }
}
