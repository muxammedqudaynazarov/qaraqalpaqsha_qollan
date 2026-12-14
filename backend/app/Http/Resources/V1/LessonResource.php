<?php

namespace App\Http\Resources\V1;

use App\Models\Lesson;
use App\Support\Contributors;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Lesson */
class LessonResource extends JsonResource
{
    public function __construct(Lesson $lesson, private ?Lesson $prev = null, private ?Lesson $next = null)
    {
        parent::__construct($lesson);
    }

    public function toArray(Request $request): array
    {
        $nav = fn (?Lesson $l) => $l ? ['slug' => $l->slug, 'title' => $l->title, 'position' => $l->position] : null;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'keywords' => $this->keywords ?? [],
            'position' => $this->position,
            'title' => $this->title,
            'authors' => $this->whenLoaded('authors', fn () => AuthorResource::refs($this->authors)),
            'contributors' => $this->whenLoaded('contributions', fn () => Contributors::present($this->contributions)),
            'summary' => $this->summary,
            'body_html' => $this->body_html,
            'published_at' => $this->published_at?->toIso8601String(),
            'course' => [
                'slug' => $this->course->slug,
                'title' => $this->course->title,
                'lessons_count' => (int) $this->course->lessons_count,
                'language' => LanguageResource::ref($this->course->language),
            ],
            'prev' => $nav($this->prev),
            'next' => $nav($this->next),
        ];
    }
}
