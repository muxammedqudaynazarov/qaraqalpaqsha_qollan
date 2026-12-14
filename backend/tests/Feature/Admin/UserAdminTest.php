<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Lesson;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => Role::Admin]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

describe('users', function () {
    it('creates a volunteer with a one-time temporary password', function () {
        $response = $this->actingAs($this->admin)->postJson('/api/admin/users', [
            'name' => 'Aydana', 'email' => 'aydana@qollan.uz', 'role' => 'volunteer',
        ])->assertCreated()
            ->assertJsonPath('data.role', 'volunteer')
            ->assertJsonPath('data.must_change_password', true);

        $password = $response->json('data.temporary_password');
        expect($password)->toBeString()->toHaveLength(16)
            ->and(Hash::check($password, User::where('email', 'aydana@qollan.uz')->value('password')))->toBeTrue();

        $this->actingAs($this->admin)->getJson('/api/admin/users')->assertOk()->assertJsonMissingPath('data.0.temporary_password');
    });

    it('is admin only', function () {
        $this->actingAs($this->editor)->getJson('/api/admin/users')->assertForbidden();
        $this->actingAs($this->editor)->postJson('/api/admin/users', ['name' => 'X', 'email' => 'x@x.uz', 'role' => 'admin'])->assertForbidden();
    });

    it('updates role and status but never lets an admin lock themselves out', function () {
        $this->actingAs($this->admin)->putJson("/api/admin/users/{$this->editor->id}", ['role' => 'volunteer', 'is_active' => false])
            ->assertOk()->assertJsonPath('data.role', 'volunteer')->assertJsonPath('data.is_active', false);

        $this->actingAs($this->admin)->putJson("/api/admin/users/{$this->admin->id}", ['is_active' => false])->assertUnprocessable();
        $this->actingAs($this->admin)->putJson("/api/admin/users/{$this->admin->id}", ['role' => 'editor'])->assertUnprocessable();
    });

    it('resets a password and forces a change', function () {
        $this->actingAs($this->admin)->postJson("/api/admin/users/{$this->editor->id}/reset-password")
            ->assertOk()->assertJsonStructure(['data' => ['temporary_password']]);

        expect($this->editor->fresh()->must_change_password)->toBeTrue();
    });
});

describe('settings', function () {
    it('saves settings that the public API then serves', function () {
        $this->actingAs($this->admin)->putJson('/api/admin/settings', [
            'telegram_url' => 'https://t.me/qollan_uz',
            'site_description' => 'Programmalastırıw qaraqalpaq tilinde.',
            'popular_searches' => [['label' => 'flexbox', 'path' => '/izlew?q=flexbox']],
        ])->assertOk()->assertJsonPath('data.telegram_url', 'https://t.me/qollan_uz');

        $this->getJson('/api/v1/settings')->assertJsonPath('data.telegram_url', 'https://t.me/qollan_uz');
        expect(Setting::get('popular_searches'))->toHaveCount(1);
    });

    it('validates settings and is admin only', function () {
        $this->actingAs($this->admin)->putJson('/api/admin/settings', [
            'telegram_url' => 'not a url', 'popular_searches' => [['label' => 'x', 'path' => 'https://evil.test']],
        ])->assertUnprocessable()->assertJsonValidationErrors(['telegram_url', 'popular_searches.0.path']);

        $this->actingAs($this->editor)->putJson('/api/admin/settings', ['telegram_url' => 'https://t.me/x'])->assertForbidden();
    });
});

it('summarises the review queue on the dashboard', function () {
    Lesson::factory()->count(2)->create(['status' => ContentStatus::InReview]);
    Lesson::factory()->published()->create();
    Lesson::factory()->create(['author_id' => $this->editor->id]);

    $this->actingAs($this->editor)->getJson('/api/admin/dashboard')
        ->assertOk()
        ->assertJsonPath('data.in_review.lessons', 2)
        ->assertJsonPath('data.published.lessons', 1)
        ->assertJsonPath('data.in_review.articles', 0)
        ->assertJsonPath('data.my_drafts', 1);
});

describe('users list', function () {
    it('is paginated and filters by search, role and status', function () {
        User::factory()->create(['name' => 'Spam Bot', 'email' => 'spam@bot.test', 'role' => Role::Volunteer, 'is_active' => false]);
        User::factory()->create(['name' => 'Aqılbek', 'email' => 'aqilbek@qollan.uz', 'role' => Role::Volunteer]);

        $this->actingAs($this->admin)->getJson('/api/admin/users?q=spam%40bot')->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.email', 'spam@bot.test')
            ->assertJsonPath('meta.total', 1);
        $this->actingAs($this->admin)->getJson('/api/admin/users?q=QOLLAN')->assertJsonPath('data.0.email', 'aqilbek@qollan.uz');
        $this->actingAs($this->admin)->getJson('/api/admin/users?role=volunteer&active=0')->assertJsonCount(1, 'data');
        $this->actingAs($this->admin)->getJson('/api/admin/users?role=editor')->assertJsonCount(1, 'data');
        $this->actingAs($this->admin)->getJson('/api/admin/users?per_page=2')->assertJsonCount(2, 'data')->assertJsonPath('meta.total', 4);
    });
});
