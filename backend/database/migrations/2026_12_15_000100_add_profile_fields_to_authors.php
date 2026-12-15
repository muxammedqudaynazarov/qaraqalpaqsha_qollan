<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Avtor anketasi (LinkedIn uslubida): kasbi, o'qish/ish joyi, yashash joyi, bilim sohalari, aloqa, muqova. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('authors', function (Blueprint $table) {
            $table->string('headline', 140)->nullable()->after('name');
            $table->string('status', 20)->nullable()->after('headline');
            $table->string('city', 80)->nullable();
            $table->string('region', 80)->nullable();
            $table->string('country', 80)->nullable();
            $table->jsonb('education')->nullable();
            $table->jsonb('experience')->nullable();
            $table->jsonb('skills')->nullable();
            $table->string('email', 120)->nullable();
            $table->string('phone', 32)->nullable();
            $table->foreignId('cover_media_id')->nullable()->constrained('media')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('authors', function (Blueprint $table) {
            $table->dropConstrainedForeignId('cover_media_id');
            $table->dropColumn(['headline', 'status', 'city', 'region', 'country', 'education', 'experience', 'skills', 'email', 'phone']);
        });
    }
};
