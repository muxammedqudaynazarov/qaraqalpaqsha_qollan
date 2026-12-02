<?php

use App\Models\Language;
use App\Models\Setting;

it('updates the seeded texts to the new naming but keeps edited ones', function () {
    Setting::put('site_description', 'Qaraqalpaq tilindegi programmalastırıw sabaqlıqları hám anıqlamalıqları.');
    $html = Language::factory()->create(['slug' => 'html', 'short_description' => 'Veb-betlerdiń strukturası hám mazmunı']);
    $css = Language::factory()->create(['slug' => 'css', 'short_description' => 'Admin ózi jazǵan Veb mátin']);

    $migration = require database_path('migrations/2026_12_02_000200_rename_site_texts.php');
    $migration->up();

    expect(Setting::get('site_description'))->toBe('Qaraqalpaq tilindegi programmalastırıw sabaqlıqları hám qollanbaları.')
        ->and($html->fresh()->short_description)->toBe('Web-betlerdiń strukturası hám mazmunı')
        ->and($css->fresh()->short_description)->toBe('Admin ózi jazǵan Veb mátin');
});

it('names the API docs QollanUZ', function () {
    $this->get('/docs/api.json')->assertOk()->assertJsonPath('info.title', 'QollanUZ API');
});
