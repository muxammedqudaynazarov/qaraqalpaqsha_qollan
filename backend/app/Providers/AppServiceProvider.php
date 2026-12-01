<?php

namespace App\Providers;

use App\Enums\ContentType;
use App\Policies\ContentPolicy;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        foreach (ContentType::cases() as $type) {
            Gate::policy($type->modelClass(), ContentPolicy::class);
        }

        RateLimiter::for('public-api', fn (Request $request) => Limit::perMinute(
            config('qollan.public_api_per_minute')
        )->by($request->ip()));

        // Admin login: email + IP bo'yicha daqiqasiga 5 urinish (spec 6).
        RateLimiter::for('admin-login', fn (Request $request) => Limit::perMinute(5)->by(
            mb_strtolower((string) $request->input('email')).'|'.$request->ip()
        ));

        // OpenAPI hujjati ochiq: mobil ilova va boshqa dasturchilar uchun (spec 5.1).
        Gate::define('viewApiDocs', fn ($user = null) => true);

        Scramble::configure()
            ->routes(fn ($route) => str_starts_with($route->uri, 'api/v1'))
            ->withDocumentTransformers(function (OpenApi $openApi) {
                $openApi->info->title = 'Qollan API';
                $openApi->info->description = 'qollan.uz ochiq API (faqat o\'qish).';
            });
    }
}
