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
    /** Kirgandan keyin qaytiladigan panel sahifasi (masalan, taklif formasi); faqat `/dashboard…` yo'llari. */
    private const NEXT_PATTERN = '#^/dashboard(/[A-Za-z0-9_-]+)*$#';

    public function redirect(Request $request, string $provider): SymfonyRedirect
    {
        $this->ensureEnabled($provider);
        $next = (string) $request->query('next', '');
        $request->session()->put('oauth_next', preg_match(self::NEXT_PATTERN, $next) ? $next : null);
        // Profil → "Ulaw": kirgan foydalanuvchiga shu xizmat hisobini qo'shish (yangi kirish emas).
        $linking = $request->boolean('link') ? Auth::guard('web')->id() : null;
        $request->session()->put('oauth_link', $linking);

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

        $linkTo = $request->session()->pull('oauth_link');
        $current = Auth::guard('web')->user();
        if ($linkTo !== null && $current !== null && (int) $current->id === (int) $linkTo) {
            try {
                $login->link($current, $provider, $remote);
            } catch (SocialLoginException $e) {
                return $this->toFrontend('/dashboard/profile?link_error='.$e->reason);
            }

            return $this->toFrontend('/dashboard/profile?linked='.$provider);
        }

        try {
            $user = $login->resolve($provider, $remote);
        } catch (SocialLoginException $e) {
            return $this->toFrontend('/login?error='.$e->reason);
        }

        if (! $user->is_active) {
            return $this->toFrontend('/login?error=banned');
        }

        $next = $request->session()->pull('oauth_next');
        Auth::guard('web')->login($user, remember: true);
        $request->session()->regenerate();

        return $this->toFrontend(is_string($next) && preg_match(self::NEXT_PATTERN, $next) ? $next : '/dashboard');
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
