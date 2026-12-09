<?php

namespace App\Http\Resources\Admin;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin User */
class StaffResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role?->value,
            'is_active' => (bool) $this->is_active,
            'must_change_password' => (bool) $this->must_change_password,
            'has_password' => $this->password !== null,
            'can_approve' => $this->canApprove(),
            'providers' => $this->socialAccounts->pluck('provider')->sort()->values()->all(),
            'author' => ($author = $this->author) ? ['id' => $author->id, 'slug' => $author->slug] : null,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
