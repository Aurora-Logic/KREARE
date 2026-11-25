<?php

use App\Http\Controllers\CareersController;
use App\Http\Controllers\EnquiryController;
use Illuminate\Support\Facades\Route;

// The forms of the static website (served from Vercel) post here. They are
// cross-site, so there is no session or CSRF token. What limits abuse is the
// rate limit and the honeypot field. CORS (config/cors.php, SITE_URL) only
// decides which site's script may read the reply; it does not stop another
// site from posting a form here.
Route::prefix('public')->middleware('throttle:enquiries')->group(function () {
    Route::post('enquiries', [EnquiryController::class, 'store']);
    Route::post('careers/apply', [CareersController::class, 'apply']);
});
