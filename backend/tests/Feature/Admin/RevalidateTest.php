<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Course;
use App\Models\Lesson;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    config([
        'qollan.frontend.revalidate_url' => 'https://qollan.uz/api/revalidate',
        'qollan.frontend.revalidate_secret' => 's3cret',
    ]);
    $this->editor = User::factory()->create(['role' => Role::Admin]); // tasdiqlovchi — admin
    $this->admin = User::factory()->create(['role' => Role::Admin]);
    $this->course = Course::factory()->create(['slug' => 'cpp-sabaqligi']);
});

function sentTags(): array
{
    return Http::recorded()->flatMap(fn ($pair) => $pair[0]['tags'] ?? [])->unique()->values()->all();
}

it('tells the frontend which pages to refresh when content is approved', function () {
    $lesson = Lesson::factory()->for($this->course)->create(['slug' => 'kirispe', 'status' => ContentStatus::InReview]);
    Http::fake();

    $this->actingAs($this->editor)->postJson("/api/admin/content/lessons/{$lesson->id}/approve")->assertOk();

    Http::assertSentCount(1);
    Http::assertSent(fn (Request $r) => $r->url() === 'https://qollan.uz/api/revalidate'
        && $r->header('X-Revalidate-Secret') === ['s3cret']);
    expect(sentTags())->toContain('content', 'lessons', 'lessons:cpp-sabaqligi/kirispe');
});

it('stays quiet while a draft is edited', function () {
    $lesson = Lesson::factory()->for($this->course)->create(['author_id' => $this->editor->id]);
    Http::fake();

    $this->actingAs($this->editor)->putJson("/api/admin/content/lessons/{$lesson->id}", ['title' => 'Jańa'])->assertOk();

    // Faqat sozlash paytida yaratilgan kurs uchun umumiy `content` bo'lishi mumkin; dars sahifalari emas.
    expect(sentTags())->not->toContain('lessons');
});

it('notifies when published content is edited or unpublished', function () {
    $lesson = Lesson::factory()->for($this->course)->published()->create(['slug' => 'kirispe']);
    Http::fake();

    $this->actingAs($this->editor)->putJson("/api/admin/content/lessons/{$lesson->id}", ['title' => 'Jańa'])->assertOk();
    $this->actingAs($this->editor)->postJson("/api/admin/content/lessons/{$lesson->id}/unpublish")->assertOk();

    Http::assertSentCount(2);
});

it('does nothing when no frontend URL is configured', function () {
    config(['qollan.frontend.revalidate_url' => null]);
    $lesson = Lesson::factory()->for($this->course)->create(['status' => ContentStatus::InReview]);
    Http::fake();

    $this->actingAs($this->editor)->postJson("/api/admin/content/lessons/{$lesson->id}/approve")->assertOk();

    Http::assertNothingSent();
});

it('refreshes everything when settings or structure change', function () {
    Http::fake();

    $this->actingAs($this->admin)->putJson('/api/admin/settings', ['telegram_url' => 'https://t.me/qollan'])->assertOk();

    expect(sentTags())->toBe(['content']);
});

it('keeps working when the frontend is down', function () {
    $lesson = Lesson::factory()->for($this->course)->create(['status' => ContentStatus::InReview]);
    Http::fake(['*' => Http::response('down', 503)]);

    $this->actingAs($this->editor)->postJson("/api/admin/content/lessons/{$lesson->id}/approve")
        ->assertOk()->assertJsonPath('data.status', 'published');
});
