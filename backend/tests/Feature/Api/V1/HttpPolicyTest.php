<?php

use App\Models\Language;
use Illuminate\Http\Middleware\TrustProxies;

it('limits public API requests per IP', function () {
    config(['qollan.public_api_per_minute' => 3]);

    foreach (range(1, 3) as $_) {
        $this->getJson('/api/v1/languages')->assertOk();
    }

    $this->getJson('/api/v1/languages')->assertTooManyRequests();
});

it('marks public responses as cacheable for 60 seconds', function () {
    $cache = $this->getJson('/api/v1/languages')->assertOk()->headers->get('Cache-Control');

    expect($cache)->toContain('public')->toContain('max-age=60');
});

it('answers 304 when the ETag still matches', function () {
    Language::factory()->create();
    $etag = $this->getJson('/api/v1/languages')->assertOk()->headers->get('ETag');

    expect($etag)->not->toBeEmpty();
    $this->getJson('/api/v1/languages', ['If-None-Match' => $etag])->assertStatus(304);
});

it('does not mark error responses as cacheable', function () {
    $cache = (string) $this->getJson('/api/v1/languages/missing')->assertNotFound()->headers->get('Cache-Control');

    expect($cache)->not->toContain('max-age=60');
});

it('allows cross-origin GET requests', function () {
    $this->getJson('/api/v1/languages', ['Origin' => 'https://example.com'])
        ->assertOk()
        ->assertHeader('Access-Control-Allow-Origin', '*');
});

it('publishes the OpenAPI document', function () {
    $this->getJson('/docs/api.json')
        ->assertOk()
        ->assertJsonStructure(['openapi', 'paths']);
});

it('rate-limits each client separately when TRUSTED_PROXIES is set', function () {
    putenv('TRUSTED_PROXIES=*');
    $_ENV['TRUSTED_PROXIES'] = $_SERVER['TRUSTED_PROXIES'] = '*';
    $this->refreshApplication();
    config(['qollan.public_api_per_minute' => 1]);

    $this->getJson('/api/v1/health', ['X-Forwarded-For' => '203.0.113.1'])->assertOk();
    $this->getJson('/api/v1/health', ['X-Forwarded-For' => '203.0.113.2'])->assertOk();
    $this->getJson('/api/v1/health', ['X-Forwarded-For' => '203.0.113.1'])->assertTooManyRequests();
})->after(function () {
    putenv('TRUSTED_PROXIES');
    unset($_ENV['TRUSTED_PROXIES'], $_SERVER['TRUSTED_PROXIES']);
    TrustProxies::flushState();
});

it('does not rate-limit the site\'s own server (RATE_LIMIT_EXEMPT_IPS)', function () {
    config(['qollan.public_api_per_minute' => 1, 'qollan.rate_limit_exempt_ips' => ['127.0.0.1']]);

    foreach (range(1, 3) as $_) {
        $this->getJson('/api/v1/health')->assertOk();
    }
    $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->getJson('/api/v1/health')->assertOk();
    $this->withServerVariables(['REMOTE_ADDR' => '203.0.113.9'])->getJson('/api/v1/health')->assertTooManyRequests();
});
