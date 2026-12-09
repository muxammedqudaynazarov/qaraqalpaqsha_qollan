<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\StaffResource;
use App\Models\Setting;
use App\Models\User;
use App\Services\TurnstileVerifier;
use App\Support\Emails;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/** Ochiq ro'yxatdan o'tish (foydalanuvchi qarori C, spec 11): yangi hisob darhol faol volontyor. */
class RegisterController extends Controller
{
    public const PROVIDERS = ['google', 'yandex', 'github'];

    public static function registrationOpen(): bool
    {
        return (bool) Setting::get('registration_open', true);
    }

    /** @return list<string> */
    public static function enabledProviders(): array
    {
        return array_values(array_filter(self::PROVIDERS, fn (string $p) => filled(config("services.$p.client_id"))
            && filled(config("services.$p.client_secret"))));
    }

    public function config(TurnstileVerifier $turnstile): JsonResponse
    {
        return response()->json(['data' => [
            'registration_open' => self::registrationOpen(),
            'providers' => self::enabledProviders(),
            'turnstile_site_key' => $turnstile->enabled() ? config('services.turnstile.site_key') : null,
        ]]);
    }

    public function store(Request $request, TurnstileVerifier $turnstile): JsonResponse
    {
        abort_unless($request->hasSession(), 403, 'Dizimnen tek sayt arqalı ótiń.');
        abort_unless(self::registrationOpen(), 403, 'Dizimnen ótiw házirshe jabıq.');

        $request->merge(['email' => Emails::normalize($request->input('email'))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:190', Emails::uniqueRule()],
            'password' => ['required', 'string', 'min:10', 'max:200', 'confirmed'],
            'turnstile_token' => ['nullable', 'string', 'max:2048'],
        ]);

        if (! $turnstile->verify($data['turnstile_token'] ?? null, $request->ip())) {
            throw ValidationException::withMessages(['turnstile_token' => 'Robot emes ekenińizdi tastıyıqlań.']);
        }

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => $data['password'],
            'role' => Role::Volunteer,
            'is_active' => true,
            'must_change_password' => false,
        ]);

        Auth::guard('web')->login($user);
        $request->session()->regenerate();

        return (new StaffResource($user->fresh()))->response()->setStatusCode(201);
    }
}
