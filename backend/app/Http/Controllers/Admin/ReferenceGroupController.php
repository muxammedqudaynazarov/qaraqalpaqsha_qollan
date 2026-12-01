<?php

namespace App\Http\Controllers\Admin;

use App\Models\ReferenceGroup;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ReferenceGroupController extends StructureController
{
    protected function model(): string
    {
        return ReferenceGroup::class;
    }

    protected function guardedRelations(): array
    {
        return ['entries'];
    }

    protected function filter(Builder $query, Request $request): Builder
    {
        return $query->when($request->integer('language_id'), fn (Builder $q, int $id) => $q->where('language_id', $id));
    }

    protected function rules(?Model $existing): array
    {
        $required = $existing ? 'sometimes' : 'required';
        $languageId = request()->integer('language_id') ?: $existing?->language_id;

        return [
            'language_id' => [$required, 'integer', 'exists:languages,id'],
            'title' => [$required, 'string', 'max:120'],
            'slug' => ['nullable', ...self::slugRule(),
                Rule::unique('reference_groups', 'slug')->where('language_id', $languageId)->ignore($existing)],
            'sort_order' => ['nullable', 'integer'],
        ];
    }
}
