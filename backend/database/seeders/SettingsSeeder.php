<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'telegram_url' => 'https://t.me/',
            'site_description' => 'Qaraqalpaq tilindegi programmalastırıw sabaqlıqları hám anıqlamalıqları.',
            'popular_searches' => [
                ['label' => '<a>', 'path' => '/reference/html/a'],
                ['label' => 'flexbox', 'path' => '/search?q=flexbox'],
                ['label' => 'fetch()', 'path' => '/search?q=fetch'],
                ['label' => 'echo', 'path' => '/search?q=echo'],
                ['label' => 'std::vector', 'path' => '/search?q=vector'],
            ],
        ];

        // Admin o'zgartirgan qiymatlar ustidan yozilmaydi.
        foreach ($defaults as $key => $value) {
            if (Setting::find($key) === null) {
                Setting::put($key, $value);
            }
        }
    }
}
