<?php

namespace App\Http\Controllers;

use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * The admin panel is a built single-page app (admin/, built into
 * public/admin-app). Its own router owns every path under /admin, so each one
 * answers with the same index.html; its scripts and styles are files the web
 * server sends directly.
 */
class AdminAppController extends Controller
{
    public function __invoke(): BinaryFileResponse
    {
        $index = public_path('admin-app/index.html');
        abort_unless(is_file($index), 503, 'The admin panel has not been built. Run `npm run build` in admin/.');

        return response()->file($index, [
            // A new release must load at once; the hashed assets it points at are cached instead.
            'Cache-Control' => 'no-cache, must-revalidate',
            'X-Frame-Options' => 'DENY',
            'X-Content-Type-Options' => 'nosniff',
            'Referrer-Policy' => 'same-origin',
        ]);
    }
}
