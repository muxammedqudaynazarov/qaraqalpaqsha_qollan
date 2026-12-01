<?php

namespace App\Support;

use App\Models\Setting;

final class PublicSettings
{
    /** @return array{telegram_url: ?string, site_description: ?string, popular_searches: array} */
    public static function all(): array
    {
        return [
            'telegram_url' => Setting::get('telegram_url'),
            'site_description' => Setting::get('site_description'),
            'popular_searches' => Setting::get('popular_searches', []),
        ];
    }
}
