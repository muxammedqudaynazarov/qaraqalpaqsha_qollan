<?php

return [
    // Ochiq API: bir IP dan daqiqasiga so'rovlar soni (spec 5.1).
    'public_api_per_minute' => (int) env('PUBLIC_API_PER_MINUTE', 120),

    // Ochiq GET javoblarini kesh qilish vaqti (soniya).
    'public_cache_seconds' => (int) env('PUBLIC_CACHE_SECONDS', 60),

    // Birinchi admin (seed): ikkalasi ham berilgan bo'lsa yaratiladi.
    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
];
