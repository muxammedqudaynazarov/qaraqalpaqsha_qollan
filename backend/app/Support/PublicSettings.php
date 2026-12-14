<?php

namespace App\Support;

use App\Models\Setting;

final class PublicSettings
{
    /** Qidiruv tizimlari tasdiqlash kodlari (meta teglar sifatida ochiq chiqadi). */
    public const VERIFICATION_KEYS = ['google_site_verification', 'yandex_verification'];

    /** @return array{telegram_url: ?string, site_description: ?string, popular_searches: array, google_site_verification: ?string, yandex_verification: ?string} */
    public static function all(): array
    {
        return [
            'telegram_url' => Setting::get('telegram_url'),
            'site_description' => Setting::get('site_description'),
            'popular_searches' => Setting::get('popular_searches', []),
            'google_site_verification' => Setting::get('google_site_verification'),
            'yandex_verification' => Setting::get('yandex_verification'),
            'seo_title' => Setting::get('seo_title'),
            'seo_keywords' => Setting::get('seo_keywords', []),
        ];
    }
}
