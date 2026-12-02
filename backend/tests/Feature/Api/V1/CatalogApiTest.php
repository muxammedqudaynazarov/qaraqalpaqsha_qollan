<?php

use App\Enums\ContentStatus;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;

describe('languages', function () {
    it('lists only published languages', function () {
        Language::factory()->create(['slug' => 'html', 'name' => 'HTML', 'sort_order' => 1]);
        Language::factory()->create(['slug' => 'hidden', 'is_published' => false]);

        $this->getJson('/api/v1/languages')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'html')
            ->assertJsonStructure(['data' => [['slug', 'name', 'short_description', 'category_label', 'sample_snippet']]]);
    });

    it('shows a language with its visible courses and reference groups', function () {
        $lang = Language::factory()->create(['slug' => 'cpp']);
        $course = Course::factory()->for($lang)->create();
        Lesson::factory()->for($course)->published()->count(2)->create();
        Lesson::factory()->for($course)->create(['status' => ContentStatus::Draft]);
        Course::factory()->for($lang)->create(['is_published' => false]);
        $group = ReferenceGroup::factory()->for($lang)->create();
        ReferenceEntry::factory()->for($group, 'group')->published()->create();

        $this->getJson('/api/v1/languages/cpp')
            ->assertOk()
            ->assertJsonCount(1, 'data.courses')
            ->assertJsonPath('data.courses.0.lessons_count', 2)
            ->assertJsonPath('data.reference_groups.0.entries_count', 1)
            ->assertJsonStructure(['data' => [
                'slug', 'name',
                'courses' => [['slug', 'title', 'description', 'level', 'lessons_count']],
                'reference_groups' => [['slug', 'title', 'entries_count']],
            ]]);
    });

    it('returns 404 for an unpublished language', function () {
        Language::factory()->create(['slug' => 'hidden', 'is_published' => false]);

        $this->getJson('/api/v1/languages/hidden')->assertNotFound();
    });
});

describe('reference', function () {
    beforeEach(function () {
        $this->lang = Language::factory()->create(['slug' => 'html', 'name' => 'HTML']);
        $this->group = ReferenceGroup::factory()->for($this->lang)->create(['title' => 'HTML tegleri']);
        $entry = fn (string $title, int $order) => ReferenceEntry::factory()->for($this->group, 'group')
            ->published()->create(['title' => $title, 'sort_order' => $order]);
        $this->doctype = $entry('<!DOCTYPE>', 1);
        $this->a = $entry('<a>', 2);
        $this->abbr = $entry('<abbr>', 3);
        $this->a->related()->attach($this->abbr);
        ReferenceEntry::factory()->for($this->group, 'group')->create(['title' => '<draft>', 'sort_order' => 4]);
    });

    it('lists groups with their published entries', function () {
        $this->getJson('/api/v1/languages/html/reference')
            ->assertOk()
            ->assertJsonPath('data.language.slug', 'html')
            ->assertJsonCount(3, 'data.groups.0.entries')
            ->assertJsonStructure(['data' => ['language' => ['slug', 'name'], 'groups' => [['slug', 'title', 'entries' => [['slug', 'title', 'summary']]]]]]);
    });

    it('shows an entry with neighbours and related entries', function () {
        $this->getJson('/api/v1/languages/html/reference/a')
            ->assertOk()
            ->assertJsonPath('data.title', '<a>')
            ->assertJsonPath('data.prev', null) // alifbo tartibi: a — birinchi
            ->assertJsonPath('data.next.slug', 'abbr')
            ->assertJsonPath('data.related.0.slug', 'abbr')
            ->assertJsonStructure(['data' => ['slug', 'title', 'summary', 'syntax', 'body_html', 'browser_support', 'group' => ['slug', 'title'], 'language' => ['slug', 'name'], 'related', 'prev', 'next']]);
    });

    it('returns 404 for a draft entry', function () {
        $this->getJson('/api/v1/languages/html/reference/draft')->assertNotFound();
    });
});

describe('courses and lessons', function () {
    beforeEach(function () {
        $this->lang = Language::factory()->create(['slug' => 'cpp', 'name' => 'C++']);
        $this->course = Course::factory()->for($this->lang)->create(['title' => 'C++ sabaqlıǵı']);
        $lesson = fn (int $pos, string $title) => Lesson::factory()->for($this->course)->published()
            ->create(['position' => $pos, 'title' => $title]);
        $this->l1 = $lesson(1, 'Kirispe');
        $this->l2 = $lesson(2, 'Birinshi programma');
        $this->l3 = $lesson(3, 'Kirgiziw hám shıǵarıw');
        Lesson::factory()->for($this->course)->create(['position' => 4, 'title' => 'Qoralama']);
    });

    it('lists visible courses filtered by language', function () {
        Course::factory()->create();

        $this->getJson('/api/v1/courses?language=cpp')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.slug', 'cpp-sabaqligi')
            ->assertJsonPath('data.0.lessons_count', 3)
            ->assertJsonStructure(['data' => [['slug', 'title', 'description', 'level', 'language' => ['slug', 'name'], 'lessons_count']]]);
    });

    it('shows a course with its published lessons in order', function () {
        $this->getJson('/api/v1/courses/cpp-sabaqligi')
            ->assertOk()
            ->assertJsonCount(3, 'data.lessons')
            ->assertJsonPath('data.lessons.0.slug', 'kirispe')
            ->assertJsonStructure(['data' => ['lessons' => [['slug', 'position', 'title', 'summary']]]]);
    });

    it('shows a lesson with prev and next', function () {
        $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/birinshi-programma')
            ->assertOk()
            ->assertJsonPath('data.prev.slug', 'kirispe')
            ->assertJsonPath('data.next.slug', 'kirgiziw-ham-shigariw')
            ->assertJsonPath('data.course.lessons_count', 3)
            ->assertJsonStructure(['data' => ['slug', 'position', 'title', 'summary', 'body_html', 'published_at', 'course' => ['slug', 'title', 'lessons_count', 'language' => ['slug', 'name']], 'prev' => ['slug', 'title', 'position'], 'next']]);
    });

    it('has no prev on the first lesson', function () {
        $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/kirispe')
            ->assertOk()
            ->assertJsonPath('data.prev', null);
    });

    it('returns 404 for a draft lesson', function () {
        $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/qoralama')->assertNotFound();
    });

    it('returns 404 for a published lesson in an unpublished course', function () {
        $this->course->update(['is_published' => false]);

        $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/kirispe')->assertNotFound();
        $this->getJson('/api/v1/courses/cpp-sabaqligi')->assertNotFound();
    });

    it('returns 404 for a course whose language is unpublished', function () {
        $this->lang->update(['is_published' => false]);

        $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/kirispe')->assertNotFound();
    });
});
