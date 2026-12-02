<?php

use App\Enums\Role;
use App\Models\User;

beforeEach(function () {
    $this->withHeaders(['Origin' => 'http://localhost']);
});

function staff(Role $role = Role::Editor, array $attrs = []): User
{
    return User::factory()->create(array_merge(['role' => $role, 'password' => 'durıs-parol-123'], $attrs));
}

it('logs a staff member in with a session and serves /me', function () {
    $user = staff();

    $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'durıs-parol-123'])
        ->assertOk()
        ->assertJsonPath('data.email', $user->email)
        ->assertJsonPath('data.role', 'editor');

    $this->getJson('/api/admin/me')->assertOk()
        ->assertJsonStructure(['data' => ['id', 'name', 'email', 'role', 'must_change_password']]);
});

it('rejects a wrong password with 422', function () {
    $user = staff();

    $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'qáte'])->assertUnprocessable();
    $this->getJson('/api/admin/me')->assertUnauthorized();
});

it('refuses inactive accounts', function () {
    $user = staff(attrs: ['is_active' => false]);

    $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'durıs-parol-123'])->assertForbidden();
    $this->actingAs($user)->getJson('/api/admin/me')->assertForbidden();
});

it('throttles login attempts after five tries', function () {
    $user = staff();

    foreach (range(1, 5) as $_) {
        $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'qáte'])->assertUnprocessable();
    }

    $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'durıs-parol-123'])->assertTooManyRequests();
});

it('returns 401 for guests', function () {
    $this->getJson('/api/admin/me')->assertUnauthorized();
});

it('logs out', function () {
    $user = staff();
    $this->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'durıs-parol-123'])->assertOk();

    $this->postJson('/api/admin/logout')->assertNoContent();
    $this->app['auth']->forgetGuards(); // test ilovasi so'rovlar orasida guard'ni keshlaydi
    $this->getJson('/api/admin/me')->assertUnauthorized();
});

it('blocks other routes until a temporary password is changed', function () {
    $user = staff(attrs: ['must_change_password' => true]);

    $this->actingAs($user)->getJson('/api/admin/dashboard')
        ->assertForbidden()
        ->assertJsonPath('code', 'password_change_required');
    $this->actingAs($user)->getJson('/api/admin/me')->assertOk()->assertJsonPath('data.must_change_password', true);

    $this->actingAs($user)->putJson('/api/admin/me/password', [
        'current_password' => 'durıs-parol-123',
        'password' => 'jańa-uzın-parol',
        'password_confirmation' => 'jańa-uzın-parol',
    ])->assertNoContent();

    expect($user->fresh()->must_change_password)->toBeFalse();
    $this->actingAs($user->fresh())->getJson('/api/admin/dashboard')->assertOk();
});

it('requires a password of at least 10 characters and the current password', function () {
    $user = staff();

    $this->actingAs($user)->putJson('/api/admin/me/password', [
        'current_password' => 'durıs-parol-123', 'password' => 'qısqa', 'password_confirmation' => 'qısqa',
    ])->assertUnprocessable()->assertJsonValidationErrors('password');

    $this->actingAs($user)->putJson('/api/admin/me/password', [
        'current_password' => 'qáte', 'password' => 'jańa-uzın-parol', 'password_confirmation' => 'jańa-uzın-parol',
    ])->assertUnprocessable()->assertJsonValidationErrors('current_password');
});

it('allows credentialed CORS only from the frontend origin', function () {
    config(['qollan.frontend_url' => 'https://qollan.uz']);

    $this->withHeaders(['Origin' => 'https://qollan.uz', 'Access-Control-Request-Method' => 'GET'])
        ->options('/api/admin/me')
        ->assertHeader('Access-Control-Allow-Origin', 'https://qollan.uz')
        ->assertHeader('Access-Control-Allow-Credentials', 'true');

    $response = $this->withHeaders(['Origin' => 'https://evil.test', 'Access-Control-Request-Method' => 'GET'])
        ->options('/api/admin/me');
    expect($response->headers->get('Access-Control-Allow-Origin'))->toBeNull();
});

it('refuses logins that do not come from the frontend, before checking the password', function () {
    $user = staff();

    $this->withHeaders(['Origin' => 'https://evil.test'])
        ->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'durıs-parol-123'])
        ->assertForbidden();
    $this->withHeaders(['Origin' => 'https://evil.test'])
        ->postJson('/api/admin/login', ['email' => $user->email, 'password' => 'qáte'])
        ->assertForbidden();
});

it('logs in regardless of email letter case', function () {
    $user = staff(attrs: ['email' => 'aygul@example.com']);

    $this->postJson('/api/admin/login', ['email' => 'Aygul@Example.COM', 'password' => 'durıs-parol-123'])
        ->assertOk()->assertJsonPath('data.id', $user->id);
});

it('stores admin-created emails in lower case and rejects a case-only duplicate', function () {
    $admin = staff(Role::Admin);
    $this->actingAs($admin)->postJson('/api/admin/users', ['name' => 'Aqılbek', 'email' => 'Aqilbek@Qollan.uz', 'role' => 'volunteer'])
        ->assertCreated()->assertJsonPath('data.email', 'aqilbek@qollan.uz');
    $this->actingAs($admin)->postJson('/api/admin/users', ['name' => 'X', 'email' => 'AQILBEK@qollan.uz', 'role' => 'volunteer'])
        ->assertUnprocessable()->assertJsonValidationErrors('email');
});
