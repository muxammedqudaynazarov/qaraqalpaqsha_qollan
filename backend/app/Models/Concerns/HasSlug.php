<?php

namespace App\Models\Concerns;

use App\Support\Kaa;
use Illuminate\Database\Eloquent\Builder;

/**
 * Bo'sh `slug` ni `title` (yoki `name`) dan to'ldiradi va to'qnashuvda -2, -3… qo'shadi.
 * Mavjud slug sarlavha o'zgarganda o'zgarmaydi (havolalar buzilmasligi uchun).
 */
trait HasSlug
{
    public static function bootHasSlug(): void
    {
        static::saving(function (self $model) {
            if (blank($model->slug)) {
                $model->slug = $model->uniqueSlug(Kaa::slug((string) ($model->title ?? $model->name)));
            }
        });
    }

    /** Slug qaysi yozuvlar orasida unikal bo'lishi kerak. */
    protected function slugScope(): Builder
    {
        return static::query();
    }

    public function uniqueSlug(string $base): string
    {
        $base = $base !== '' ? $base : 'item';
        $slug = $base;

        for ($i = 2; $this->isSlugTaken($slug); $i++) {
            $slug = "{$base}-{$i}";
        }

        return $slug;
    }

    public function isSlugTaken(string $slug): bool
    {
        return $this->slugScope()
            ->where('slug', $slug)
            ->when($this->exists, fn (Builder $q) => $q->whereKeyNot($this->getKey()))
            ->exists();
    }
}
