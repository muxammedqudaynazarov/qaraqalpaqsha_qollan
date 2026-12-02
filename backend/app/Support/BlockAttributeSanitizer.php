<?php

namespace App\Support;

use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;
use Symfony\Component\HtmlSanitizer\Visitor\AttributeSanitizer\AttributeSanitizerInterface;

/** Maxsus atributlar qiymatlarini qat'iy tekshiradi; mos kelmasa atribut olib tashlanadi. */
final class BlockAttributeSanitizer implements AttributeSanitizerInterface
{
    public const BLOCK_TYPES = ['output', 'tip', 'note', 'task'];

    public const ALIGNMENTS = ['left', 'center', 'right', 'justify'];

    public function getSupportedElements(): ?array
    {
        return ['code', 'div', 'p', 'h2', 'h3', 'h4'];
    }

    public function getSupportedAttributes(): ?array
    {
        return ['class', 'data-type', 'data-runnable', 'data-network', 'data-dataset', 'data-align', 'id'];
    }

    public function sanitizeAttribute(string $element, string $attribute, string $value, HtmlSanitizerConfig $config): ?string
    {
        $ok = match ($attribute) {
            'class' => preg_match('/^language-[a-z0-9+#-]{1,30}$/', $value) === 1,
            'data-type' => in_array($value, self::BLOCK_TYPES, true),
            'data-runnable', 'data-network' => $value === 'true',
            'data-dataset' => preg_match('/^[a-z0-9-]{1,60}$/', $value) === 1,
            'data-align' => in_array($value, self::ALIGNMENTS, true),
            'id' => preg_match('/^[a-z][a-z0-9-]{0,60}$/', $value) === 1,
            default => false,
        };

        return $ok ? $value : null;
    }
}
