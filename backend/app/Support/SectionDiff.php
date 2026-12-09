<?php

namespace App\Support;

/**
 * Matnning qaysi bo'limlari (h2 sarlavha bo'yicha) o'zgarganini aniqlaydi.
 * Birinchi sarlavhagacha bo'lgan qism — "Kirispe" (intro). Bo'shliq farqlari hisobga olinmaydi.
 */
final class SectionDiff
{
    /** @return list<array{key: string, title: string}> keyingi matnda bor, o'zgargan yoki yangi bo'limlar */
    public static function changed(?string $before, ?string $after): array
    {
        $old = self::sections($before ?? '');
        $changed = [];
        foreach (self::sections($after ?? '') as $key => $section) {
            if (! isset($old[$key]) || $old[$key]['body'] !== $section['body']) {
                $changed[] = ['key' => $key, 'title' => $section['title']];
            }
        }

        return $changed;
    }

    /** @return array<string, array{title: string, body: string}> */
    private static function sections(string $html): array
    {
        $parts = preg_split('/(<h2\b[^>]*>.*?<\/h2>)/is', $html, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [''];
        $sections = [];
        $intro = self::normalize($parts[0]);
        if ($intro !== '') {
            $sections['intro'] = ['title' => 'Kirispe', 'body' => $intro];
        }
        for ($i = 1; $i < count($parts); $i += 2) {
            $heading = $parts[$i];
            $title = trim(html_entity_decode(strip_tags($heading), ENT_QUOTES | ENT_HTML5));
            $key = preg_match('/\bid="([a-z][a-z0-9-]*)"/', $heading, $m) ? "section:{$m[1]}" : 'heading:'.mb_strtolower($title);
            $sections[$key] = ['title' => $title, 'body' => self::normalize($heading.($parts[$i + 1] ?? ''))];
        }

        return $sections;
    }

    private static function normalize(string $html): string
    {
        return trim((string) preg_replace('/\s+/u', ' ', $html));
    }
}
