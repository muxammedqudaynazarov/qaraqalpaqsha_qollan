<?php

namespace App\Http\Resources\Admin;

use App\Models\EditSuggestion;
use App\Support\PublicPaths;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin EditSuggestion */
class EditSuggestionResource extends JsonResource
{
    private bool $detailed = false;

    /** Ko'rib chiqish sahifasi uchun: taklif, asl va joriy qiymatlar. */
    public function detailed(): static
    {
        $this->detailed = true;

        return $this;
    }

    public function toArray(Request $request): array
    {
        $target = $this->suggestable;
        $fields = array_keys($this->payload);
        $current = $target ? EditSuggestion::valuesOf($target, $fields) : null;

        return [
            'id' => $this->id,
            'type' => $this->suggestable_type,
            'target' => $target ? ['id' => $target->id, 'title' => $target->title, 'path' => PublicPaths::for($target)] : null,
            'fields' => $fields,
            'note' => $this->note,
            'status' => $this->status,
            'review_note' => $this->review_note,
            'user' => $this->user ? ['id' => $this->user->id, 'name' => $this->user->name] : null,
            'reviewer' => $this->reviewer ? ['id' => $this->reviewer->id, 'name' => $this->reviewer->name] : null,
            'created_at' => $this->created_at?->toIso8601String(),
            'reviewed_at' => $this->reviewed_at?->toIso8601String(),
            $this->mergeWhen($this->detailed, fn () => [
                'proposed' => $this->payload,
                'base' => $this->base,
                'current' => $current,
                'stale' => $current !== null && $current !== $this->base,
            ]),
        ];
    }
}
