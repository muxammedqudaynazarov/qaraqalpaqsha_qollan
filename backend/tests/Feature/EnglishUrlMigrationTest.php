<?php

use App\Models\Page;
use App\Models\Setting;

it('moves existing settings paths and page slugs to the English URLs', function () {
    Setting::put('popular_searches', [
        ['label' => '<a>', 'path' => '/aniqlamaliqlar/html/a'],
        ['label' => 'flexbox', 'path' => '/izlew?q=flexbox'],
    ]);
    Page::factory()->create(['slug' => 'haqqinda']);
    Page::factory()->create(['slug' => 'materiallardi-paydalaniw']);

    $migration = require database_path('migrations/2026_12_01_000300_use_english_urls.php');
    $migration->up();

    expect(Setting::get('popular_searches'))->toEqual([
        ['label' => '<a>', 'path' => '/reference/html/a'],
        ['label' => 'flexbox', 'path' => '/search?q=flexbox'],
    ]);
    expect(Page::pluck('slug')->sort()->values()->all())->toBe(['about', 'privacy', 'terms']);
});
