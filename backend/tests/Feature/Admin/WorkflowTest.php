<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\User;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Admin]); // tasdiqlovchi — admin
    $this->course = Course::factory()->for(Language::factory()->create(['slug' => 'cpp']))->create(['slug' => 'cpp-sabaqligi']);
    $this->lesson = Lesson::factory()->for($this->course)->create([
        'author_id' => $this->volunteer->id, 'title' => 'Ózgeriwshiler', 'slug' => 'ozgeriwshiler',
    ]);
    $this->url = "/api/admin/content/lessons/{$this->lesson->id}";
});

it('takes a draft through review to the public API', function () {
    $this->actingAs($this->volunteer)->postJson("{$this->url}/submit")->assertOk()->assertJsonPath('data.status', 'in_review');
    $this->actingAs($this->editor)->postJson("{$this->url}/approve")
        ->assertOk()
        ->assertJsonPath('data.status', 'published')
        ->assertJsonPath('data.reviewer.id', $this->editor->id);

    expect($this->lesson->fresh()->published_at)->not->toBeNull();
    $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/ozgeriwshiler')->assertOk();
});

it('does not let a volunteer approve', function () {
    $this->lesson->update(['status' => ContentStatus::InReview]);

    $this->actingAs($this->volunteer)->postJson("{$this->url}/approve")->assertForbidden();
});

it('rejects transitions that do not fit the current status', function () {
    $this->actingAs($this->editor)->postJson("{$this->url}/approve")->assertUnprocessable();
    $this->actingAs($this->editor)->postJson("{$this->url}/unpublish")->assertUnprocessable();
    $this->actingAs($this->editor)->postJson("{$this->url}/publish")->assertNotFound();
});

it('requires a note to reject and sends the item back to draft', function () {
    $this->lesson->update(['status' => ContentStatus::InReview]);

    $this->actingAs($this->editor)->postJson("{$this->url}/reject")->assertUnprocessable()->assertJsonValidationErrors('review_note');
    $this->actingAs($this->editor)->postJson("{$this->url}/reject", ['review_note' => 'Mısal kodın tekseriń.'])
        ->assertOk()
        ->assertJsonPath('data.status', 'draft')
        ->assertJsonPath('data.review_note', 'Mısal kodın tekseriń.');
});

it('unpublishes content so the public API no longer serves it', function () {
    $this->lesson->update(['status' => ContentStatus::Published, 'published_at' => now()->subHour()]);
    $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/ozgeriwshiler')->assertOk();

    $this->actingAs($this->editor)->postJson("{$this->url}/unpublish")->assertOk()->assertJsonPath('data.status', 'draft');
    $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/ozgeriwshiler')->assertNotFound();
});

it('records a revision on every save and restores an old one', function () {
    $this->actingAs($this->volunteer)->putJson($this->url, ['title' => 'Ekinshi'])->assertOk();
    $this->actingAs($this->volunteer)->putJson($this->url, ['title' => 'Úshinshi'])->assertOk();

    $revisions = $this->actingAs($this->volunteer)->getJson("{$this->url}/revisions")
        ->assertOk()
        ->assertJsonCount(3, 'data')
        ->assertJsonPath('data.0.snapshot.title', 'Úshinshi')
        ->assertJsonStructure(['data' => [['id', 'created_at', 'user', 'snapshot']]])
        ->json('data');

    $first = end($revisions)['id'];
    $this->actingAs($this->volunteer)->postJson("{$this->url}/revisions/{$first}/restore")->assertForbidden();
    $this->actingAs($this->editor)->postJson("{$this->url}/revisions/{$first}/restore")
        ->assertOk()
        ->assertJsonPath('data.title', 'Ózgeriwshiler')
        ->assertJsonPath('data.status', 'draft');

    expect($this->lesson->revisions()->count())->toBe(4);
});

it('refuses to restore a revision that belongs to other content', function () {
    $other = Lesson::factory()->for($this->course)->create();
    $revision = $other->revisions()->first();

    $this->actingAs($this->editor)->postJson("{$this->url}/revisions/{$revision->id}/restore")->assertNotFound();
});
