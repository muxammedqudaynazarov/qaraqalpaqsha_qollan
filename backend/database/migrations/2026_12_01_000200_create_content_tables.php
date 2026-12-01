<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Har bir kontent jadvalidagi umumiy ustunlar (spec 5.2). */
    private function contentColumns(Blueprint $table): void
    {
        $table->string('status', 20)->default('draft')->index();
        $table->text('review_note')->nullable();
        $table->foreignId('author_id')->nullable()->constrained('users')->nullOnDelete();
        $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
        $table->timestampTz('published_at')->nullable()->index();
        $table->text('search_text')->default('');
        $table->timestamps();
    }

    private function trigramIndex(string $table): void
    {
        DB::statement("CREATE INDEX {$table}_search_text_trgm ON {$table} USING gin (search_text gin_trgm_ops)");
    }

    public function up(): void
    {
        Schema::create('lessons', function (Blueprint $table) {
            $table->id();
            $table->foreignId('course_id')->constrained()->cascadeOnDelete();
            $table->string('slug');
            $table->integer('position')->default(0);
            $table->string('title');
            $table->text('summary')->nullable();
            $table->text('body_html')->default('');
            $this->contentColumns($table);
            $table->unique(['course_id', 'slug']);
        });

        Schema::create('reference_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('language_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained('reference_groups')->cascadeOnDelete();
            $table->string('slug');
            $table->string('title');
            $table->string('summary')->nullable();
            $table->text('syntax')->nullable();
            $table->text('body_html')->default('');
            $table->jsonb('browser_support')->nullable();
            $table->integer('sort_order')->default(0);
            $this->contentColumns($table);
            $table->unique(['language_id', 'slug']);
        });

        Schema::create('reference_entry_related', function (Blueprint $table) {
            $table->foreignId('entry_id')->constrained('reference_entries')->cascadeOnDelete();
            $table->foreignId('related_entry_id')->constrained('reference_entries')->cascadeOnDelete();
            $table->primary(['entry_id', 'related_entry_id']);
        });

        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('excerpt')->nullable();
            $table->text('body_html')->default('');
            $table->foreignId('cover_media_id')->nullable()->constrained('media')->nullOnDelete();
            $this->contentColumns($table);
        });

        Schema::create('article_language', function (Blueprint $table) {
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->foreignId('language_id')->constrained()->cascadeOnDelete();
            $table->primary(['article_id', 'language_id']);
        });

        Schema::create('recipes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('language_id')->nullable()->constrained()->nullOnDelete();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('body_html')->default('');
            $this->contentColumns($table);
        });

        Schema::create('tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('language_id')->nullable()->constrained()->nullOnDelete();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('difficulty', 20)->default('ansat');
            $table->text('body_html')->default('');
            $table->text('solution_html')->nullable();
            $this->contentColumns($table);
        });

        Schema::create('pages', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->text('body_html')->default('');
            $this->contentColumns($table);
        });

        foreach (['lessons', 'reference_entries', 'articles', 'recipes', 'tasks', 'pages'] as $table) {
            $this->trigramIndex($table);
        }
    }

    public function down(): void
    {
        foreach (['pages', 'tasks', 'recipes', 'article_language', 'articles', 'reference_entry_related', 'reference_entries', 'lessons'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
