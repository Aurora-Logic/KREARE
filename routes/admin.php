<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CollectionController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\EnquiryController;
use App\Http\Controllers\Admin\PublishController;
use App\Http\Controllers\Admin\SectionController;
use App\Http\Controllers\Admin\SiteSettingsController;
use App\Http\Controllers\Admin\UploadController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Middleware\AdminAccess;
use App\Http\Middleware\AdminOnly;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
|--------------------------------------------------------------------------
| Admin Routes (/admin/…)
|--------------------------------------------------------------------------
*/

// Auth routes. Only signing in is rate limited: the template also limited
// viewing the page, so a few refreshes locked a person out of the form.
// AuthController adds a per-email limit on top.
Route::get('/login', [AuthController::class, 'showLogin'])->name('admin.login');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Protected admin routes (auth + role check)
Route::middleware(['auth', AdminAccess::class])->group(function () {
    Route::post('/logout', [AuthController::class, 'logout'])->name('admin.logout');

    Route::get('/', [DashboardController::class, 'index'])->name('admin.dashboard');

    // Enquiries and job applications
    Route::get('/enquiries', [EnquiryController::class, 'index'])->name('admin.enquiries.index');
    Route::get('/enquiries/{enquiry}', [EnquiryController::class, 'show'])->name('admin.enquiries.show');
    Route::patch('/enquiries/{enquiry}', [EnquiryController::class, 'update'])->name('admin.enquiries.update');
    Route::delete('/enquiries/{enquiry}', [EnquiryController::class, 'destroy'])->name('admin.enquiries.destroy');

    // The home page, section by section
    Route::get('/page', [SectionController::class, 'index'])->name('admin.sections.index');
    Route::get('/page/{key}', [SectionController::class, 'edit'])->name('admin.sections.edit');
    Route::put('/page/{key}', [SectionController::class, 'update'])->name('admin.sections.update');
    Route::patch('/page/{key}/visibility', [SectionController::class, 'visibility'])->name('admin.sections.visibility');

    // The lists drawn row by row: services, disciplines, clients, talent, faqs, careers
    $lists = implode('|', CollectionController::SLUGS);
    Route::get('/{list}', [CollectionController::class, 'index'])->where('list', $lists)->name('admin.lists.index');
    Route::get('/{list}/create', [CollectionController::class, 'create'])->where('list', $lists)->name('admin.lists.create');
    Route::post('/{list}', [CollectionController::class, 'store'])->where('list', $lists)->name('admin.lists.store');
    Route::post('/{list}/reorder', [CollectionController::class, 'reorder'])->where('list', $lists)->name('admin.lists.reorder');
    Route::get('/{list}/{id}/edit', [CollectionController::class, 'edit'])->where(['list' => $lists, 'id' => '[0-9]+'])->name('admin.lists.edit');
    Route::put('/{list}/{id}', [CollectionController::class, 'update'])->where(['list' => $lists, 'id' => '[0-9]+'])->name('admin.lists.update');
    Route::delete('/{list}/{id}', [CollectionController::class, 'destroy'])->where(['list' => $lists, 'id' => '[0-9]+'])->name('admin.lists.destroy');

    Route::get('/seo', [SiteSettingsController::class, 'seo'])->name('admin.seo');
    Route::put('/seo', [SiteSettingsController::class, 'updateSeo']);
    Route::get('/settings', [SiteSettingsController::class, 'settings'])->name('admin.settings');
    Route::put('/settings', [SiteSettingsController::class, 'updateSettings']);

    // Images upload at once and only change the form; nothing goes live until it is saved.
    Route::post('/uploads', [UploadController::class, 'store'])->middleware('throttle:60,1')->name('admin.uploads.store');

    // The static website on Vercel
    Route::post('/publish', [PublishController::class, 'store'])->middleware('throttle:6,1')->name('admin.publish');

    // shadcn/ui component showcase, kept behind sign-in rather than public
    Route::get('/components', fn () => Inertia::render('Showcase'))->name('admin.showcase');

    // Users (admin + super_admin only)
    Route::middleware(AdminOnly::class)->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('admin.users.index');
        Route::get('/users/create', [UserController::class, 'create'])->name('admin.users.create');
        Route::post('/users', [UserController::class, 'store'])->name('admin.users.store');
        Route::get('/users/{id}/edit', [UserController::class, 'edit'])->where('id', '[0-9]+')->name('admin.users.edit');
        Route::put('/users/{id}', [UserController::class, 'update'])->where('id', '[0-9]+')->name('admin.users.update');
        Route::delete('/users/{id}', [UserController::class, 'destroy'])->where('id', '[0-9]+')->name('admin.users.destroy');
    });
});
