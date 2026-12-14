<?php

namespace App\Http\Resources\V1;

use App\Models\Task;
use App\Support\Contributors;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Task */
class TaskResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $detail = $request->routeIs('v1.tasks.show');

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'title' => $this->title,
            'authors' => $this->whenLoaded('authors', fn () => AuthorResource::refs($this->authors)),
            'contributors' => $this->whenLoaded('contributions', fn () => Contributors::present($this->contributions)),
            'difficulty' => $this->difficulty?->value,
            'language' => LanguageResource::ref($this->language),
            'body_html' => $this->when($detail, fn () => $this->body_html),
            'solution_html' => $this->when($detail, fn () => $this->solution_html),
        ];
    }
}
