<?php

namespace App\Models\Concerns;

use App\Enums\ContentStatus;
use App\Models\Revision;
use App\Models\User;
use App\Support\Kaa;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/**
 * Kontent modellari uchun umumiy holat, nashr vaqti va qidiruv matni (spec 5.2, 5.3).
 * Model `searchableText(): array` metodini beradi.
 */
trait HasContentStatus
{
    use HasSlug;

    public static function bootHasContentStatus(): void
    {
        static::saving(function (self $model) {
            $model->search_text = Kaa::normalize(implode(' ', array_filter(
                $model->searchableText(),
                fn ($part) => filled($part),
            )));
        });
    }

    public function initializeHasContentStatus(): void
    {
        $this->mergeCasts([
            'status' => ContentStatus::class,
            'published_at' => 'datetime',
        ]);

        // Yangi kontent doim qoralama sifatida boshlanadi (DB standarti bilan bir xil).
        $this->attributes['status'] ??= ContentStatus::Draft->value;
    }

    /** @return array<int, string|null> */
    abstract public function searchableText(): array;

    public function scopePublished(Builder $query): Builder
    {
        return $query
            ->where($this->qualifyColumn('status'), ContentStatus::Published->value)
            ->whereNotNull($this->qualifyColumn('published_at'))
            ->where($this->qualifyColumn('published_at'), '<=', now());
    }

    public function revisions(): MorphMany
    {
        return $this->morphMany(Revision::class, 'revisionable');
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewed_by');
    }

    protected static function plainText(?string $html): string
    {
        return trim(html_entity_decode(strip_tags(str_replace('<', ' <', (string) $html)), ENT_QUOTES | ENT_HTML5));
    }
}
