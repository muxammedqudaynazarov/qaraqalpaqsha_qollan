<?php

namespace App\Services\Search;

use App\Models\Article;
use App\Models\Author;
use App\Models\Lesson;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use App\Support\Kaa;
use App\Support\PublicAuthors;
use App\Support\PublicContent;
use Closure;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

/**
 * Nashr qilingan kontent bo'yicha qidiruv: `search_text` (normallashtirilgan) ustida
 * trigram indeksli ILIKE va o'xshashlik bo'yicha saralash (spec 5.1).
 */
class SearchService
{
    public const TYPES = ['lesson', 'reference', 'article', 'recipe', 'task', 'author'];

    /** @return array<int, SearchResult> */
    public function search(string $query, ?string $type = null, int $limit = 20): array
    {
        $term = Kaa::normalize($query);
        if ($term === '') {
            return [];
        }

        $results = [];
        foreach ($this->sources() as $sourceType => [$builder, $toResult]) {
            if ($type !== null && $type !== $sourceType) {
                continue;
            }

            $rows = $this->match($builder(), $term)->limit($limit)->get();
            foreach ($rows as $row) {
                $results[] = $toResult($row, (float) $row->score);
            }
        }

        if ($type === null || $type === 'author') {
            array_push($results, ...$this->authors($term, $limit));
        }

        usort($results, fn (SearchResult $a, SearchResult $b) => $b->score <=> $a->score);

        return array_slice($results, 0, $limit);
    }

    private function match(Builder $query, string $term): Builder
    {
        $table = $query->getModel()->getTable();
        $pattern = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $term).'%';

        return $query
            ->select("{$table}.*")
            ->selectRaw("similarity({$table}.search_text, ?) as score", [$term])
            ->whereRaw("{$table}.search_text ILIKE ? ESCAPE '\\'", [$pattern])
            ->orderByDesc('score');
    }

    /** @return array<string, array{0: Closure(): Builder, 1: Closure(Model, float): SearchResult}> */
    private function sources(): array
    {
        return [
            'lesson' => [
                fn () => PublicContent::lessons()->with('course'),
                fn (Lesson $l, float $s) => new SearchResult(
                    'lesson', $l->title, $this->snippet($l->summary, $l->body_html),
                    "/tutorials/{$l->course->slug}/{$l->slug}", $s,
                ),
            ],
            'reference' => [
                fn () => PublicContent::referenceEntries()->with(['language', 'parent']),
                fn (ReferenceEntry $e, float $s) => new SearchResult(
                    'reference', $e->parent ? "{$e->parent->title} {$e->title}" : $e->title, $this->snippet($e->summary, $e->body_html),
                    "/reference/{$e->language->slug}/".($e->parent ? "{$e->parent->slug}/" : '').$e->slug, $s,
                ),
            ],
            'article' => [
                fn () => PublicContent::articles(),
                fn (Article $a, float $s) => new SearchResult(
                    'article', $a->title, $this->snippet($a->excerpt, $a->body_html), "/news/{$a->slug}", $s,
                ),
            ],
            'recipe' => [
                fn () => PublicContent::recipes(),
                fn (Recipe $r, float $s) => new SearchResult(
                    'recipe', $r->title, $this->snippet(null, $r->body_html), "/recipes/{$r->slug}", $s,
                ),
            ],
            'task' => [
                fn () => PublicContent::tasks(),
                fn (Task $t, float $s) => new SearchResult(
                    'task', $t->title, $this->snippet(null, $t->body_html), "/practice/{$t->slug}", $s,
                ),
            ],
        ];
    }

    /**
     * Mualliflar ismi bo'yicha (spec 11: nashr qilingan materiali borlar). Mualliflar soni kichik —
     * ismlar PHP'da Kaa::normalize bilan solishtiriladi (í/ı/ǵ… farqlanmaydi).
     *
     * @return list<SearchResult>
     */
    private function authors(string $term, int $limit): array
    {
        $counts = PublicAuthors::counts();
        if ($counts === []) {
            return [];
        }

        return Author::whereKey(array_keys($counts))->get()
            ->map(function (Author $a) use ($term, $counts) {
                $name = Kaa::normalize($a->name);
                $score = match (true) {
                    $name === $term => 1.0,
                    str_starts_with($name, $term) => 0.9,
                    str_contains($name, $term) => 0.7,
                    default => 0.0,
                };

                return $score > 0 ? new SearchResult(
                    'author', $a->name, Str::limit((string) ($a->bio ?: $counts[$a->id].' material'), 160), "/authors/{$a->slug}", $score,
                ) : null;
            })
            ->filter()->sortByDesc('score')->take($limit)->values()->all();
    }

    private function snippet(?string $summary, ?string $html): string
    {
        if (filled($summary)) {
            return Str::limit($summary, 160);
        }

        $text = trim(preg_replace('/\s+/u', ' ', html_entity_decode(strip_tags((string) $html), ENT_QUOTES | ENT_HTML5)));

        return Str::limit($text, 160);
    }
}
