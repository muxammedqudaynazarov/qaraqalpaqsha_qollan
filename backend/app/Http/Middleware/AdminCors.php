<?php

namespace App\Http\Middleware;

use Closure;
use Fruitcake\Cors\CorsService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/** `api/admin/*` va `sanctum/csrf-cookie` uchun: faqat frontend origin'i, credentials bilan. */
class AdminCors
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $request->is('api/admin/*', 'sanctum/csrf-cookie')) {
            return $next($request);
        }

        $cors = new CorsService([
            'allowedOrigins' => array_values(array_filter([config('qollan.frontend_url')])),
            'allowedMethods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
            'allowedHeaders' => ['*'],
            'supportsCredentials' => true,
            'maxAge' => 600,
        ]);

        // Begona origin'ga hech qanday CORS sarlavhasi berilmaydi.
        if ($request->headers->has('Origin') && ! $cors->isOriginAllowed($request)) {
            return $cors->isPreflightRequest($request) ? response()->noContent(403) : $next($request);
        }

        if ($cors->isPreflightRequest($request)) {
            return $cors->varyHeader($cors->handlePreflightRequest($request), 'Access-Control-Request-Method');
        }

        return $cors->addActualRequestHeaders($next($request), $request);
    }
}
