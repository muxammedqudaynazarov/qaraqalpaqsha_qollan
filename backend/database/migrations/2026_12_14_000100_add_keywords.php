<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Qidiruv tizimlari uchun kalit so'zlar (admin kiritadi): materiallar, tillar, kurslar. */
return new class extends Migration
{
    private const TABLES = ['lessons', 'reference_entries', 'articles', 'recipes', 'tasks', 'pages', 'languages', 'courses'];

    public function up(): void
    {
        foreach (self::TABLES as $table) {
            Schema::table($table, fn (Blueprint $t) => $t->jsonb('keywords')->nullable());
        }
    }

    public function down(): void
    {
        foreach (self::TABLES as $table) {
            Schema::table($table, fn (Blueprint $t) => $t->dropColumn('keywords'));
        }
    }
};
