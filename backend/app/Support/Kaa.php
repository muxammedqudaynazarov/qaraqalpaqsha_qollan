<?php

namespace App\Support;

use Illuminate\Support\Str;

/**
 * Qoraqalpoq (lotin) matni uchun yordamchilar: qidiruv uchun normallashtirish va ASCII slug.
 */
final class Kaa
{
    private const LETTERS = [
        'á' => 'a', 'à' => 'a', 'ǵ' => 'g', 'ı' => 'i', 'í' => 'i',
        'ń' => 'n', 'ó' => 'o', 'ú' => 'u',
    ];

    private const APOSTROPHES = ["'", '’', '‘', 'ʻ', 'ʼ', '`'];

    public static function normalize(string $text): string
    {
        $text = mb_strtolower($text, 'UTF-8');
        $text = strtr($text, self::LETTERS);
        $text = str_replace(self::APOSTROPHES, '', $text);

        return trim(preg_replace('/\s+/u', ' ', $text));
    }

    public static function slug(string $text): string
    {
        $text = str_ireplace(['C++', 'C#'], ['cpp', 'csharp'], $text);

        return Str::slug(self::normalize($text));
    }
}
