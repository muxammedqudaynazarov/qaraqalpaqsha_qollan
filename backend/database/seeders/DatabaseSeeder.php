<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Boshlang'ich ma'lumotlar. Model hodisalari yoqilgan bo'lishi kerak:
     * slug va search_text shu hodisalarda to'ldiriladi.
     */
    public function run(): void
    {
        $this->call([
            LanguageSeeder::class,
            SampleContentSeeder::class,
            SettingsSeeder::class,
            SqlDatasetSeeder::class,
            AdminUserSeeder::class,
        ]);
    }
}
