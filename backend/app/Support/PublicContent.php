<?php

namespace App\Support;

use App\Models\Article;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;

/**
 * Ochiq API va qidiruv uchun "ko'rinadigan" kontent so'rovlari: o'zi nashr qilingan
 * va ota-onasi (til, kurs) ham nashr qilingan bo'lishi kerak.
 */
final class PublicContent
{
    public const DEFAULT_PER_PAGE = 20;

    public const MAX_PER_PAGE = 50;

    public static function lessons(): Builder
    {
        return Lesson::published()->whereHas('course', fn (Builder $q) => $q->visible());
    }

    public static function referenceEntries(): Builder
    {
        // Atribut faqat ota tegi ham nashr qilingan bo'lsa ko'rinadi.
        return ReferenceEntry::published()->whereHas('language', self::visibleLanguage(...))
            ->where(fn (Builder $q) => $q->whereNull('parent_id')
                ->orWhereHas('parent', fn (Builder $p) => $p->published()));
    }

    public static function articles(): Builder
    {
        return Article::published();
    }

    public static function recipes(): Builder
    {
        return self::withOptionalLanguage(Recipe::published());
    }

    public static function tasks(): Builder
    {
        return self::withOptionalLanguage(Task::published());
    }

    public static function pages(): Builder
    {
        return Page::published();
    }

    public static function perPage(Request $request): int
    {
        return max(1, min(self::MAX_PER_PAGE, $request->integer('per_page', self::DEFAULT_PER_PAGE)));
    }

    private static function visibleLanguage(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    private static function withOptionalLanguage(Builder $query): Builder
    {
        return $query->where(fn (Builder $w) => $w
            ->whereNull('language_id')
            ->orWhereHas('language', self::visibleLanguage(...)));
    }
}
