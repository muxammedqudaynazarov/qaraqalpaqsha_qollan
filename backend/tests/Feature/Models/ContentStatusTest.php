<?php

use App\Enums\ContentStatus;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;

it('published scope returns only published content whose time has come', function () {
    $course = Course::factory()->create();
    Lesson::factory()->for($course)->create(['status' => ContentStatus::Draft]);
    Lesson::factory()->for($course)->published()->create();
    Lesson::factory()->for($course)->create([
        'status' => ContentStatus::Published,
        'published_at' => now()->addDay(),
    ]);

    expect(Lesson::published()->count())->toBe(1);
});

it('fills search_text on save from title and body without markup', function () {
    $lesson = Lesson::factory()->create([
        'title' => 'Ózgeriwshiler',
        'summary' => null,
        'body_html' => '<p>Mısal</p>',
    ]);

    expect($lesson->fresh()->search_text)
        ->toContain('ozgeriwshiler')
        ->toContain('misal')
        ->not->toContain('<p>');
});

it('gives a duplicate lesson title a -2 slug within the same course only', function () {
    $course = Course::factory()->create();
    $other = Course::factory()->create();

    $first = Lesson::factory()->for($course)->create(['title' => 'Ózgeriwshiler']);
    $second = Lesson::factory()->for($course)->create(['title' => 'Ózgeriwshiler']);
    $elsewhere = Lesson::factory()->for($other)->create(['title' => 'Ózgeriwshiler']);

    expect($first->slug)->toBe('ozgeriwshiler')
        ->and($second->slug)->toBe('ozgeriwshiler-2')
        ->and($elsewhere->slug)->toBe('ozgeriwshiler');
});

it('keeps reference entry slugs unique per language', function () {
    $group = ReferenceGroup::factory()->create();
    $a = ReferenceEntry::factory()->for($group, 'group')->create(['title' => '<a>']);
    $b = ReferenceEntry::factory()->for($group, 'group')->create(['title' => '<a>']);

    expect($a->slug)->toBe('a')
        ->and($b->slug)->toBe('a-2')
        ->and($a->language_id)->toBe($group->language_id);
});

it('does not change an existing slug when the title changes', function () {
    $lesson = Lesson::factory()->create(['title' => 'Birinshi']);
    $lesson->update(['title' => 'Ekinshi']);

    expect($lesson->fresh()->slug)->toBe('birinshi');
});
