<?php

use App\Models\Article;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\Setting;
use App\Models\Task;

describe('articles', function () {
    it('lists published articles newest first with languages', function () {
        $css = Language::factory()->create(['slug' => 'css', 'name' => 'CSS']);
        $old = Article::factory()->published()->create(['published_at' => now()->subDays(3)]);
        $new = Article::factory()->published()->create(['published_at' => now()->subDay()]);
        $new->languages()->attach($css);
        Article::factory()->create();

        $this->getJson('/api/v1/articles')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.slug', $new->slug)
            ->assertJsonPath('data.0.languages.0.slug', 'css')
            ->assertJsonMissingPath('data.0.body_html')
            ->assertJsonStructure(['data' => [['slug', 'title', 'excerpt', 'published_at', 'cover_url', 'languages']], 'meta' => ['current_page', 'per_page', 'total']]);
    });

    it('filters articles by language', function () {
        $css = Language::factory()->create(['slug' => 'css']);
        Article::factory()->published()->create()->languages()->attach($css);
        Article::factory()->published()->create();

        $this->getJson('/api/v1/articles?language=css')->assertOk()->assertJsonCount(1, 'data');
    });

    it('caps per_page at 50 and tolerates a negative page', function () {
        Article::factory()->published()->count(3)->create();

        $this->getJson('/api/v1/articles?per_page=1000')->assertOk()->assertJsonPath('meta.per_page', 50);
        $this->getJson('/api/v1/articles?page=-1')->assertOk()->assertJsonPath('meta.current_page', 1);
    });

    it('shows a published article with its body and hides drafts', function () {
        $article = Article::factory()->published()->create();
        $draft = Article::factory()->create();

        $this->getJson("/api/v1/articles/{$article->slug}")->assertOk()->assertJsonPath('data.body_html', $article->body_html);
        $this->getJson("/api/v1/articles/{$draft->slug}")->assertNotFound();
    });
});

describe('recipes, tasks and pages', function () {
    it('lists and shows recipes', function () {
        $recipe = Recipe::factory()->published()->create();
        Recipe::factory()->create();

        $this->getJson('/api/v1/recipes')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonStructure(['data' => [['slug', 'title', 'language' => ['slug', 'name']]]]);
        $this->getJson("/api/v1/recipes/{$recipe->slug}")->assertOk()->assertJsonPath('data.body_html', $recipe->body_html);
    });

    it('hides recipes of unpublished languages', function () {
        $hidden = Language::factory()->create(['is_published' => false]);
        $recipe = Recipe::factory()->for($hidden)->published()->create();

        $this->getJson('/api/v1/recipes')->assertOk()->assertJsonCount(0, 'data');
        $this->getJson("/api/v1/recipes/{$recipe->slug}")->assertNotFound();
    });

    it('filters tasks by difficulty and shows the solution in detail', function () {
        $task = Task::factory()->published()->create(['difficulty' => 'orta']);
        Task::factory()->published()->create(['difficulty' => 'ansat']);

        $this->getJson('/api/v1/tasks?difficulty=orta')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.difficulty', 'orta')
            ->assertJsonMissingPath('data.0.solution_html');
        $this->getJson("/api/v1/tasks/{$task->slug}")->assertOk()
            ->assertJsonStructure(['data' => ['slug', 'title', 'difficulty', 'language', 'body_html', 'solution_html']]);
    });

    it('shows published pages only', function () {
        Page::factory()->published()->create(['title' => 'Biz haqqımızda', 'slug' => 'haqqinda']);
        Page::factory()->create(['slug' => 'jardem']);

        $this->getJson('/api/v1/pages/haqqinda')->assertOk()->assertJsonPath('data.title', 'Biz haqqımızda');
        $this->getJson('/api/v1/pages/jardem')->assertNotFound();
    });
});

describe('settings, home and search', function () {
    it('returns public settings with defaults', function () {
        Setting::put('telegram_url', 'https://t.me/qollan');

        $this->getJson('/api/v1/settings')
            ->assertOk()
            ->assertJsonPath('data.telegram_url', 'https://t.me/qollan')
            ->assertJsonPath('data.popular_searches', [])
            ->assertJsonStructure(['data' => ['telegram_url', 'site_description', 'popular_searches']]);
    });

    it('aggregates the home page', function () {
        Language::factory()->count(2)->create();
        Article::factory()->published()->count(5)->create();
        Recipe::factory()->published()->count(6)->create();
        Task::factory()->published()->count(6)->create();

        $this->getJson('/api/v1/home')
            ->assertOk()
            ->assertJsonCount(4, 'data.latest_articles')
            ->assertJsonCount(5, 'data.recipes')
            ->assertJsonCount(5, 'data.tasks')
            ->assertJsonStructure(['data' => ['languages', 'latest_articles', 'recipes', 'tasks', 'settings' => ['telegram_url']]]);
    });

    it('searches published content', function () {
        $course = Course::factory()->for(Language::factory()->create(['slug' => 'cpp']))->create(['title' => 'C++ sabaqlıǵı']);
        Lesson::factory()->for($course)->published()->create(['title' => 'Ózgeriwshiler']);

        $this->getJson('/api/v1/search?q=ozgeriwshi')
            ->assertOk()
            ->assertJsonPath('data.query', 'ozgeriwshi')
            ->assertJsonPath('data.results.0.path', '/sabaqliqlar/cpp-sabaqligi/ozgeriwshiler')
            ->assertJsonStructure(['data' => ['query', 'results' => [['type', 'title', 'snippet', 'path']]]]);
    });

    it('rejects too short, too long or unknown-type searches', function () {
        $this->getJson('/api/v1/search?q=a')->assertUnprocessable();
        $this->getJson('/api/v1/search?q='.str_repeat('a', 101))->assertUnprocessable();
        $this->getJson('/api/v1/search?q=abc&type=user')->assertUnprocessable();
    });
});
