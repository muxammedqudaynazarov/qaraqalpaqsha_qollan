<?php

return [
    // Ochiq API: bir IP dan daqiqasiga so'rovlar soni (spec 5.1).
    'public_api_per_minute' => (int) env('PUBLIC_API_PER_MINUTE', 120),

    // Limitdan ozod IP'lar: saytning o'z serveri (Next.js SSR so'rovlari bitta IP'dan keladi).
    'rate_limit_exempt_ips' => array_values(array_filter(array_map('trim', explode(',', (string) env('RATE_LIMIT_EXEMPT_IPS', ''))))),

    // Ochiq GET javoblarini kesh qilish vaqti (soniya).
    'public_cache_seconds' => (int) env('PUBLIC_CACHE_SECONDS', 60),

    // Frontend (Next.js) manzili: admin API CORS va cookie uchun.
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:3000'),

    // Next.js keshini yangilash (spec 5.1): bo'sh bo'lsa yuborilmaydi.
    'frontend' => [
        'revalidate_url' => env('FRONTEND_REVALIDATE_URL'),
        'revalidate_secret' => env('FRONTEND_REVALIDATE_SECRET'),
    ],

    // Volontyorlar uchun oxirgi 24 soatdagi limitlar (spec 11).
    'limits' => [
        'daily_media' => (int) env('DAILY_MEDIA_LIMIT', 20),
        'daily_content' => (int) env('DAILY_CONTENT_LIMIT', 50),
        'daily_suggestions' => (int) env('DAILY_SUGGESTIONS_LIMIT', 30),
    ],

    // Birinchi admin (seed): ikkalasi ham berilgan bo'lsa yaratiladi.
    'admin' => [
        'name' => env('ADMIN_NAME', 'Admin'),
        'email' => env('ADMIN_EMAIL'),
        'password' => env('ADMIN_PASSWORD'),
    ],
];
