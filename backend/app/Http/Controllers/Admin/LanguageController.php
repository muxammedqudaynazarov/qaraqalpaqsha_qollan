<?php

namespace App\Http\Controllers\Admin;

use App\Models\Language;
use App\Support\Keywords;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class LanguageController extends StructureController
{
    protected function model(): string
    {
        return Language::class;
    }

    protected function guardedRelations(): array
    {
        return ['courses', 'referenceGroups', 'recipes', 'tasks'];
    }

    protected function rules(?Model $existing): array
    {
        $required = $existing ? 'sometimes' : 'required';

        return [
            'slug' => [$required, ...self::slugRule(), Rule::unique('languages', 'slug')->ignore($existing)],
            'name' => [$required, 'string', 'max:60'],
            'short_description' => ['nullable', 'string', 'max:300'],
            'category_label' => ['nullable', 'string', 'max:40'],
            'sample_snippet' => ['nullable', 'string', 'max:200'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['sometimes', 'boolean'],
            ...Keywords::rules(),
        ];
    }
}
