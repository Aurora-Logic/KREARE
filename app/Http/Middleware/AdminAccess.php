<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminAccess
{
    /**
     * Handle an incoming request.
     *
     * Ensure the authenticated user has an admin-level role.
     */
    public function handle(Request $request, Closure $next): Response
    {
        // A deactivated account loses access at once, not only at its next sign-in.
        if (!$request->user() || !$request->user()->is_active || !in_array($request->user()->role, ['super_admin', 'admin', 'editor'])) {
            abort(403, 'Unauthorized. You do not have permission to access this area.');
        }

        return $next($request);
    }
}
