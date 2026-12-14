<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Keywords;
use App\Support\PublicSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        Gate::authorize('manage-users');

        return response()->json(['data' => self::present()]);
    }

    public function update(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $data = $request->validate([
            'telegram_url' => ['sometimes', 'nullable', 'url:https', 'max:255'],
            'site_description' => ['sometimes', 'nullable', 'string', 'max:300'],
            'popular_searches' => ['sometimes', 'array', 'max:10'],
            'popular_searches.*.label' => ['required', 'string', 'max:40'],
            'popular_searches.*.path' => ['required', 'string', 'max:200', 'regex:/^\/(?!\/)/'],
            'registration_open' => ['sometimes', 'boolean'],
            'google_site_verification' => ['sometimes', 'nullable', 'string', 'max:100', 'regex:/^[A-Za-z0-9_-]+$/'],
            'yandex_verification' => ['sometimes', 'nullable', 'string', 'max:100', 'regex:/^[A-Za-z0-9_-]+$/'],
            // Bosh sahifa <title> va kalit so'zlari (qidiruv tizimlari uchun).
            'seo_title' => ['sometimes', 'nullable', 'string', 'max:70'],
            ...Keywords::rules('seo_keywords', 30),
        ]);

        foreach ($data as $key => $value) {
            if ($key === 'seo_keywords') {
                Setting::put($key, Keywords::normalize($value));

                continue;
            }
            Setting::put($key, $key === 'popular_searches'
                ? array_map(fn ($i) => ['label' => $i['label'], 'path' => $i['path']], $value)
                : ($key === 'registration_open' ? (bool) $value : $value));
        }

        return response()->json(['data' => self::present()]);
    }

    /** Ochiq sozlamalar + faqat admin ko'radiganlari. */
    private static function present(): array
    {
        return PublicSettings::all() + ['registration_open' => RegisterController::registrationOpen()];
    }
}
