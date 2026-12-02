<?php

use App\Enums\Role;
use App\Models\Article;
use App\Models\Media;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    config(['qollan.limits.daily_media' => 3, 'qollan.limits.daily_content' => 4]);
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

function fakeMedia(User $user, int $count, $createdAt = null): void
{
    foreach (range(1, $count) as $i) {
        $m = Media::create(['path' => "media/x{$i}.png", 'original_name' => 'x.png', 'mime' => 'image/png', 'size' => 1, 'uploaded_by' => $user->id]);
        if ($createdAt) {
            $m->forceFill(['created_at' => $createdAt])->save();
        }
    }
}

it('stops a volunteer after the daily media limit', function () {
    fakeMedia($this->volunteer, 3);

    $this->actingAs($this->volunteer)->postJson('/api/admin/media', ['file' => UploadedFile::fake()->image('a.png')])
        ->assertTooManyRequests();
});

it('does not limit editors', function () {
    fakeMedia($this->editor, 3);

    $this->actingAs($this->editor)->postJson('/api/admin/media', ['file' => UploadedFile::fake()->image('a.png')])
        ->assertCreated();
});

it('ignores uploads older than 24 hours', function () {
    fakeMedia($this->volunteer, 3, now()->subHours(25));

    $this->actingAs($this->volunteer)->postJson('/api/admin/media', ['file' => UploadedFile::fake()->image('a.png')])
        ->assertCreated();
});

it('stops a volunteer after the daily content limit across all types', function () {
    Article::factory()->count(2)->create(['author_id' => $this->volunteer->id]);
    Recipe::factory()->count(2)->create(['author_id' => $this->volunteer->id]);

    $this->actingAs($this->volunteer)->postJson('/api/admin/content/articles', ['title' => 'Jańa'])
        ->assertTooManyRequests();
});
