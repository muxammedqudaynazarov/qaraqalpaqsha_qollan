<?php

use App\Enums\Role;
use App\Models\Article;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => Role::Admin]);
});

it('stores tidy keywords for a material and shows them on the public API', function () {
    $article = Article::factory()->published()->create(['slug' => 'html-baslaw']);

    $this->actingAs($this->admin)->putJson("/api/admin/content/articles/{$article->id}", [
        'keywords' => ['  HTML qaraqalpaqsha ', 'html qaraqalpaqsha', 'Sayt jaratıw', ''],
    ])->assertOk()->assertJsonPath('data.fields.keywords', ['HTML qaraqalpaqsha', 'Sayt jaratıw']);

    $this->getJson('/api/v1/articles/html-baslaw')->assertJsonPath('data.keywords', ['HTML qaraqalpaqsha', 'Sayt jaratıw']);
});

it('accepts keywords for every kind of material', function (string $type, string $model) {
    $item = $model::factory()->create();

    $this->actingAs($this->admin)->putJson("/api/admin/content/{$type}/{$item->id}", ['keywords' => ['HTML qollanba']])
        ->assertOk()->assertJsonPath('data.fields.keywords', ['HTML qollanba']);
})->with([
    ['lessons', Lesson::class],
    ['reference-entries', ReferenceEntry::class],
    ['recipes', Recipe::class],
    ['tasks', Task::class],
    ['pages', Page::class],
]);

it('limits the number and length of keywords', function () {
    $article = Article::factory()->create();
    $url = "/api/admin/content/articles/{$article->id}";

    $this->actingAs($this->admin)->putJson($url, ['keywords' => array_map(fn ($i) => "soz {$i}", range(1, 21))])
        ->assertUnprocessable()->assertJsonValidationErrors('keywords');
    $this->actingAs($this->admin)->putJson($url, ['keywords' => [str_repeat('a', 61)]])
        ->assertUnprocessable()->assertJsonValidationErrors('keywords.0');
});

it('keeps keywords for languages and courses', function () {
    $html = Language::factory()->create(['slug' => 'html', 'is_published' => true]);
    $course = Course::factory()->for($html)->create(['slug' => 'html-tiykarlari', 'is_published' => true]);

    $this->actingAs($this->admin)->putJson("/api/admin/languages/{$html->id}", ['keywords' => ['HTML qollanba', 'HTML qaraqalpaqsha']])->assertOk();
    $this->actingAs($this->admin)->putJson("/api/admin/courses/{$course->id}", ['keywords' => ['Sayt jaratıw']])->assertOk();

    $this->getJson('/api/v1/languages/html')->assertJsonPath('data.keywords', ['HTML qollanba', 'HTML qaraqalpaqsha']);
    $this->getJson('/api/v1/courses/html-tiykarlari')->assertJsonPath('data.keywords', ['Sayt jaratıw']);
});

it('lets the admin set the site title and keywords for the home page', function () {
    $this->actingAs($this->admin)->putJson('/api/admin/settings', [
        'seo_title' => 'QollanUZ — HTML, CSS, JavaScript qaraqalpaqsha',
        'seo_keywords' => ['HTML qaraqalpaqsha', ' Qaraqalpaq web ', 'qaraqalpaq web'],
    ])->assertOk()->assertJsonPath('data.seo_keywords', ['HTML qaraqalpaqsha', 'Qaraqalpaq web']);

    $this->getJson('/api/v1/settings')
        ->assertJsonPath('data.seo_title', 'QollanUZ — HTML, CSS, JavaScript qaraqalpaqsha')
        ->assertJsonPath('data.seo_keywords', ['HTML qaraqalpaqsha', 'Qaraqalpaq web']);

    $this->actingAs($this->admin)->putJson('/api/admin/settings', ['seo_title' => str_repeat('x', 71)])->assertUnprocessable();
});
