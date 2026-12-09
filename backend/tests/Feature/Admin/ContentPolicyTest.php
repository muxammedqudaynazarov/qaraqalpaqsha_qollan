<?php

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Enums\Role;
use App\Models\Article;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use App\Models\User;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->otherVolunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->admin = User::factory()->create(['role' => Role::Admin]);

    $this->ownDraft = Lesson::factory()->create(['author_id' => $this->volunteer->id]);
    $this->ownInReview = Lesson::factory()->create(['author_id' => $this->volunteer->id, 'status' => ContentStatus::InReview]);
    $this->foreignDraft = Lesson::factory()->create(['author_id' => $this->otherVolunteer->id]);
});

it('maps every content type to its model', function () {
    expect(ContentType::Lessons->modelClass())->toBe(Lesson::class)
        ->and(ContentType::ReferenceEntries->modelClass())->toBe(ReferenceEntry::class)
        ->and(ContentType::Articles->modelClass())->toBe(Article::class)
        ->and(ContentType::Recipes->modelClass())->toBe(Recipe::class)
        ->and(ContentType::Tasks->modelClass())->toBe(Task::class)
        ->and(ContentType::Pages->modelClass())->toBe(Page::class)
        ->and(ContentType::fromModel(new Task))->toBe(ContentType::Tasks)
        ->and(ContentType::Tasks->htmlFields())->toBe(['body_html', 'solution_html']);
});

it('lets a volunteer work only on own drafts', function () {
    $v = $this->volunteer;

    expect($v->can('create', Lesson::class))->toBeTrue()
        ->and($v->can('view', $this->ownDraft))->toBeTrue()
        ->and($v->can('update', $this->ownDraft))->toBeTrue()
        ->and($v->can('delete', $this->ownDraft))->toBeTrue()
        ->and($v->can('submit', $this->ownDraft))->toBeTrue()
        ->and($v->can('update', $this->ownInReview))->toBeFalse()
        ->and($v->can('delete', $this->ownInReview))->toBeFalse()
        ->and($v->can('view', $this->foreignDraft))->toBeFalse()
        ->and($v->can('update', $this->foreignDraft))->toBeFalse()
        ->and($v->can('submit', $this->foreignDraft))->toBeFalse()
        ->and($v->can('review', $this->ownInReview))->toBeFalse()
        ->and($v->can('restore', $this->ownDraft))->toBeFalse();
});

it('lets the admin do everything with content', function () {
    $published = Lesson::factory()->published()->create(['author_id' => $this->otherVolunteer->id]);

    foreach (['view', 'update', 'delete', 'submit', 'review', 'restore'] as $ability) {
        expect($this->admin->can($ability, $this->foreignDraft))->toBeTrue("admin {$ability}")
            ->and($this->admin->can($ability, $published))->toBeTrue("admin {$ability} published");
    }
});

it('lets editors work on unpublished content but leaves approval to the admin', function () {
    $published = Lesson::factory()->published()->create(['author_id' => $this->otherVolunteer->id]);

    foreach (['view', 'update', 'delete', 'submit'] as $ability) {
        expect($this->editor->can($ability, $this->foreignDraft))->toBeTrue("editor {$ability}");
    }
    expect($this->editor->can('update', $this->ownInReview))->toBeTrue()
        ->and($this->editor->can('review', $this->foreignDraft))->toBeFalse()
        ->and($this->editor->can('restore', $this->foreignDraft))->toBeFalse()
        ->and($this->editor->can('view', $published))->toBeTrue()
        ->and($this->editor->can('update', $published))->toBeFalse()
        ->and($this->editor->can('delete', $published))->toBeFalse();
});

it('denies everything to inactive staff', function () {
    $this->editor->update(['is_active' => false]);

    expect($this->editor->fresh()->can('view', $this->foreignDraft))->toBeFalse()
        ->and($this->editor->fresh()->can('create', Lesson::class))->toBeFalse();
});
