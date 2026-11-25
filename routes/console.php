<?php

use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Schedule::command('media:prune')->daily();
// The static website re-publishes itself a little after the last edit.
Schedule::command('site:publish --if-changed')->everyMinute()->withoutOverlapping();
