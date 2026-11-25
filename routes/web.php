<?php

use App\Http\Controllers\AdminAppController;
use App\Http\Controllers\CareersController;
use App\Http\Controllers\EnquiryController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\SeoController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('home');
Route::get('/careers', [CareersController::class, 'index'])->name('careers');
Route::post('/careers/apply', [CareersController::class, 'apply'])->middleware('throttle:enquiries')->name('careers.apply');
Route::get('/robots.txt', [SeoController::class, 'robots']);
Route::get('/sitemap.xml', [SeoController::class, 'sitemap']);

Route::post('/enquiries', [EnquiryController::class, 'store'])
    ->middleware('throttle:enquiries')
    ->name('enquiries.store');

Route::get('/enquiry-signatures/{enquiry}', [EnquiryController::class, 'signature'])
    ->name('enquiries.signature');

Route::get('/admin/{path?}', AdminAppController::class)->where('path', '.*')->name('admin');
