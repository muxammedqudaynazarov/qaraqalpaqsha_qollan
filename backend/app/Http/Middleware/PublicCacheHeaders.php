<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Muvaffaqiyatli ochiq GET javoblariga `Cache-Control: public, max-age=N` va ETag qo'yadi;
 * mos `If-None-Match` kelsa 304 qaytaradi.
 */
class PublicCacheHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if (! $request->isMethodCacheable() || $response->getStatusCode() !== 200) {
            return $response;
        }

        $response->setPublic();
        $response->setMaxAge(config('qollan.public_cache_seconds'));
        $response->setEtag(md5((string) $response->getContent()));
        $response->isNotModified($request);

        return $response;
    }
}
