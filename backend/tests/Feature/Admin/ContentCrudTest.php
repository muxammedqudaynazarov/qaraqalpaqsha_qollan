<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use App\Models\User;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->course = Course::factory()->create();
});

it('lets a volunteer create a sanitized draft lesson', function () {
    $this->actingAs($this->volunteer)->postJson('/api/admin/content/lessons', [
        'course_id' => $this->course->id,
        'title' => 'Ózgeriwshiler',
        'body_html' => '<p>Mısal</p><script>alert(1)</script>',
        'status' => 'published',
        'author_id' => $this->editor->id,
    ])
        ->assertCreated()
        ->assertJsonPath('data.type', 'lessons')
        ->assertJsonPath('data.slug', 'ozgeriwshiler')
        ->assertJsonPath('data.status', 'draft')
        ->assertJsonPath('data.author.id', $this->volunteer->id)
        ->assertJsonPath('data.fields.body_html', '<p>Mısal</p>')
        ->assertJsonPath('data.fields.course_id', $this->course->id);
});

it('ignores status changes sent through update', function () {
    $lesson = Lesson::factory()->for($this->course)->create(['author_id' => $this->volunteer->id]);

    $this->actingAs($this->volunteer)->putJson("/api/admin/content/lessons/{$lesson->id}", ['status' => 'published', 'title' => 'Jańa'])
        ->assertOk()
        ->assertJsonPath('data.status', 'draft')
        ->assertJsonPath('data.title', 'Jańa');
});

it('hides other people\'s content from a volunteer', function () {
    $foreign = Lesson::factory()->for($this->course)->create(['author_id' => $this->editor->id]);
    Lesson::factory()->for($this->course)->create(['author_id' => $this->volunteer->id]);

    $this->actingAs($this->volunteer)->getJson("/api/admin/content/lessons/{$foreign->id}")->assertForbidden();
    $this->actingAs($this->volunteer)->putJson("/api/admin/content/lessons/{$foreign->id}", ['title' => 'X'])->assertForbidden();
    $this->actingAs($this->volunteer)->getJson('/api/admin/content/lessons')
        ->assertOk()
        ->assertJsonCount(1, 'data')
        ->assertJsonPath('data.0.author.id', $this->volunteer->id);
});

it('lets an editor edit anyone\'s content and filter by status', function () {
    $lesson = Lesson::factory()->for($this->course)->create(['author_id' => $this->volunteer->id, 'status' => ContentStatus::InReview]);
    Lesson::factory()->for($this->course)->create();

    $this->actingAs($this->editor)->putJson("/api/admin/content/lessons/{$lesson->id}", ['title' => 'Tuzetilgen'])
        ->assertOk()->assertJsonPath('data.title', 'Tuzetilgen');
    $this->actingAs($this->editor)->getJson('/api/admin/content/lessons?status=in_review')
        ->assertOk()->assertJsonCount(1, 'data')
        ->assertJsonMissingPath('data.0.fields.body_html');
});

it('validates foreign keys and unknown types', function () {
    $this->actingAs($this->volunteer)->postJson('/api/admin/content/lessons', ['course_id' => 999999, 'title' => 'X'])
        ->assertUnprocessable()->assertJsonValidationErrors('course_id');
    $this->actingAs($this->volunteer)->getJson('/api/admin/content/users')->assertNotFound();
});

it('rejects a taken slug instead of renaming it silently', function () {
    Lesson::factory()->for($this->course)->create(['title' => 'Kirispe']);

    $this->actingAs($this->editor)->postJson('/api/admin/content/lessons', [
        'course_id' => $this->course->id, 'title' => 'Basqa', 'slug' => 'kirispe',
    ])->assertUnprocessable()->assertJsonValidationErrors('slug');
});

it('only accepts related reference entries from the same language', function () {
    $html = ReferenceGroup::factory()->create();
    $css = ReferenceGroup::factory()->create();
    $cssEntry = ReferenceEntry::factory()->for($css, 'group')->create();
    $htmlEntry = ReferenceEntry::factory()->for($html, 'group')->create();

    $this->actingAs($this->editor)->postJson('/api/admin/content/reference-entries', [
        'group_id' => $html->id, 'title' => '<a>', 'related_ids' => [$cssEntry->id],
    ])->assertUnprocessable()->assertJsonValidationErrors('related_ids');

    $this->actingAs($this->editor)->postJson('/api/admin/content/reference-entries', [
        'group_id' => $html->id, 'title' => '<a>', 'related_ids' => [$htmlEntry->id],
    ])->assertCreated()->assertJsonPath('data.fields.related_ids', [$htmlEntry->id]);
});

it('syncs article languages', function () {
    $css = Language::factory()->create();

    $this->actingAs($this->volunteer)->postJson('/api/admin/content/articles', [
        'title' => 'Flexbox', 'body_html' => '<p>a</p>', 'language_ids' => [$css->id],
    ])->assertCreated()->assertJsonPath('data.fields.language_ids', [$css->id]);
});

it('requires a slug for pages and a valid difficulty for tasks', function () {
    $this->actingAs($this->editor)->postJson('/api/admin/content/pages', ['title' => 'Járdem'])
        ->assertUnprocessable()->assertJsonValidationErrors('slug');
    $this->actingAs($this->editor)->postJson('/api/admin/content/tasks', ['title' => 'Forma', 'difficulty' => 'qıyın'])
        ->assertUnprocessable()->assertJsonValidationErrors('difficulty');
});

it('lets a volunteer delete an own draft but not an own item in review', function () {
    $draft = Lesson::factory()->for($this->course)->create(['author_id' => $this->volunteer->id]);
    $inReview = Lesson::factory()->for($this->course)->create(['author_id' => $this->volunteer->id, 'status' => ContentStatus::InReview]);

    $this->actingAs($this->volunteer)->deleteJson("/api/admin/content/lessons/{$inReview->id}")->assertForbidden();
    $this->actingAs($this->volunteer)->deleteJson("/api/admin/content/lessons/{$draft->id}")->assertNoContent();
    expect(Lesson::find($draft->id))->toBeNull();
});
