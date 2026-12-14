<?php

namespace App\Http\Resources\V1;

use App\Models\Language;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Language */
class LanguageResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'name' => $this->name,
            'short_description' => $this->short_description,
            'category_label' => $this->category_label,
            'sample_snippet' => $this->sample_snippet,
            'stats' => $this->when($this->resource->getAttribute('stats') !== null, fn () => $this->resource->getAttribute('stats')),
            'courses' => $this->whenLoaded('courses', fn () => $this->courses->map(fn ($c) => [
                'slug' => $c->slug,
                'title' => $c->title,
                'description' => $c->description,
                'level' => $c->level,
                'cover_url' => $c->cover?->url(),
                'lessons_count' => (int) $c->lessons_count,
            ])),
            'reference_groups' => $this->whenLoaded('referenceGroups', fn () => $this->referenceGroups->map(fn ($g) => [
                'slug' => $g->slug,
                'title' => $g->title,
                'entries_count' => (int) $g->entries_count,
            ])),
        ];
    }

    /** Ichki havolalar uchun qisqa shakl. */
    public static function ref($language): ?array
    {
        return $language ? ['slug' => $language->slug, 'name' => $language->name] : null;
    }
}
