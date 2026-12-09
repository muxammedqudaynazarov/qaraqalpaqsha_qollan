<?php

use App\Models\Page;

it('publishes a privacy policy page that OAuth providers can link to', function () {
    $this->getJson('/api/v1/pages/privacy')->assertOk()
        ->assertJsonPath('data.title', 'Qupıyalıq siyasatı')
        ->assertJsonPath('data.body_html', fn (string $html) => str_contains($html, 'Google') && str_contains($html, 'óshiriw'));
});

it('does not overwrite a privacy page the admin already edited', function () {
    Page::where('slug', 'privacy')->update(['body_html' => '<p>Admin teksti</p>']);

    (include database_path('migrations/2026_12_09_000300_create_privacy_page.php'))->up();

    expect(Page::where('slug', 'privacy')->sole()->body_html)->toBe('<p>Admin teksti</p>');
});
