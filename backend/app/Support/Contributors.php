<?php

namespace App\Support;

use App\Models\Author;
use App\Models\Contribution;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

/**
 * Ochiq sahifa uchun "Ózgeris kirgizgenler" ro'yxati: har bir odam bitta raqam oladi (birinchi hissasi tartibida),
 * uning barcha o'zgartirgan qismlari birlashtiriladi.
 */
final class Contributors
{
    /** Taklif maydoni => sahifadagi nomi. */
    public const FIELD_TITLES = [
        'title' => 'Atı', 'excerpt' => 'Qısqasha mazmunı', 'summary' => 'Qısqasha', 'syntax' => 'Sintaksis', 'solution_html' => 'Sheshimi',
    ];

    /** Qabul qilinayotgan taklifdan o'zgargan qismlar (matn bo'limlari sarlavha bo'yicha). */
    public static function parts(Model $target, array $payload): array
    {
        $parts = [];
        foreach ($payload as $field => $value) {
            if ($field === 'body_html') {
                array_push($parts, ...SectionDiff::changed($target->body_html, $value));
            } elseif ($field === 'solution_html') {
                $parts[] = ['key' => 'solution', 'title' => self::FIELD_TITLES[$field]];
            } else {
                $parts[] = ['key' => $field, 'title' => self::FIELD_TITLES[$field] ?? $field];
            }
        }

        return $parts;
    }

    /** @param  Collection<int, Contribution>  $contributions */
    public static function present(Collection $contributions): array
    {
        if ($contributions->isEmpty()) {
            return [];
        }
        $visible = PublicAuthors::counts();
        $people = [];
        foreach ($contributions as $c) {
            $key = $c->user_id !== null ? "u{$c->user_id}" : "n{$c->name}";
            $author = $c->user?->author;
            $people[$key] ??= [
                'n' => count($people) + 1,
                'name' => $author?->name ?? $c->user?->name ?? $c->name,
                'slug' => $author instanceof Author && ($visible[$author->id] ?? 0) > 0 ? $author->slug : null,
                'date' => null,
                'parts' => [],
            ];
            foreach ($c->parts as $part) {
                if (! in_array($part['key'], array_column($people[$key]['parts'], 'key'), true)) {
                    $people[$key]['parts'][] = $part;
                }
            }
            $people[$key]['date'] = $c->created_at?->toIso8601String();
        }

        return array_values($people);
    }
}
