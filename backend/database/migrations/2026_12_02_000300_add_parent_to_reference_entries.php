<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Teg atributlari (foydalanuvchi so'rovi 2026-12-02, htmlbook.ru kabi): atribut — ota tegi bor qollanba yozuvi.
 * Slug til va ota teg ichida unikal: `href` `<a>` da ham, `<link>` da ham bo'la oladi.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('reference_entries', function (Blueprint $table) {
            $table->foreignId('parent_id')->nullable()->after('group_id')->constrained('reference_entries')->restrictOnDelete();
            $table->dropUnique(['language_id', 'slug']);
        });

        // NULL ota teglar ham o'zaro to'qnashadi (PostgreSQL 15+).
        DB::statement('CREATE UNIQUE INDEX reference_entries_language_parent_slug_unique ON reference_entries (language_id, parent_id, slug) NULLS NOT DISTINCT');
    }

    public function down(): void
    {
        DB::statement('DROP INDEX IF EXISTS reference_entries_language_parent_slug_unique');
        Schema::table('reference_entries', function (Blueprint $table) {
            $table->dropConstrainedForeignId('parent_id');
            $table->unique(['language_id', 'slug']);
        });
    }
};
