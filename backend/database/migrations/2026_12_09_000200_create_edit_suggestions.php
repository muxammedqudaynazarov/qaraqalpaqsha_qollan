<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Foydalanuvchilarning materiallarga o'zgartirish takliflari (Wikipedia kabi). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('edit_suggestions', function (Blueprint $table) {
            $table->id();
            $table->morphs('suggestable');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->jsonb('payload'); // taklif qilingan qiymatlar (faqat o'zgargan maydonlar)
            $table->jsonb('base');    // taklif yuborilgan paytdagi qiymatlar (farq va eskirganlikni ko'rsatish uchun)
            $table->text('note')->nullable();
            $table->string('status', 16)->default('pending')->index();
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('review_note')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('edit_suggestions');
    }
};
