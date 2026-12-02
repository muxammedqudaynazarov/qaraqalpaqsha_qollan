<?php

namespace App\Http\Resources\Admin;

use App\Enums\ContentType;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** Admin panel uchun kontent (har qanday tur). Ro'yxatda HTML maydonlari berilmaydi. */
class ContentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $type = ContentType::fromModel($this->resource);
        $withHtml = ! $request->routeIs('admin.content.index');

        $fields = [];
        foreach ($type->fields() as $field) {
            if ($withHtml || ! in_array($field, $type->htmlFields(), true)) {
                $value = $this->resource->{$field};
                $fields[$field] = $value instanceof \BackedEnum ? $value->value : $value;
            }
        }
        foreach ($type->syncFields() as $input => $relation) {
            $fields[$input] = $this->resource->{$relation}()->pluck($this->resource->{$relation}()->getRelated()->qualifyColumn('id'))
                ->map(fn ($id) => (int) $id)->values()->all();
        }
        if ($type === ContentType::ReferenceEntries) {
            $fields['language_id'] = $this->resource->language_id;
        }

        $person = fn ($user) => $user ? ['id' => $user->id, 'name' => $user->name] : null;

        return [
            'id' => $this->id,
            'type' => $type->value,
            'slug' => $this->slug,
            'title' => $this->title,
            'status' => $this->status?->value,
            'review_note' => $this->review_note,
            'author' => $person($this->author),
            'reviewer' => $person($this->reviewer),
            'published_at' => $this->published_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
            'fields' => $fields,
            'parent' => $this->when($type === ContentType::ReferenceEntries, fn () => $this->resource->parent
                ? ['id' => $this->resource->parent->id, 'title' => $this->resource->parent->title]
                : null),
            'authors' => $this->when($type->hasAuthors(), fn () => $this->resource->authors
                ->map(fn ($a) => ['id' => $a->id, 'slug' => $a->slug, 'name' => $a->name, 'avatar_url' => $a->avatarUrl()])
                ->values()->all()),
        ];
    }
}
