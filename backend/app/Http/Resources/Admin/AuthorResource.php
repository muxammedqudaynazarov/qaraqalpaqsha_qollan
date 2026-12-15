<?php

namespace App\Http\Resources\Admin;

use App\Models\Author;
use App\Support\AuthorProfileFields;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Author */
class AuthorResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'bio' => $this->bio,
            'avatar_url' => $this->avatarUrl(),
            'avatar_media_id' => $this->avatar_media_id,
            'links' => (object) ($this->links ?? []),
            'user_id' => $this->user_id,
            ...AuthorProfileFields::of($this->resource),
            'cover_media_id' => $this->cover_media_id,
            'public_stats' => $this->when($this->resource->getAttribute('public_stats') !== null, fn () => $this->resource->getAttribute('public_stats')),
            // Kim bog'langanini faqat admin ko'radi (e-pochta — shaxsiy).
            'user' => $this->when((bool) $request->user()?->isAdmin() && $this->user !== null, fn () => [
                'id' => $this->user->id, 'name' => $this->user->name, 'email' => $this->user->email,
            ]),
        ];
    }
}
