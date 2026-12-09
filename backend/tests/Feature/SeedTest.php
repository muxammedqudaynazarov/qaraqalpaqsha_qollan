<?php

use App\Enums\Role;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Setting;
use App\Models\SqlDataset;
use App\Models\User;

it('seeds the catalogue and sample content that the API serves', function () {
    $this->seed();

    $this->getJson('/api/v1/home')->assertOk()->assertJsonCount(8, 'data.languages');
    $this->getJson('/api/v1/courses/cpp-sabaqligi/lessons/ozgeriwshiler-ham-magliwmat-turleri')
        ->assertOk()
        ->assertJsonPath('data.course.title', 'C++ sabaqlıǵı');
    $this->getJson('/api/v1/languages/html/reference/a')->assertOk()->assertJsonPath('data.title', '<a>');
    $this->getJson('/api/v1/languages/html/reference/a')->assertJsonCount(6, 'data.attributes')->assertJsonPath('data.attributes.0.slug', 'download');
    $this->getJson('/api/v1/languages/html/reference/a/target')->assertOk()->assertJsonPath('data.parent.slug', 'a');
    expect(SqlDataset::where('slug', 'student')->value('setup_sql'))->toContain('CREATE TABLE student');
    expect(Setting::get('popular_searches'))->not->toBeEmpty()
        ->and(collect(Setting::get('popular_searches'))->pluck('path')->every(fn ($p) => str_starts_with($p, '/reference/') || str_starts_with($p, '/search?')))->toBeTrue();
    $this->getJson('/api/v1/pages/about')->assertNotFound(); // qoralama, lekin slug inglizcha
    expect(Page::pluck('slug')->sort()->values()->all())->toBe(['about', 'help', 'privacy', 'terms']);
});

it('can run twice without duplicating rows', function () {
    $this->seed();
    $this->seed();

    expect(Language::count())->toBe(8)
        ->and(Lesson::count())->toBe(10);
});

it('creates the admin only when credentials are configured', function () {
    config(['qollan.admin.email' => null]);
    $this->seed();
    expect(User::count())->toBe(0);

    config(['qollan.admin.email' => 'admin@qollan.uz', 'qollan.admin.password' => 'uzın-hám-qıyın-parol']);
    $this->seed();
    expect(User::where('email', 'admin@qollan.uz')->value('role'))->toBe(Role::Admin);
});
