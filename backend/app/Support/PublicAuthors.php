<?php

namespace App\Support;

use App\Models\Author;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Ochiq saytdagi mualliflar (spec 11): faqat ko'rinadigan (PublicContent) kontenti borlar.
 * Spam hisoblar nashr qilingan kontentsiz bo'lgani uchun ochiq sahifa olmaydi.
 */
final class PublicAuthors
{
    /** @return array<string, Builder> morph kaliti => ko'rinadigan kontent so'rovi */
    public static function sources(): array
    {
        return [
            'articles' => PublicContent::articles(),
            'lessons' => PublicContent::lessons(),
            'reference-entries' => PublicContent::referenceEntries(),
            'recipes' => PublicContent::recipes(),
            'tasks' => PublicContent::tasks(),
        ];
    }

    /** @return array<int, int> author_id => ko'rinadigan kontent soni */
    public static function counts(): array
    {
        $totals = [];
        foreach (self::sources() as $morph => $query) {
            $rows = DB::table('authorables')
                ->where('authorable_type', $morph)
                ->whereIn('authorable_id', $query->select($query->getModel()->qualifyColumn('id'))->toBase())
                ->groupBy('author_id')
                ->selectRaw('author_id, count(*) as total')
                ->pluck('total', 'author_id');

            foreach ($rows as $authorId => $total) {
                $totals[(int) $authorId] = ($totals[(int) $authorId] ?? 0) + (int) $total;
            }
        }

        return $totals;
    }

    /** @return Collection<int, Author> `published_count` bilan, eng faollari oldin */
    public static function top(int $limit): Collection
    {
        $counts = self::counts();
        if ($counts === []) {
            return collect();
        }

        return Author::with('avatarMedia')->whereKey(array_keys($counts))->get()
            ->each(fn (Author $a) => $a->setAttribute('published_count', $counts[$a->id]))
            ->sortBy([['published_count', 'desc'], ['name', 'asc']])
            ->take($limit)
            ->values();
    }

    public static function count(Author $author): int
    {
        return self::counts()[$author->id] ?? 0;
    }

    /** Muallifning ko'rinadigan kontenti (`$source` — sources() kaliti). */
    public static function contentOf(Author $author, string $source): Builder
    {
        return self::sources()[$source]
            ->whereHas('authors', fn (Builder $q) => $q->whereKey($author->id))
            ->orderByDesc('published_at')->orderByDesc('id')
            ->limit(50);
    }
}
