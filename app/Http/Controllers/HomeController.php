<?php

namespace App\Http\Controllers;

use App\Models\Client;
use App\Models\Discipline;
use App\Models\Faq;
use App\Models\Service;
use App\Models\Setting;
use App\Models\TalentPhoto;
use Illuminate\View\View;

class HomeController extends Controller
{
    public function __invoke(): View
    {
        return view('home', [
            's' => Setting::allValues(),
            'services' => Service::query()->visible()->get(),
            'disciplines' => Discipline::query()->visible()->get(),
            'clients' => Client::query()->visible()->get(),
            // Row 1 then row 2: the lightbox steps through them in this order.
            'talent' => TalentPhoto::query()->visible()->reorder()->orderBy('row')->orderBy('sort')->orderBy('id')->get(),
            'faqs' => Faq::query()->visible()->get(),
        ]);
    }
}
