<?php

namespace App\Http\Resources\V1;

use App\Models\Recipe;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Recipe */
class RecipeResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'authors' => $this->whenLoaded('authors', fn () => AuthorResource::refs($this->authors)),
            'language' => LanguageResource::ref($this->language),
            'body_html' => $this->when($request->routeIs('v1.recipes.show'), fn () => $this->body_html),
        ];
    }
}
