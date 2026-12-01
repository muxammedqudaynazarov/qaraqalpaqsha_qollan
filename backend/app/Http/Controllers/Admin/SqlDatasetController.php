<?php

namespace App\Http\Controllers\Admin;

use App\Models\SqlDataset;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

class SqlDatasetController extends StructureController
{
    protected function model(): string
    {
        return SqlDataset::class;
    }

    protected function orderColumn(): string
    {
        return 'title';
    }

    protected function rules(?Model $existing): array
    {
        $required = $existing ? 'sometimes' : 'required';

        return [
            'title' => [$required, 'string', 'max:120'],
            'slug' => ['nullable', ...self::slugRule(), Rule::unique('sql_datasets', 'slug')->ignore($existing)],
            'description' => ['nullable', 'string', 'max:1000'],
            'setup_sql' => [$required, 'string', 'max:200000'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
