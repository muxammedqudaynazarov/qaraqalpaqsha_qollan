<?php

namespace App\Http\Resources\V1;

use App\Models\Course;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Course */
class CourseResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'title' => $this->title,
            'description' => $this->description,
            'level' => $this->level,
            'cover_url' => $this->cover?->url(),
            'language' => LanguageResource::ref($this->language),
            'lessons_count' => (int) $this->lessons_count,
            'lessons' => $this->whenLoaded('lessons', fn () => $this->lessons->map(fn ($l) => [
                'slug' => $l->slug,
                'position' => $l->position,
                'title' => $l->title,
                'summary' => $l->summary,
            ])),
        ];
    }
}
