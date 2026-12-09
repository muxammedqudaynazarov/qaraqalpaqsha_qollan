<?php

use App\Models\Setting;
use App\Models\SocialAccount;
use App\Models\User;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;

beforeEach(function () {
    config([
        'services.google.client_id' => 'gid', 'services.google.client_secret' => 'gsecret',
        'services.yandex.client_id' => 'yid', 'services.yandex.client_secret' => 'ysecret',
        'services.github.client_id' => 'ghid', 'services.github.client_secret' => 'ghsecret',
        'qollan.frontend_url' => 'http://localhost:3000',
    ]);
});

function googleUser(array $attrs = []): SocialiteUser
{
    return SocialiteUser::fake(array_merge([
        'id' => 'g-1001',
        'name' => 'Berdaq Shayır',
        'email' => 'berdaq@gmail.com',
        'email_verified' => true,
        'avatar' => 'https://lh3.googleusercontent.com/a/berdaq',
    ], $attrs));
}

it('redirects to the provider', function () {
    Socialite::fake('google');

    $this->get('/auth/google/redirect')->assertRedirect('https://socialite.fake/google/authorize');
});

it('creates an active volunteer for a new Google user and logs them in', function () {
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard');

    $user = User::where('email', 'berdaq@gmail.com')->firstOrFail();
    expect($user->role->value)->toBe('volunteer')
        ->and($user->is_active)->toBeTrue()
        ->and($user->password)->toBeNull()
        ->and($user->author->avatar_url)->toBe('https://lh3.googleusercontent.com/a/berdaq')
        ->and(SocialAccount::where(['provider' => 'google', 'provider_user_id' => 'g-1001'])->value('user_id'))->toBe($user->id);
    $this->assertAuthenticatedAs($user);
});

it('reuses the linked account on the next login', function () {
    Socialite::fake('google', googleUser());
    $this->get('/auth/google/callback');
    $this->app['auth']->forgetGuards();

    Socialite::fake('google', googleUser(['email' => 'boshqa@gmail.com']));
    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard');

    expect(User::count())->toBe(1);
});

it('links a verified email to an existing account', function () {
    $existing = User::factory()->create(['email' => 'berdaq@gmail.com', 'role' => 'editor']);
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard');

    expect(User::count())->toBe(1)
        ->and($existing->socialAccounts()->pluck('provider')->all())->toBe(['google']);
    $this->assertAuthenticatedAs($existing);
});

it('does not link an unverified Google email to an existing account', function () {
    User::factory()->create(['email' => 'berdaq@gmail.com']);
    Socialite::fake('google', googleUser(['email_verified' => false]));

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=email_taken');

    expect(SocialAccount::count())->toBe(0)->and(User::count())->toBe(1);
    $this->assertGuest();
});

it('refuses a banned user', function () {
    $banned = User::factory()->create(['email' => 'berdaq@gmail.com', 'is_active' => false]);
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=banned');
    $this->assertGuest();
});

it('does not create accounts while registration is closed', function () {
    Setting::put('registration_open', false);
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=registration_closed');
    expect(User::count())->toBe(0);
});

it('still lets existing users in while registration is closed', function () {
    Setting::put('registration_open', false);
    $user = User::factory()->create(['email' => 'berdaq@gmail.com']);
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard');
    $this->assertAuthenticatedAs($user);
});

it('needs an email for a new account', function () {
    Socialite::fake('google', googleUser(['email' => null]));

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=email_missing');
    expect(User::count())->toBe(0);
});

it('sends the user back with an error when the provider fails', function () {
    Socialite::fake('google', fn () => throw new RuntimeException('state'));

    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/login?error=oauth');
});

it('logs in with Yandex', function () {
    Socialite::fake('yandex', SocialiteUser::fake([
        'id' => 'y-77', 'name' => 'Gúlnara', 'email' => 'gulnara@yandex.ru', 'avatar' => 'https://avatars.yandex.net/get-yapic/1/islands-200',
    ]));

    $this->get('/auth/yandex/callback')->assertRedirect('http://localhost:3000/dashboard');
    expect(User::where('email', 'gulnara@yandex.ru')->exists())->toBeTrue();
});

it('returns 404 for a provider without keys or an unknown provider', function () {
    config(['services.yandex.client_id' => null]);

    $this->get('/auth/yandex/redirect')->assertNotFound();
    $this->get('/auth/facebook/redirect')->assertNotFound();
});

it('keeps an uploaded avatar when the user logs in again', function () {
    $user = User::factory()->create(['email' => 'berdaq@gmail.com']);
    $user->author->update(['avatar_url' => 'https://example.com/own.png']);
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/callback');

    expect($user->author->fresh()->avatar_url)->toBe('https://example.com/own.png');
});

it('logs in with GitHub, using the login when there is no display name', function () {
    Socialite::fake('github', SocialiteUser::fake([
        'id' => 4242, 'nickname' => 'qaraqalpaq-dev', 'name' => null, 'email' => 'dev@example.com',
        'avatar' => 'https://avatars.githubusercontent.com/u/4242',
    ]));

    $this->get('/auth/github/callback')->assertRedirect('http://localhost:3000/dashboard');

    $user = User::where('email', 'dev@example.com')->firstOrFail();
    expect($user->name)->toBe('qaraqalpaq-dev')
        ->and($user->author->avatar_url)->toBe('https://avatars.githubusercontent.com/u/4242');
});

it('links GitHub to an existing account by its verified primary email', function () {
    $existing = User::factory()->create(['email' => 'dev@example.com']);
    Socialite::fake('github', SocialiteUser::fake(['id' => 7, 'nickname' => 'dev', 'email' => 'dev@example.com']));

    $this->get('/auth/github/callback')->assertRedirect('http://localhost:3000/dashboard');
    $this->assertAuthenticatedAs($existing);
});

it('returns to the admin page the user started from, and ignores other places', function () {
    Socialite::fake('google', googleUser());

    $this->get('/auth/google/redirect?next='.urlencode('/dashboard/suggest/articles/12'));
    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard/suggest/articles/12');

    $this->app['auth']->forgetGuards();
    $this->get('/auth/google/redirect?next='.urlencode('//evil.example/dashboard'));
    $this->get('/auth/google/callback')->assertRedirect('http://localhost:3000/dashboard');
});
