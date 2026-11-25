<?php

namespace App\Http\Controllers\Admin;

use App\Content\Media;
use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UploadController extends Controller
{
    /**
     * An image for any field, answered as JSON for the form to hold until it
     * is saved. SVG is refused: it can carry script, and these files are
     * served from the site's own address.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate(
            ['file' => ['required', 'file', 'max:6144', 'mimes:jpg,jpeg,png,webp,gif,ico', 'mimetypes:image/jpeg,image/png,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon']],
            ['file.max' => 'That image is over 6 MB. Export it smaller and try again.', 'file.mimes' => 'Use a JPG, PNG, WebP, GIF or ICO image.', 'file.mimetypes' => 'Use a JPG, PNG, WebP, GIF or ICO image.'],
        );

        $file = $request->file('file');
        $path = $file->storePublicly(Media::UPLOADS.'/'.now()->format('Y/m'), 'public');
        [$width, $height] = @getimagesize($file->getRealPath()) ?: [null, null];

        return response()->json(['path' => $path, 'url' => Media::url($path), 'width' => $width, 'height' => $height], 201);
    }
}
