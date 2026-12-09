<?php

use App\Enums\Role;
use App\Models\SocialAccount;
use App\Models\User;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;

beforeEach(function () {
    config([
        'services.google.client_id' => 'gid', 'services.google.client_secret' => 'gsecret',
        'services.github.client_id' => 'ghid', 'services.github.client_secret' => 'ghsecret',
        'qollan.frontend_url' => 'http://localhost:3000',
    ]);
    $this->user = User::factory()->create(['role' => Role::Volunteer, 'email' => 'gulnar@qollan.uz']);
    $this->remote = fn (string $id, string $email) => SocialiteUser::fake(['id' => $id, 'name' => 'Gúlnar', 'email' => $email, 'avatar' => 'https://avatars.githubusercontent.com/u/1']);
});

it('links a GitHub account with a different email to the signed-in user', function () {
    Socialite::fake('github', ($this->remote)('gh-77', 'basqa@mail.com'));

    $this->actingAs($this->user)->get('/auth/github/redirect?link=1');
    $this->get('/auth/github/callback')->assertRedirect('http://localhost:3000/dashboard/profile?linked=github');

    expect(SocialAccount::where(['provider' => 'github', 'provider_user_id' => 'gh-77'])->value('user_id'))->toBe($this->user->id)
        ->and(User::count())->toBe(1);
    $this->assertAuthenticatedAs($this->user);

    $this->actingAs($this->user)->getJson('/api/admin/me')->assertJsonPath('data.providers', ['github']);
});

it('refuses to link an account that already belongs to someone else', function () {
    $other = User::factory()->create();
    $other->socialAccounts()->create(['provider' => 'github', 'provider_user_id' => 'gh-77']);
    Socialite::fake('github', ($this->remote)('gh-77', 'basqa@mail.com'));

    $this->actingAs($this->user)->get('/auth/github/redirect?link=1');
    $this->get('/auth/github/callback')->assertRedirect('http://localhost:3000/dashboard/profile?link_error=taken');

    expect(SocialAccount::where('provider_user_id', 'gh-77')->value('user_id'))->toBe($other->id);
    $this->assertAuthenticatedAs($this->user);
});

it('treats ?link=1 without a signed-in user as a normal sign-in', function () {
    Socialite::fake('github', ($this->remote)('gh-90', 'jana@mail.com'));

    $this->get('/auth/github/redirect?link=1');
    $this->get('/auth/github/callback')->assertRedirect('http://localhost:3000/dashboard');

    expect(User::where('email', 'jana@mail.com')->exists())->toBeTrue();
});

it('unlinks a provider but never the last way to sign in', function () {
    $this->user->socialAccounts()->create(['provider' => 'google', 'provider_user_id' => 'g-1']);

    $this->actingAs($this->user)->deleteJson('/api/admin/me/accounts/google')->assertNoContent();
    expect($this->user->socialAccounts()->count())->toBe(0);

    $oauthOnly = User::factory()->create(['password' => null]);
    $oauthOnly->socialAccounts()->create(['provider' => 'github', 'provider_user_id' => 'gh-5']);
    $this->actingAs($oauthOnly)->deleteJson('/api/admin/me/accounts/github')
        ->assertUnprocessable()->assertJsonValidationErrors('provider');
    $this->actingAs($oauthOnly)->deleteJson('/api/admin/me/accounts/yandex')->assertNotFound();
});

it('lets an OAuth-only user add a password so email sign-in also works', function () {
    $oauthOnly = User::factory()->create(['password' => null, 'email' => 'tek@google.com']);
    $oauthOnly->socialAccounts()->create(['provider' => 'google', 'provider_user_id' => 'g-9']);

    $this->actingAs($oauthOnly)->putJson('/api/admin/me/password', ['password' => 'jana-parol-2026', 'password_confirmation' => 'jana-parol-2026'])->assertSuccessful();
    $this->app['auth']->forgetGuards();

    $this->withHeaders(['Origin' => 'http://localhost'])->postJson('/api/admin/login', ['email' => 'tek@google.com', 'password' => 'jana-parol-2026'])->assertOk();
});
