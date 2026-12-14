<?php

namespace App\Http\Resources\V1;

use App\Models\ReferenceEntry;
use App\Support\Contributors;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin ReferenceEntry */
class ReferenceEntryResource extends JsonResource
{
    public function __construct(ReferenceEntry $entry, private ?ReferenceEntry $prev = null, private ?ReferenceEntry $next = null)
    {
        parent::__construct($entry);
    }

    public function toArray(Request $request): array
    {
        $nav = fn (?ReferenceEntry $e) => $e ? ['slug' => $e->slug, 'title' => $e->title] : null;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'title' => $this->title,
            'authors' => $this->whenLoaded('authors', fn () => AuthorResource::refs($this->authors)),
            'contributors' => $this->whenLoaded('contributions', fn () => Contributors::present($this->contributions)),
            'summary' => $this->summary,
            'syntax' => $this->syntax,
            'body_html' => $this->body_html,
            'browser_support' => $this->browser_support,
            'group' => ['slug' => $this->group->slug, 'title' => $this->group->title],
            'language' => LanguageResource::ref($this->language),
            'parent' => $this->parent ? ['slug' => $this->parent->slug, 'title' => $this->parent->title] : null,
            'attributes' => $this->relationLoaded('children')
                ? $this->children->map(fn ($c) => ['slug' => $c->slug, 'title' => $c->title, 'summary' => $c->summary])->values()
                : [],
            'related' => $this->related->map(fn ($r) => $nav($r))->values(),
            'prev' => $nav($this->prev),
            'next' => $nav($this->next),
        ];
    }
}
