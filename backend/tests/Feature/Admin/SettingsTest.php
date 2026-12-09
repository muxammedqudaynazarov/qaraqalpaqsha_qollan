<?php

use App\Models\User;

it('stores search engine verification codes and exposes them publicly', function () {
    $admin = User::factory()->create(['role' => 'admin']);

    $this->actingAs($admin)->putJson('/api/admin/settings', [
        'google_site_verification' => 'AbC-123_xyz', 'yandex_verification' => '0a1b2c3d4e5f',
    ])->assertOk();
    $this->getJson('/api/v1/settings')
        ->assertJsonPath('data.google_site_verification', 'AbC-123_xyz')
        ->assertJsonPath('data.yandex_verification', '0a1b2c3d4e5f');

    $this->actingAs($admin)->putJson('/api/admin/settings', ['google_site_verification' => '"><script>'])
        ->assertUnprocessable()->assertJsonValidationErrors('google_site_verification');
});
