<?php

use App\Enums\ContentStatus;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;

it('tells how much material each language has', function () {
    $html = Language::factory()->create(['slug' => 'html', 'sort_order' => 1]);
    $sql = Language::factory()->create(['slug' => 'sql', 'sort_order' => 2]);
    $group = ReferenceGroup::factory()->for($html)->create();
    $a = ReferenceEntry::factory()->for($group, 'group')->published()->create(['slug' => 'a']);
    ReferenceEntry::factory()->for($group, 'group')->published()->create(['slug' => 'p']);
    ReferenceEntry::factory()->for($group, 'group')->create(['slug' => 'draft', 'status' => ContentStatus::Draft]);
    ReferenceEntry::factory()->published()->create(['parent_id' => $a->id, 'group_id' => null, 'slug' => 'href']);
    $course = Course::factory()->for($html)->create();
    Lesson::factory()->for($course)->published()->count(3)->create();
    Lesson::factory()->for($course)->create(['status' => ContentStatus::Draft]);

    $expected = ['courses' => 1, 'lessons' => 3, 'reference_entries' => 2, 'attributes' => 1];
    $this->getJson('/api/v1/languages')->assertOk()
        ->assertJsonPath('data.0.slug', 'html')->assertJsonPath('data.0.stats', $expected)
        ->assertJsonPath('data.1.stats', ['courses' => 0, 'lessons' => 0, 'reference_entries' => 0, 'attributes' => 0]);
    $this->getJson('/api/v1/home')->assertJsonPath('data.languages.0.stats', $expected);
});
