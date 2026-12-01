<?php

namespace App\Services\Search;

use App\Models\Article;
use App\Models\Lesson;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use App\Support\Kaa;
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
    public const TYPES = ['lesson', 'reference', 'article', 'recipe', 'task'];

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
        $visibleLanguage = fn (Builder $q) => $q->where('is_published', true);
        $optionalLanguage = fn (Builder $q) => $q->where(fn (Builder $w) => $w
            ->whereNull('language_id')
            ->orWhereHas('language', $visibleLanguage));

        return [
            'lesson' => [
                fn () => Lesson::published()->with('course')->whereHas('course', fn (Builder $q) => $q->visible()),
                fn (Lesson $l, float $s) => new SearchResult(
                    'lesson', $l->title, $this->snippet($l->summary, $l->body_html),
                    "/sabaqliqlar/{$l->course->slug}/{$l->slug}", $s,
                ),
            ],
            'reference' => [
                fn () => ReferenceEntry::published()->with('language')->whereHas('language', $visibleLanguage),
                fn (ReferenceEntry $e, float $s) => new SearchResult(
                    'reference', $e->title, $this->snippet($e->summary, $e->body_html),
                    "/aniqlamaliqlar/{$e->language->slug}/{$e->slug}", $s,
                ),
            ],
            'article' => [
                fn () => Article::published(),
                fn (Article $a, float $s) => new SearchResult(
                    'article', $a->title, $this->snippet($a->excerpt, $a->body_html), "/maqalalar/{$a->slug}", $s,
                ),
            ],
            'recipe' => [
                fn () => $optionalLanguage(Recipe::published()),
                fn (Recipe $r, float $s) => new SearchResult(
                    'recipe', $r->title, $this->snippet(null, $r->body_html), "/retseptler/{$r->slug}", $s,
                ),
            ],
            'task' => [
                fn () => $optionalLanguage(Task::published()),
                fn (Task $t, float $s) => new SearchResult(
                    'task', $t->title, $this->snippet(null, $t->body_html), "/amaliyat/{$t->slug}", $s,
                ),
            ],
        ];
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
