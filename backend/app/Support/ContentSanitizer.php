<?php

namespace App\Support;

use Symfony\Component\HtmlSanitizer\HtmlSanitizer;
use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;

/**
 * Muharrir (TipTap) yuborgan HTML ni allowlist bo'yicha tozalaydi (spec 5.1, anti-maqsad: XSS).
 * Saqlanadi: matn, ro'yxat, jadval, kod bloklari (`language-*`, `data-runnable`, `data-dataset`,
 * `data-network`), `div[data-type=output|tip|note|task]`, `details/summary`, o'z serverimizdagi rasmlar,
 * matn tekislash `p|h2-h4[data-align=left|center|right|justify]`.
 */
final class ContentSanitizer
{
    private static ?HtmlSanitizer $sanitizer = null;

    public static function clean(?string $html): string
    {
        if ($html === null || trim($html) === '') {
            return '';
        }

        return trim((self::$sanitizer ??= new HtmlSanitizer(self::config()))->sanitize($html));
    }

    private static function config(): HtmlSanitizerConfig
    {
        $config = (new HtmlSanitizerConfig)
            ->withMaxInputLength(500_000)
            ->allowLinkSchemes(['https', 'http', 'mailto'])
            ->allowRelativeLinks()
            ->allowMediaSchemes(['https', 'http'])
            ->allowMediaHosts(array_filter([parse_url((string) config('app.url'), PHP_URL_HOST)]))
            ->allowRelativeMedias()
            ->forceAttribute('a', 'rel', 'noopener noreferrer')
            ->withAttributeSanitizer(new BlockAttributeSanitizer);

        foreach (['br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's', 'sub', 'sup', 'mark', 'kbd',
            'blockquote', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'caption',
            'details', 'summary'] as $element) {
            $config = $config->allowElement($element);
        }

        return $config
            ->allowElement('p', ['data-align'])
            ->allowElement('h2', ['id', 'data-align'])
            ->allowElement('h3', ['id', 'data-align'])
            ->allowElement('h4', ['id', 'data-align'])
            ->allowElement('a', ['href', 'title', 'target'])
            ->allowElement('img', ['src', 'alt', 'title', 'width', 'height'])
            ->allowElement('th', ['colspan', 'rowspan', 'scope'])
            ->allowElement('td', ['colspan', 'rowspan'])
            ->allowElement('pre')
            ->allowElement('code', ['class', 'data-runnable', 'data-dataset', 'data-network'])
            ->allowElement('div', ['data-type']);
    }
}
