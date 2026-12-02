<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Admin\RegisterController;
use App\Http\Controllers\Controller;
use App\Services\SocialLogin;
use App\Services\SocialLoginException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse as SymfonyRedirect;
use Throwable;

/** `api.qollan.uz/auth/{provider}/…` — `web` middleware'da, sessiya umumiy cookie'da (spec 11). */
class OAuthController extends Controller
{
    public function redirect(string $provider): SymfonyRedirect
    {
        $this->ensureEnabled($provider);

        return Socialite::driver($provider)->redirect();
    }

    public function callback(Request $request, string $provider, SocialLogin $login): RedirectResponse
    {
        $this->ensureEnabled($provider);

        try {
            $remote = Socialite::driver($provider)->user();
        } catch (Throwable $e) {
            report($e);

            return $this->toFrontend('/login?error=oauth');
        }

        try {
            $user = $login->resolve($provider, $remote);
        } catch (SocialLoginException $e) {
            return $this->toFrontend('/login?error='.$e->reason);
        }

        if (! $user->is_active) {
            return $this->toFrontend('/login?error=banned');
        }

        Auth::guard('web')->login($user, remember: true);
        $request->session()->regenerate();

        return $this->toFrontend('/admin');
    }

    private function ensureEnabled(string $provider): void
    {
        abort_unless(in_array($provider, RegisterController::enabledProviders(), true), 404);
    }

    private function toFrontend(string $path): RedirectResponse
    {
        return redirect()->away(rtrim((string) config('qollan.frontend_url'), '/').$path);
    }
}
