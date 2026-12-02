<?php

namespace App\Providers;

use App\Enums\ContentType;
use App\Models\Author;
use App\Models\Course;
use App\Models\Language;
use App\Models\ReferenceGroup;
use App\Models\Setting;
use App\Models\User;
use App\Observers\RevalidateObserver;
use App\Observers\RevisionObserver;
use App\Policies\ContentPolicy;
use App\Support\FrontendRevalidator;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\Support\Generator\OpenApi;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Relations\Relation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use SocialiteProviders\Manager\SocialiteWasCalled;
use SocialiteProviders\Yandex\Provider as YandexProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        $this->app->singleton(FrontendRevalidator::class);
    }

    public function boot(): void
    {
        // Polimorf bog'lanishlarda klass nomi emas, barqaror kalit saqlanadi.
        Relation::morphMap(['users' => User::class] + collect(ContentType::cases())
            ->mapWithKeys(fn (ContentType $t) => [$t->value => $t->modelClass()])->all());

        foreach (ContentType::cases() as $type) {
            Gate::policy($type->modelClass(), ContentPolicy::class);
            $type->modelClass()::observe([RevisionObserver::class, RevalidateObserver::class]);
        }
        foreach ([Language::class, Course::class, ReferenceGroup::class, Setting::class, Author::class] as $structure) {
            $structure::observe(RevalidateObserver::class);
        }

        // Yandex provayderi (SocialiteProviders) Socialite'ga qo'shiladi.
        Event::listen(fn (SocialiteWasCalled $event) => $event->extendSocialite('yandex', YandexProvider::class));

        Gate::define('manage-users', fn (User $user) => $user->is_active && $user->isAdmin());
        Gate::define('manage-structure', fn (User $user) => $user->is_active && $user->canReview());

        RateLimiter::for('public-api', fn (Request $request) => in_array($request->ip(), config('qollan.rate_limit_exempt_ips'), true)
            ? Limit::none()
            : Limit::perMinute(config('qollan.public_api_per_minute'))->by($request->ip()));

        // Admin login: email + IP bo'yicha daqiqasiga 5 urinish (spec 6).
        RateLimiter::for('admin-login', fn (Request $request) => Limit::perMinute(5)->by(
            mb_strtolower((string) $request->input('email')).'|'.$request->ip()
        ));

        // Ochiq ro'yxatdan o'tish: bir IP dan soatiga 5 ta (spec 11).
        RateLimiter::for('register', fn (Request $request) => Limit::perHour(5)->by($request->ip()));

        // OpenAPI hujjati ochiq: mobil ilova va boshqa dasturchilar uchun (spec 5.1).
        Gate::define('viewApiDocs', fn ($user = null) => true);

        Scramble::configure()
            ->routes(fn ($route) => str_starts_with($route->uri, 'api/v1'))
            ->withDocumentTransformers(function (OpenApi $openApi) {
                $openApi->info->title = 'QollanUZ API';
                $openApi->info->description = 'qollan.uz ochiq API (faqat o\'qish).';
            });
    }
}
