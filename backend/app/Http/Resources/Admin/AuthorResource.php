<?php

namespace App\Http\Resources\Admin;

use App\Models\Author;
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
        ];
    }
}
