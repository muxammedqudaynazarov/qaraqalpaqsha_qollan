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

    /**
     * Tayyor matn (frontend authorSummary) uchun faktlar: nashr soni, materiallar tillari (ko'pidan boshlab)
     * va bir nechta sarlavha. Ochiq sahifa ham, panel oldindan ko'rinishi ham shu bilan bir xil matn chiqaradi.
     *
     * @return array{published_count: int, topics: list<string>, sample: list<string>}
     */
    public static function summary(Author $author): array
    {
        $titles = [];
        // Tillar tartibi: qollanba, maqolalar, retsept/topshiriqlar — keyin eng ko'p uchragani oldin (barqaror saralash).
        $languages = ['reference-entries' => [], 'articles' => [], 'recipes' => [], 'tasks' => []];
        foreach (['articles' => 'languages', 'lessons' => null, 'reference-entries' => 'language', 'recipes' => 'language', 'tasks' => 'language'] as $source => $relation) {
            foreach (self::contentOf($author, $source)->with($relation ? [$relation] : [])->get() as $item) {
                $titles[] = $item->title;
                if ($relation === 'languages') {
                    array_push($languages['articles'], ...$item->languages->pluck('name'));
                } elseif ($relation) {
                    $languages[$source][] = $item->language?->name;
                }
            }
        }
        $counts = array_count_values(array_filter(array_merge(...array_values($languages))));
        arsort($counts);

        return [
            'published_count' => self::count($author),
            'topics' => array_keys($counts),
            'sample' => array_slice($titles, 0, 3),
        ];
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
