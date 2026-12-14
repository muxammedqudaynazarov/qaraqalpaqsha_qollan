<?php

namespace App\Support;

/** Qidiruv kalit so'zlari: bo'shliqlar tozalanadi, bo'shlari tashlanadi, takrorlar (katta-kichik harfsiz) bittaga tushadi. */
final class Keywords
{
    public const MAX_ITEMS = 20;

    public const MAX_LENGTH = 60;

    /** @return list<string> */
    public static function normalize(mixed $value): array
    {
        $seen = [];
        $out = [];
        foreach (is_array($value) ? $value : [] as $item) {
            $word = trim((string) preg_replace('/\s+/u', ' ', (string) $item));
            $key = mb_strtolower($word);
            if ($word === '' || isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;
            $out[] = $word;
        }

        return $out;
    }

    /** Validatsiya qoidalari (maydon nomi bilan). */
    public static function rules(string $field = 'keywords', int $max = self::MAX_ITEMS): array
    {
        return [
            $field => ['sometimes', 'nullable', 'array', "max:{$max}"],
            "{$field}.*" => ['nullable', 'string', 'max:'.self::MAX_LENGTH],
        ];
    }
}
