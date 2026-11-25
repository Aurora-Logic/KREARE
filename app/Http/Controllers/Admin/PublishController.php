<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Site\Publisher;
use App\Traits\Auditable;
use Illuminate\Http\RedirectResponse;
use Throwable;

/** "Publish now" in the admin: export the static website and send it to Vercel. */
class PublishController extends Controller
{
    use Auditable;

    public function store(Publisher $publisher): RedirectResponse
    {
        if (! $publisher->configured()) {
            return back()->with('error', 'Publishing isn’t set up yet: VERCEL_TOKEN and VERCEL_PROJECT are missing from the server’s .env.');
        }

        try {
            $url = $publisher->publish();
        } catch (Throwable $e) {
            report($e);

            return back()->with('error', 'Vercel didn’t take the new version: '.$e->getMessage());
        }
        $this->audit('published', new \App\Models\Setting, ['url' => $url]);

        return back()->with('success', 'Published. The website at '.$url.' shows it now.');
    }
}
