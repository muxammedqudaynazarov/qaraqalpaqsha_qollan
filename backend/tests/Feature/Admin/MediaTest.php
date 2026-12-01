<?php

use App\Enums\Role;
use App\Models\Media;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    Storage::fake('public');
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

it('uploads an image under a random name', function () {
    $response = $this->actingAs($this->volunteer)->postJson('/api/admin/media', [
        'file' => UploadedFile::fake()->image('mısal.png', 640, 480),
    ])->assertCreated()
        ->assertJsonPath('data.width', 640)
        ->assertJsonPath('data.original_name', 'mısal.png')
        ->assertJsonStructure(['data' => ['id', 'url', 'original_name', 'mime', 'size', 'width', 'height']]);

    $media = Media::findOrFail($response->json('data.id'));
    expect($media->path)->toMatch('/^media\/[A-Za-z0-9]{40}\.png$/');
    Storage::disk('public')->assertExists($media->path);
});

it('rejects SVG and files over 5 MB', function () {
    $svg = UploadedFile::fake()->createWithContent('a.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

    $this->actingAs($this->volunteer)->postJson('/api/admin/media', ['file' => $svg])->assertUnprocessable();
    $this->actingAs($this->volunteer)->postJson('/api/admin/media', [
        'file' => UploadedFile::fake()->image('big.jpg')->size(6000),
    ])->assertUnprocessable();
});

it('lets only the uploader or an editor delete media', function () {
    $file = $this->actingAs($this->editor)->postJson('/api/admin/media', [
        'file' => UploadedFile::fake()->image('a.png'),
    ])->json('data');

    $this->actingAs($this->volunteer)->deleteJson("/api/admin/media/{$file['id']}")->assertForbidden();
    $this->actingAs($this->editor)->deleteJson("/api/admin/media/{$file['id']}")->assertNoContent();
    expect(Media::count())->toBe(0);
});

it('lists media newest first', function () {
    $this->actingAs($this->volunteer)->postJson('/api/admin/media', ['file' => UploadedFile::fake()->image('a.png')]);
    $this->actingAs($this->volunteer)->postJson('/api/admin/media', ['file' => UploadedFile::fake()->image('b.png')]);

    $this->actingAs($this->volunteer)->getJson('/api/admin/media')
        ->assertOk()->assertJsonCount(2, 'data')->assertJsonPath('data.0.original_name', 'b.png');
});
