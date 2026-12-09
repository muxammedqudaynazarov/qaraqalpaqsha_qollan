<?php

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Author;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Services\Search\SearchService;

function cppLesson(array $attrs = []): Lesson
{
    $language = Language::factory()->create(['slug' => 'cpp', 'name' => 'C++']);
    $course = Course::factory()->for($language)->create(['title' => 'C++ sabaqlıǵı']);

    return Lesson::factory()->for($course)->published()->create(array_merge([
        'title' => 'Ózgeriwshiler hám maǵlıwmat túrleri',
    ], $attrs));
}

it('finds a lesson by an ASCII query and builds its frontend path', function () {
    cppLesson();

    $results = app(SearchService::class)->search('ozgeriwshi');

    expect($results)->toHaveCount(1)
        ->and($results[0]->type)->toBe('lesson')
        ->and($results[0]->title)->toBe('Ózgeriwshiler hám maǵlıwmat túrleri')
        ->and($results[0]->path)->toBe('/tutorials/cpp-sabaqligi/ozgeriwshiler-ham-magliwmat-turleri');
});

it('finds a lesson by an uppercase query', function () {
    cppLesson();

    expect(app(SearchService::class)->search('ÓZGERIWSHI'))->toHaveCount(1);
});

it('skips drafts and lessons in unpublished courses', function () {
    $lesson = cppLesson(['status' => ContentStatus::Draft]);
    $hiddenCourse = Course::factory()->create(['is_published' => false]);
    Lesson::factory()->for($hiddenCourse)->published()->create(['title' => 'Ózgeriwshiler jasırın']);

    expect(app(SearchService::class)->search('ozgeriwshi'))->toBeEmpty();
});

it('treats % and _ as literal characters', function () {
    Article::factory()->published()->create(['title' => 'Progress 100% tayyar']);
    Article::factory()->published()->create(['title' => 'Progress 1000 tayyar']);

    $results = app(SearchService::class)->search('100%');

    expect($results)->toHaveCount(1)
        ->and($results[0]->title)->toBe('Progress 100% tayyar');
});

it('filters results by type', function () {
    cppLesson();
    Article::factory()->published()->create(['title' => 'Ózgeriwshiler haqqında maqala']);

    $results = app(SearchService::class)->search('ozgeriwshi', 'article');

    expect($results)->toHaveCount(1)
        ->and($results[0]->type)->toBe('article')
        ->and($results[0]->path)->toStartWith('/news/');
});

describe('authors', function () {
    it('finds an author with published material by name, whatever the letters', function () {
        $author = Author::factory()->create(['name' => 'ABILKASÍMOV QUDAYBERGEN ABILKASÍM ULÍ', 'bio' => 'Mug\'allim']);
        Article::factory()->published()->create()->syncAuthors([$author->id]);

        $results = app(SearchService::class)->search('abilkasimov qudaybergen');

        expect($results)->not->toBeEmpty()
            ->and($results[0]->type)->toBe('author')
            ->and($results[0]->title)->toBe('ABILKASÍMOV QUDAYBERGEN ABILKASÍM ULÍ')
            ->and($results[0]->path)->toBe("/authors/{$author->slug}");
        expect(app(SearchService::class)->search('Abilkasímov', 'author'))->toHaveCount(1);
    });

    it('does not find authors without published material', function () {
        Author::factory()->create(['name' => 'Spam Avtor']);

        expect(app(SearchService::class)->search('spam avtor'))->toBeEmpty();
    });
});
