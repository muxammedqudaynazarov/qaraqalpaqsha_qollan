<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Author;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use App\Models\Task;
use App\Models\User;

beforeEach(function () {
    $this->ali = Author::factory()->create(['name' => 'Ali Avtor', 'avatar_url' => 'https://avatars.yandex.net/x']);
    $this->bek = Author::factory()->create(['name' => 'Bek Avtor']);
});

it('shows authors in order on every content endpoint', function () {
    $lang = Language::factory()->create(['slug' => 'html']);
    $course = Course::factory()->for($lang)->create(['slug' => 'html-kurs']);
    $lesson = Lesson::factory()->for($course)->published()->create(['slug' => 'kirispe']);
    $entry = ReferenceEntry::factory()->for(ReferenceGroup::factory()->for($lang), 'group')->published()->create(['slug' => 'a']);
    $article = Article::factory()->published()->create(['slug' => 'maqala']);
    $recipe = Recipe::factory()->published()->create(['slug' => 'retsept', 'language_id' => null]);
    $task = Task::factory()->published()->create(['slug' => 'tapsirma', 'language_id' => null]);
    foreach ([$lesson, $entry, $article, $recipe, $task] as $item) {
        $item->syncAuthors([$this->bek->id, $this->ali->id]);
    }

    $expected = [
        ['slug' => $this->bek->slug, 'name' => 'Bek Avtor', 'avatar_url' => null],
        ['slug' => $this->ali->slug, 'name' => 'Ali Avtor', 'avatar_url' => 'https://avatars.yandex.net/x'],
    ];

    $this->getJson('/api/v1/courses/html-kurs/lessons/kirispe')->assertJsonPath('data.authors', $expected);
    $this->getJson('/api/v1/languages/html/reference/a')->assertJsonPath('data.authors', $expected);
    $this->getJson('/api/v1/articles/maqala')->assertJsonPath('data.authors', $expected);
    $this->getJson('/api/v1/articles')->assertJsonPath('data.0.authors', $expected);
    $this->getJson('/api/v1/recipes/retsept')->assertJsonPath('data.authors', $expected);
    $this->getJson('/api/v1/recipes')->assertJsonPath('data.0.authors', $expected);
    $this->getJson('/api/v1/tasks/tapsirma')->assertJsonPath('data.authors', $expected);
    $this->getJson('/api/v1/tasks')->assertJsonPath('data.0.authors', $expected);
});

it('lists only authors with visible content, most productive first', function () {
    Article::factory()->published()->count(2)->create()->each->syncAuthors([$this->bek->id]);
    Article::factory()->published()->create()->syncAuthors([$this->ali->id]);
    Article::factory()->create(['status' => ContentStatus::Draft])->syncAuthors([$this->ali->id, $this->ali->id]);
    $spam = User::factory()->create(['name' => 'Spam']);
    Article::factory()->create(['status' => ContentStatus::InReview])->syncAuthors([$spam->author->id]);

    $this->getJson('/api/v1/authors')->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.slug', $this->bek->slug)
        ->assertJsonPath('data.0.published_count', 2)
        ->assertJsonPath('data.1.slug', $this->ali->slug)
        ->assertJsonPath('data.1.published_count', 1);
});

it('does not count content hidden behind an unpublished language or course', function () {
    $hidden = Language::factory()->create(['is_published' => false]);
    Recipe::factory()->published()->create(['language_id' => $hidden->id])->syncAuthors([$this->ali->id]);

    $this->getJson('/api/v1/authors')->assertJsonCount(0, 'data');
    $this->getJson("/api/v1/authors/{$this->ali->slug}")->assertNotFound();
});

it('shows an author page with published content only', function () {
    $this->ali->update(['bio' => 'Mug\'allim', 'links' => ['github' => 'https://github.com/ali']]);
    $published = Article::factory()->published()->create(['slug' => 'korinedi', 'title' => 'Kórinedi']);
    $published->syncAuthors([$this->ali->id]);
    Article::factory()->create(['slug' => 'qaralama', 'status' => ContentStatus::Draft])->syncAuthors([$this->ali->id]);
    $lesson = Lesson::factory()->for(Course::factory()->create(['slug' => 'kurs']))->published()->create(['slug' => 'sabaq']);
    $lesson->syncAuthors([$this->ali->id]);

    $this->getJson("/api/v1/authors/{$this->ali->slug}")->assertOk()
        ->assertJsonPath('data.name', 'Ali Avtor')
        ->assertJsonPath('data.bio', 'Mug\'allim')
        ->assertJsonPath('data.links.github', 'https://github.com/ali')
        ->assertJsonPath('data.published_count', 2)
        ->assertJsonCount(1, 'data.articles')
        ->assertJsonPath('data.articles.0.slug', 'korinedi')
        ->assertJsonPath('data.lessons.0.slug', 'sabaq')
        ->assertJsonPath('data.lessons.0.course.slug', 'kurs')
        ->assertJsonPath('data.reference_entries', [])
        ->assertJsonPath('data.recipes', [])
        ->assertJsonPath('data.tasks', []);
});

it('returns 404 for an author without published content', function () {
    $this->getJson("/api/v1/authors/{$this->bek->slug}")->assertNotFound();
    $this->getJson('/api/v1/authors/joq')->assertNotFound();
});

it('adds authors to the home page', function () {
    Article::factory()->published()->create()->syncAuthors([$this->ali->id]);

    $this->getJson('/api/v1/home')->assertOk()
        ->assertJsonPath('data.authors.0.slug', $this->ali->slug)
        ->assertJsonPath('data.authors.0.published_count', 1)
        ->assertJsonPath('data.latest_articles.0.authors.0.name', 'Ali Avtor');
});
