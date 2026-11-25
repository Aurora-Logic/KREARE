<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CollectionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EnquiryController;
use App\Http\Controllers\Admin\NoticeController;
use App\Http\Controllers\Admin\SearchController;
use App\Http\Controllers\Admin\SectionController;
use App\Http\Controllers\Admin\SiteController;
use App\Http\Controllers\Admin\UploadController;
use Illuminate\Support\Facades\Route;

// The admin panel's API (/api/admin/…). The panel is served by this app, so
// it signs in with the session cookie (Sanctum's SPA mode), not tokens.
Route::prefix('admin')->group(function () {
    Route::post('auth/sign-in', [AuthController::class, 'signIn']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/session', [AuthController::class, 'session']);
        Route::post('auth/sign-out', [AuthController::class, 'signOut']);

        Route::get('home', DashboardController::class);
        Route::get('search', SearchController::class);
        Route::get('notifications', [NoticeController::class, 'index']);
        Route::post('notifications/read-all', [NoticeController::class, 'readAll']);

        Route::get('sections', [SectionController::class, 'index']);
        Route::get('sections/{key}', [SectionController::class, 'show']);
        Route::patch('sections/{key}', [SectionController::class, 'update']);

        Route::get('collections/{type}', [CollectionController::class, 'index']);
        Route::post('collections/{type}', [CollectionController::class, 'store']);
        Route::patch('collections/{type}/{id}', [CollectionController::class, 'update'])->whereNumber('id');
        Route::delete('collections/{type}/{id}', [CollectionController::class, 'destroy'])->whereNumber('id');

        Route::get('settings', [SiteController::class, 'settings']);
        Route::patch('settings', [SiteController::class, 'updateSettings']);
        Route::get('seo', [SiteController::class, 'seo']);
        Route::patch('seo', [SiteController::class, 'updateSeo']);

        Route::post('uploads', [UploadController::class, 'store'])->middleware('throttle:60,1');

        Route::get('enquiries', [EnquiryController::class, 'index']);
        Route::get('enquiries/{enquiry}', [EnquiryController::class, 'show']);
        Route::patch('enquiries/{enquiry}', [EnquiryController::class, 'update']);
        Route::delete('enquiries/{enquiry}', [EnquiryController::class, 'destroy']);
    });
});
