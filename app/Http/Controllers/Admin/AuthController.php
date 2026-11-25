<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function session(Request $request): JsonResponse
    {
        return response()->json(self::describe($request));
    }

    public function signIn(Request $request): JsonResponse
    {
        $data = $request->validate(
            ['email' => ['required', 'email'], 'password' => ['required', 'string']],
            ['email.required' => 'Enter your email.', 'email.email' => 'That doesn’t look like an email.', 'password.required' => 'Enter your password.'],
        );

        // Per address and per connection, so guessing one account's password
        // is slow without letting anyone lock a colleague out from elsewhere.
        $key = 'admin-sign-in:'.Str::lower($data['email']).'|'.$request->ip();
        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages(['password' => 'Too many tries. Wait '.RateLimiter::availableIn($key).' seconds and try again.']);
        }

        if (! Auth::guard('web')->attempt($data, remember: true)) {
            RateLimiter::hit($key, 60);
            throw ValidationException::withMessages(['password' => 'That email and password don’t match.']);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();

        return response()->json(self::describe($request));
    }

    public function signOut(Request $request): JsonResponse
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(null);
    }

    /** Every account is an admin: there is no public sign-up, accounts are made by the seeder or by hand. */
    private static function describe(Request $request): array
    {
        $user = $request->user();

        return [
            'member' => ['name' => $user->name, 'email' => $user->email, 'roleName' => 'Admin'],
            'permissions' => ['*'],
        ];
    }
}
