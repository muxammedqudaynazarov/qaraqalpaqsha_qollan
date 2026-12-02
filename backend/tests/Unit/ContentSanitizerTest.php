<?php

use App\Support\ContentSanitizer;

describe('keeps the content blocks the site renders', function () {
    it('keeps runnable code blocks with their language class', function () {
        $html = ContentSanitizer::clean('<pre><code class="language-cpp" data-runnable="true">int x;</code></pre>');

        expect($html)->toContain('class="language-cpp"')->toContain('data-runnable="true"');
    });

    it('keeps SQL dataset and network markers', function () {
        $html = ContentSanitizer::clean('<pre><code class="language-sql" data-dataset="student">SELECT 1;</code></pre><pre><code class="language-javascript" data-network="true">fetch()</code></pre>');

        expect($html)->toContain('data-dataset="student"')->toContain('data-network="true"');
    });

    it('keeps known block types, details and tables', function () {
        $html = ContentSanitizer::clean('<div data-type="tip"><p>a</p></div><details><summary>S</summary><p>b</p></details><table><tbody><tr><td>1</td></tr></tbody></table>');

        expect($html)->toContain('data-type="tip"')->toContain('<details>')->toContain('<summary>S</summary>')->toContain('<td>1</td>');
    });

    it('keeps safe links and adds rel', function () {
        $html = ContentSanitizer::clean('<a href="https://example.com" target="_blank">x</a>');

        expect($html)->toContain('href="https://example.com"')->toContain('rel="noopener noreferrer"');
    });

    it('keeps images from our own storage', function () {
        expect(ContentSanitizer::clean('<img src="/storage/media/a.png" alt="a">'))->toContain('src="/storage/media/a.png"');
    });

    it('returns an empty string for null', function () {
        expect(ContentSanitizer::clean(null))->toBe('');
    });
});

describe('removes dangerous markup', function () {
    it('removes script, iframe, event handlers and inline styles', function () {
        $html = ContentSanitizer::clean('<p onclick="x()" style="color:red">t</p><script>alert(1)</script><iframe src="https://evil.test"></iframe><img src="/storage/media/a.png" onerror="alert(1)">');

        expect($html)->not->toContain('<script')->not->toContain('alert(1)')->not->toContain('iframe')
            ->not->toContain('onclick')->not->toContain('onerror')->not->toContain('style=');
    });

    it('removes javascript: links', function () {
        expect(ContentSanitizer::clean('<a href="javascript:alert(1)">x</a>'))->not->toContain('javascript:');
    });

    it('removes images from other hosts', function () {
        expect(ContentSanitizer::clean('<img src="https://evil.test/x.png">'))->not->toContain('evil.test');
    });

    it('drops classes other than language-* and unknown data-type values', function () {
        $html = ContentSanitizer::clean('<code class="evil">a</code><div data-type="evil"><p>b</p></div><code data-runnable="1; x">c</code>');

        expect($html)->not->toContain('evil')->not->toContain('data-runnable');
    });
});

it('keeps text alignment on paragraphs and headings, only with known values', function () {
    expect(ContentSanitizer::clean('<p data-align="center">Orta</p>'))->toBe('<p data-align="center">Orta</p>')
        ->and(ContentSanitizer::clean('<h2 id="bas" data-align="right">Bas</h2>'))->toBe('<h2 id="bas" data-align="right">Bas</h2>')
        ->and(ContentSanitizer::clean('<p data-align="justify">J</p>'))->toBe('<p data-align="justify">J</p>')
        ->and(ContentSanitizer::clean('<p data-align="evil">x</p>'))->toBe('<p>x</p>')
        ->and(ContentSanitizer::clean('<p style="text-align:center">x</p>'))->toBe('<p>x</p>');
});
