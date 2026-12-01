<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * Tuzilma (tillar, kurslar, guruhlar, SQL datasetlar) uchun umumiy CRUD.
 * O'qish — har qanday faol xodim; yozish — `manage-structure` (muharrir/admin).
 */
abstract class StructureController extends Controller
{
    /** @return class-string<Model> */
    abstract protected function model(): string;

    abstract protected function rules(?Model $existing): array;

    /** Ichida kontent bo'lsa o'chirishga yo'l qo'ymaydigan munosabatlar. */
    protected function guardedRelations(): array
    {
        return [];
    }

    protected function filter(Builder $query, Request $request): Builder
    {
        return $query;
    }

    public function index(Request $request): JsonResponse
    {
        $items = $this->filter($this->model()::query(), $request)->orderBy($this->orderColumn())->orderBy('id')->get();

        return response()->json(['data' => $items]);
    }

    public function show(int $id): JsonResponse
    {
        return response()->json(['data' => $this->model()::findOrFail($id)]);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-structure');
        $model = $this->model()::create($request->validate($this->rules(null)));

        return response()->json(['data' => $model->fresh()], 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-structure');
        $model = $this->model()::findOrFail($id);
        $model->update($request->validate($this->rules($model)));

        return response()->json(['data' => $model->fresh()]);
    }

    public function destroy(int $id): Response
    {
        Gate::authorize('manage-structure');
        $model = $this->model()::findOrFail($id);

        foreach ($this->guardedRelations() as $relation) {
            if ($model->{$relation}()->exists()) {
                throw ValidationException::withMessages([$relation => 'Aldın ishindegi kontentti óshiriń yamasa kóshiriń.']);
            }
        }
        $model->delete();

        return response()->noContent();
    }

    protected function orderColumn(): string
    {
        return 'sort_order';
    }

    protected static function slugRule(): array
    {
        return ['string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'];
    }
}
