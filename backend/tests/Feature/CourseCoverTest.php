<?php

use App\Enums\Role;
use App\Models\Course;
use App\Models\Language;
use App\Models\Media;
use App\Models\User;

beforeEach(function () {
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->media = Media::create(['path' => 'media/kurs.webp', 'original_name' => 'kurs.webp', 'mime' => 'image/webp', 'size' => 10, 'uploaded_by' => $this->editor->id]);
    $this->language = Language::factory()->create(['slug' => 'html']);
});

it('lets editors give a course a cover image', function () {
    $course = Course::factory()->for($this->language)->create();

    $this->actingAs($this->editor)->putJson("/api/admin/courses/{$course->id}", ['cover_media_id' => $this->media->id])
        ->assertOk()
        ->assertJsonPath('data.cover_media_id', $this->media->id)
        ->assertJsonPath('data.cover_url', $this->media->url());

    $this->actingAs($this->editor)->putJson("/api/admin/courses/{$course->id}", ['cover_media_id' => 999999])
        ->assertUnprocessable()->assertJsonValidationErrors('cover_media_id');
    $this->actingAs($this->editor)->putJson("/api/admin/courses/{$course->id}", ['cover_media_id' => null])
        ->assertOk()->assertJsonPath('data.cover_url', null);
});

it('shows the cover in the public course list, course page and language page', function () {
    Course::factory()->for($this->language)->create(['slug' => 'html-tiykarlari', 'is_published' => true, 'cover_media_id' => $this->media->id]);
    $url = $this->media->url();

    $this->getJson('/api/v1/courses')->assertJsonPath('data.0.cover_url', $url);
    $this->getJson('/api/v1/courses/html-tiykarlari')->assertJsonPath('data.cover_url', $url);
    $this->getJson('/api/v1/languages/html')->assertJsonPath('data.courses.0.cover_url', $url);
});

it('drops the cover when the image is deleted', function () {
    $course = Course::factory()->for($this->language)->create(['cover_media_id' => $this->media->id]);
    $this->media->delete();

    expect($course->fresh()->cover_media_id)->toBeNull();
});
