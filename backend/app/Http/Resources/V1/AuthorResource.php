<?php

namespace App\Http\Resources\V1;

use App\Models\Author;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Author */
class AuthorResource extends JsonResource
{
    /** Kontent ichidagi qisqa ko'rinish. */
    public static function ref(Author $author): array
    {
        return ['slug' => $author->slug, 'name' => $author->name, 'avatar_url' => $author->avatarUrl()];
    }

    /** @return list<array> */
    public static function refs(iterable $authors): array
    {
        return collect($authors)->map(fn (Author $a) => self::ref($a))->values()->all();
    }

    public function toArray(Request $request): array
    {
        return self::ref($this->resource) + [
            'headline' => $this->headline,
            'bio' => $this->bio,
            'published_count' => (int) $this->published_count,
        ];
    }
}
