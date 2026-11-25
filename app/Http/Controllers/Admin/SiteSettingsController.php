<?php

namespace App\Http\Controllers\Admin;

use App\Content\MediaPath;
use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Traits\Auditable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/** What is not a section of the page: contact details, brand marks, search and sharing. */
class SiteSettingsController extends Controller
{
    use Auditable;

    /** Form field => settings key */
    private const CONTACT = ['phone' => 'phone', 'email' => 'email', 'notifyEmail' => 'notify_email', 'instagram' => 'instagram', 'address' => 'address', 'logoLight' => 'logo_light', 'logoRed' => 'logo_red'];

    private const SEO = ['title' => 'seo_title', 'description' => 'seo_description', 'shareTitle' => 'share_title', 'shareDescription' => 'share_description', 'shareImage' => 'share_image', 'favicon' => 'favicon', 'allowIndexing' => 'allow_indexing'];

    public function settings(): Response
    {
        return Inertia::render('Admin/Settings/Edit', ['settings' => $this->read(self::CONTACT)]);
    }

    public function updateSettings(Request $request): RedirectResponse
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

    public function seo(): Response
    {
        return Inertia::render('Admin/Seo/Edit', ['seo' => $this->read(self::SEO), 'host' => request()->getHost()]);
    }

    public function updateSeo(Request $request): RedirectResponse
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
        foreach ($map as $field => $key) {
            $out[$field] = $field === 'allowIndexing' ? $all[$key] === '1' : $all[$key];
        }

        return $out;
    }

    private function write(Request $request, array $map, array $rules, array $messages = []): RedirectResponse
    {
        $data = $request->validate($rules, $messages);
        $values = [];
        foreach ($data as $field => $value) {
            $values[$map[$field]] = match ($field) {
                'allowIndexing' => $value ? '1' : '0',
                'instagram' => ltrim($value, '@'),
                default => $value,
            };
        }
        Setting::put($values);
        $this->audit('updated', new Setting, ['keys' => array_keys($values)]);

        return back()->with('success', 'Saved. The website shows it now.');
    }
}
