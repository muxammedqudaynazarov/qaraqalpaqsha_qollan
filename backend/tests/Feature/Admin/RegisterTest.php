<?php

use App\Models\Setting;
use App\Models\User;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->withHeaders(['Origin' => 'http://localhost']);
    config([
        'services.turnstile.secret_key' => null,
        'services.turnstile.site_key' => null,
        'services.google.client_id' => null,
        'services.google.client_secret' => null,
        'services.yandex.client_id' => null,
        'services.yandex.client_secret' => null,
        'services.github.client_id' => null,
        'services.github.client_secret' => null,
    ]);
});

function registration(array $overrides = []): array
{
    return array_merge([
        'name' => 'Aygúl Turdıbaeva',
        'email' => 'aygul@example.com',
        'password' => 'jaqsı-parol-2026',
        'password_confirmation' => 'jaqsı-parol-2026',
    ], $overrides);
}

it('registers an active volunteer and logs them in', function () {
    $this->postJson('/api/admin/register', registration())
        ->assertCreated()
        ->assertJsonPath('data.role', 'volunteer')
        ->assertJsonPath('data.is_active', true)
        ->assertJsonPath('data.must_change_password', false)
        ->assertJsonPath('data.has_password', true)
        ->assertJsonPath('data.author.slug', 'aygul-turdibaeva');

    $this->getJson('/api/admin/me')->assertOk()->assertJsonPath('data.email', 'aygul@example.com');
});

it('rejects a failed Turnstile check when a secret is configured', function () {
    config(['services.turnstile.secret_key' => 'sekret']);
    Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => false])]);

    $this->postJson('/api/admin/register', registration(['turnstile_token' => 'jaman']))
        ->assertUnprocessable()->assertJsonValidationErrors('turnstile_token');

    expect(User::where('email', 'aygul@example.com')->exists())->toBeFalse();
});

it('accepts a passed Turnstile check and sends the secret and token', function () {
    config(['services.turnstile.secret_key' => 'sekret']);
    Http::fake(['challenges.cloudflare.com/*' => Http::response(['success' => true])]);

    $this->postJson('/api/admin/register', registration(['turnstile_token' => 'jaqsı']))->assertCreated();

    Http::assertSent(fn (Request $r) => str_contains($r->url(), '/turnstile/v0/siteverify')
        && $r['secret'] === 'sekret' && $r['response'] === 'jaqsı');
});

it('refuses registration when an admin has closed it', function () {
    Setting::put('registration_open', false);

    $this->postJson('/api/admin/register', registration())->assertForbidden();
});

it('limits registrations to five per hour from one IP', function () {
    foreach (range(1, 5) as $i) {
        $this->postJson('/api/admin/register', registration(['email' => "u{$i}@example.com"]))->assertCreated();
        $this->postJson('/api/admin/logout');
        $this->app['auth']->forgetGuards();
    }

    $this->postJson('/api/admin/register', registration(['email' => 'u6@example.com']))->assertTooManyRequests();
});

it('validates password length and unique email', function () {
    User::factory()->create(['email' => 'band@example.com']);

    $this->postJson('/api/admin/register', registration(['password' => 'qısqa', 'password_confirmation' => 'qısqa']))
        ->assertUnprocessable()->assertJsonValidationErrors('password');
    $this->postJson('/api/admin/register', registration(['email' => 'band@example.com']))
        ->assertUnprocessable()->assertJsonValidationErrors('email');
});

it('refuses registration without a frontend session', function () {
    $this->withHeaders(['Origin' => 'https://evil.test'])
        ->postJson('/api/admin/register', registration())->assertForbidden();
});

it('lists GitHub among the providers once its keys are set', function () {
    config(['services.github.client_id' => 'gh', 'services.github.client_secret' => 'ghs']);

    $this->getJson('/api/admin/auth/config')->assertJsonPath('data.providers', ['github']);
});

it('hides the Turnstile site key while no secret is configured', function () {
    config(['services.turnstile.site_key' => 'site-key']);

    $this->getJson('/api/admin/auth/config')->assertJsonPath('data.turnstile_site_key', null);
});

it('reports which login options are enabled', function () {
    config([
        'services.google.client_id' => 'gid', 'services.google.client_secret' => 'gsecret',
        'services.turnstile.site_key' => 'site-key', 'services.turnstile.secret_key' => 'sekret',
    ]);

    $this->getJson('/api/admin/auth/config')->assertOk()
        ->assertExactJson(['data' => [
            'registration_open' => true,
            'providers' => ['google'],
            'turnstile_site_key' => 'site-key',
        ]]);
});

it('lets an admin close and reopen registration in settings', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->putJson('/api/admin/settings', ['registration_open' => false])
        ->assertOk()->assertJsonPath('data.registration_open', false);
    $this->getJson('/api/admin/auth/config')->assertJsonPath('data.registration_open', false);
});

it('lets a passwordless (OAuth) user set a password without the current one', function () {
    $user = User::factory()->create(['password' => null]);

    $this->actingAs($user)->getJson('/api/admin/me')->assertJsonPath('data.has_password', false);
    $this->actingAs($user)->putJson('/api/admin/me/password', [
        'password' => 'jańa-parol-2026', 'password_confirmation' => 'jańa-parol-2026',
    ])->assertNoContent();

    expect($user->fresh()->password)->not->toBeNull();
});

it('still requires the current password when one is set', function () {
    $user = User::factory()->create(['password' => 'eski-parol-2026']);

    $this->actingAs($user)->putJson('/api/admin/me/password', [
        'password' => 'jańa-parol-2026', 'password_confirmation' => 'jańa-parol-2026',
    ])->assertUnprocessable()->assertJsonValidationErrors('current_password');
});
