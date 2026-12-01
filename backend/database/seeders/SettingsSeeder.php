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
                ['label' => '<a>', 'path' => '/aniqlamaliqlar/html/a'],
                ['label' => 'flexbox', 'path' => '/izlew?q=flexbox'],
                ['label' => 'fetch()', 'path' => '/izlew?q=fetch'],
                ['label' => 'echo', 'path' => '/izlew?q=echo'],
                ['label' => 'std::vector', 'path' => '/izlew?q=vector'],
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
