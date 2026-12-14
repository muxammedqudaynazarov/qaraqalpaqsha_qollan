<?php

namespace App\Http\Controllers\Admin;

use App\Models\Course;
use App\Support\Keywords;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CourseController extends StructureController
{
    protected function model(): string
    {
        return Course::class;
    }

    protected function guardedRelations(): array
    {
        return ['lessons'];
    }

    protected function filter(Builder $query, Request $request): Builder
    {
        return $query->when($request->integer('language_id'), fn (Builder $q, int $id) => $q->where('language_id', $id));
    }

    protected function rules(?Model $existing): array
    {
        $required = $existing ? 'sometimes' : 'required';

        return [
            'language_id' => [$required, 'integer', 'exists:languages,id'],
            'title' => [$required, 'string', 'max:255'],
            'slug' => ['nullable', ...self::slugRule(), Rule::unique('courses', 'slug')->ignore($existing)],
            'description' => ['nullable', 'string', 'max:2000'],
            'level' => ['nullable', Rule::in(['baslawshi', 'orta', 'joqari'])],
            'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
            'sort_order' => ['nullable', 'integer'],
            'is_published' => ['sometimes', 'boolean'],
            ...Keywords::rules(),
        ];
    }
}
