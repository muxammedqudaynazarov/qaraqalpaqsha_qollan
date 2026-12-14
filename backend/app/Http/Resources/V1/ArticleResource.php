<?php

namespace App\Http\Resources\V1;

use App\Models\Article;
use App\Support\Contributors;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Article */
class ArticleResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'title' => $this->title,
            'authors' => $this->whenLoaded('authors', fn () => AuthorResource::refs($this->authors)),
            'contributors' => $this->whenLoaded('contributions', fn () => Contributors::present($this->contributions)),
            'excerpt' => $this->excerpt,
            'published_at' => $this->published_at?->toIso8601String(),
            'cover_url' => $this->cover?->url(),
            'languages' => $this->languages->map(fn ($l) => LanguageResource::ref($l))->values(),
            'body_html' => $this->when($request->routeIs('v1.articles.show'), fn () => $this->body_html),
        ];
    }
}
