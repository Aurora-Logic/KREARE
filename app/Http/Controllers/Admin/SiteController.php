<?php

namespace App\Http\Controllers\Admin;

use App\Content\MediaPath;
use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** The settings that are not a section of the page: contact details, brand marks, search and sharing. */
class SiteController extends Controller
{
    /** API name => settings key */
    private const CONTACT = ['phone' => 'phone', 'email' => 'email', 'notifyEmail' => 'notify_email', 'instagram' => 'instagram', 'address' => 'address', 'logoLight' => 'logo_light', 'logoRed' => 'logo_red'];

    private const SEO = ['title' => 'seo_title', 'description' => 'seo_description', 'shareTitle' => 'share_title', 'shareDescription' => 'share_description', 'shareImage' => 'share_image', 'favicon' => 'favicon', 'allowIndexing' => 'allow_indexing'];

    public function settings(): JsonResponse
    {
        return response()->json($this->read(self::CONTACT));
    }

    public function updateSettings(Request $request): JsonResponse
    {
        return $this->write($request, self::CONTACT, [
            'phone' => ['required', 'string', 'max:40', 'regex:/^[\d\s+()\-.]{6,40}$/'],
            'email' => ['required', 'email', 'max:190'],
            'notifyEmail' => ['required', 'email', 'max:190'],
            'instagram' => ['required', 'string', 'regex:/^@?[A-Za-z0-9._]{1,30}$/'],
            'address' => ['required', 'string', 'max:300'],
            'logoLight' => ['required', 'string', new MediaPath],
            'logoRed' => ['required', 'string', new MediaPath],
        ], ['phone.regex' => 'Digits, spaces, + and brackets only.', 'instagram.regex' => 'Just the handle: letters, numbers, dots and underscores.']);
    }

    public function seo(): JsonResponse
    {
        return response()->json($this->read(self::SEO));
    }

    public function updateSeo(Request $request): JsonResponse
    {
        return $this->write($request, self::SEO, [
            'title' => ['required', 'string', 'max:70'],
            'description' => ['required', 'string', 'max:200'],
            'shareTitle' => ['required', 'string', 'max:90'],
            'shareDescription' => ['required', 'string', 'max:200'],
            'shareImage' => ['required', 'string', new MediaPath],
            'favicon' => ['required', 'string', new MediaPath],
            'allowIndexing' => ['required', 'boolean'],
        ]);
    }

    private function read(array $map): array
    {
        $all = Setting::allValues();
        $out = [];
        foreach ($map as $api => $key) {
            $out[$api] = $api === 'allowIndexing' ? $all[$key] === '1' : $all[$key];
        }

        return $out;
    }

    private function write(Request $request, array $map, array $rules, array $messages = []): JsonResponse
    {
        $sent = array_intersect(array_keys($request->all()), array_keys($map));
        $data = $request->validate(array_intersect_key($rules, array_flip($sent)), $messages);

        $values = [];
        foreach ($data as $api => $value) {
            $values[$map[$api]] = match ($api) {
                'allowIndexing' => $value ? '1' : '0',
                'instagram' => ltrim($value, '@'),
                default => $value,
            };
        }
        Setting::put($values);

        return response()->json($this->read($map));
    }
}
