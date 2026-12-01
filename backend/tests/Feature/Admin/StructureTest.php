<?php

use App\Enums\Role;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\User;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

it('lets every staff member read the structure but only editors change it', function () {
    Language::factory()->create(['slug' => 'html']);

    $this->actingAs($this->volunteer)->getJson('/api/admin/languages')->assertOk()->assertJsonCount(1, 'data');
    $this->actingAs($this->volunteer)->postJson('/api/admin/languages', ['slug' => 'go', 'name' => 'Go'])->assertForbidden();
    $this->actingAs($this->editor)->postJson('/api/admin/languages', ['slug' => 'go', 'name' => 'Go'])
        ->assertCreated()->assertJsonPath('data.slug', 'go');
});

it('creates a course with an automatic slug and validates its language', function () {
    $lang = Language::factory()->create();

    $this->actingAs($this->editor)->postJson('/api/admin/courses', ['language_id' => $lang->id, 'title' => 'Python sabaqlıǵı'])
        ->assertCreated()->assertJsonPath('data.slug', 'python-sabaqligi');
    $this->actingAs($this->editor)->postJson('/api/admin/courses', ['language_id' => 999999, 'title' => 'X'])
        ->assertUnprocessable()->assertJsonValidationErrors('language_id');
});

it('rejects a duplicate language slug', function () {
    Language::factory()->create(['slug' => 'html']);

    $this->actingAs($this->editor)->postJson('/api/admin/languages', ['slug' => 'html', 'name' => 'HTML'])
        ->assertUnprocessable()->assertJsonValidationErrors('slug');
});

it('refuses to delete a course that still has lessons', function () {
    $course = Course::factory()->create();
    Lesson::factory()->for($course)->create();
    $empty = Course::factory()->create();

    $this->actingAs($this->editor)->deleteJson("/api/admin/courses/{$course->id}")->assertUnprocessable();
    $this->actingAs($this->editor)->deleteJson("/api/admin/courses/{$empty->id}")->assertNoContent();
});

it('manages SQL datasets', function () {
    $this->actingAs($this->editor)->postJson('/api/admin/sql-datasets', [
        'title' => 'Kitaplar', 'setup_sql' => 'CREATE TABLE kitap (id INT);',
    ])->assertCreated()->assertJsonPath('data.slug', 'kitaplar');
});
