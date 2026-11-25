<?php

namespace App\Content;

use Illuminate\Support\Facades\Storage;

/**
 * Images are stored as a path: either a file that ships with the site
 * (img/…, in public/) or one uploaded through the admin (uploads/…, on the
 * public disk). Everything that draws an image goes through here.
 */
final class Media
{
    public const UPLOADS = 'uploads';

    public static function url(?string $path): ?string
    {
        if (blank($path)) {
            return null;
        }

        return self::isBundled($path) ? asset($path) : Storage::disk('public')->url($path);
    }

    public static function isBundled(string $path): bool
    {
        return str_starts_with($path, 'img/');
    }

    public static function exists(string $path): bool
    {
        if (str_contains($path, '..') || str_contains($path, '\\') || str_starts_with($path, '/')) {
            return false;
        }

        if (self::isBundled($path)) {
            return is_file(public_path($path));
        }

        return str_starts_with($path, self::UPLOADS.'/') && Storage::disk('public')->exists($path);
    }
}
