<?php

use App\Models\Author;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/** Admin panel bosqichi (spec 11): OAuth hisoblari, mualliflar va kontent↔muallif bog'lanishi. */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable()->change(); // Google/Yandex orqali kelganlar parolsiz
        });

        Schema::create('social_accounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('provider', 20);
            $table->string('provider_user_id', 191);
            $table->timestamps();
            $table->unique(['provider', 'provider_user_id']);
            $table->unique(['user_id', 'provider']);
        });

        Schema::create('authors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->unique()->constrained()->nullOnDelete();
            $table->string('slug', 120)->unique();
            $table->string('name', 120);
            $table->text('bio')->nullable();
            $table->string('avatar_url', 500)->nullable();
            $table->foreignId('avatar_media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->jsonb('links')->nullable();
            $table->timestamps();
        });

        Schema::create('authorables', function (Blueprint $table) {
            $table->foreignId('author_id')->constrained()->cascadeOnDelete();
            $table->string('authorable_type', 40);
            $table->unsignedBigInteger('authorable_id');
            $table->smallInteger('position')->default(0);
            $table->primary(['author_id', 'authorable_type', 'authorable_id']);
            $table->index(['authorable_type', 'authorable_id']);
        });

        Author::backfill();
    }

    public function down(): void
    {
        Schema::dropIfExists('authorables');
        Schema::dropIfExists('authors');
        Schema::dropIfExists('social_accounts');
    }
};
