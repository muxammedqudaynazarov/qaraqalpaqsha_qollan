<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Qabul qilingan o'zgartirish takliflari: kim, materialning qaysi qismini o'zgartirgan (sahifada [1], [2]). */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contributions', function (Blueprint $table) {
            $table->id();
            $table->morphs('contributable');
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('name', 120); // hisob o'chirilsa ham ism qoladi
            $table->foreignId('edit_suggestion_id')->nullable()->constrained()->nullOnDelete();
            $table->jsonb('parts'); // [{key, title}]: title | excerpt | summary | syntax | intro | section:{id} | solution
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contributions');
    }
};
