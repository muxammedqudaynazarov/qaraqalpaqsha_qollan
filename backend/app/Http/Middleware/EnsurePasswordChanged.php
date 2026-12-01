<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** Vaqtinchalik parol almashtirilmaguncha admin API'ning qolgan qismi yopiq (spec 5.3). */
class EnsurePasswordChanged
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()?->must_change_password) {
            return response()->json([
                'message' => 'Waqıtsha paroldı almastırıń.',
                'code' => 'password_change_required',
            ], 403);
        }

        return $next($request);
    }
}
