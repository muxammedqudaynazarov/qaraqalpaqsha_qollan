<?php

use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Nomlash qarorlari (foydalanuvchi, 2026-12-02): "Anıqlamalıq" → "Qollanba", "Veb" → "Web".
 * Faqat seed'dagi asl matnlar almashtiriladi; admin o'zgartirgan matnlarga tegilmaydi.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Setting::get('site_description') === 'Qaraqalpaq tilindegi programmalastırıw sabaqlıqları hám anıqlamalıqları.') {
            Setting::put('site_description', 'Qaraqalpaq tilindegi programmalastırıw sabaqlıqları hám qollanbaları.');
        }

        DB::table('languages')
            ->where('short_description', 'Veb-betlerdiń strukturası hám mazmunı')
            ->update(['short_description' => 'Web-betlerdiń strukturası hám mazmunı']);
    }

    public function down(): void
    {
        // Matnlar admin panelda tahrirlanadi; orqaga qaytarish kerak emas.
    }
};
