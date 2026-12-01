<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ContentResource;
use Illuminate\Http\JsonResponse;

class RevisionController extends Controller
{
    public function index(ContentType $type, int $id): JsonResponse
    {
        $model = ContentController::find($type, $id);
        $this->authorize('view', $model);

        $revisions = $model->revisions()->with('user')->latest('id')->limit(100)->get();

        return response()->json(['data' => $revisions->map(fn ($r) => [
            'id' => $r->id,
            'created_at' => $r->created_at?->toIso8601String(),
            'user' => $r->user ? ['id' => $r->user->id, 'name' => $r->user->name] : null,
            'snapshot' => $r->snapshot,
        ])]);
    }

    /** Snapshot'dagi kontent maydonlarini qaytaradi; holat va slug o'zgarmaydi. */
    public function restore(ContentType $type, int $id, int $revision): ContentResource
    {
        $model = ContentController::find($type, $id);
        $this->authorize('restore', $model);
        $snapshot = $model->revisions()->findOrFail($revision)->snapshot;

        foreach (['title', ...$type->fields()] as $field) {
            if (array_key_exists($field, $snapshot)) {
                $model->{$field} = $snapshot[$field];
            }
        }
        $model->save();

        return new ContentResource($model->fresh(['author', 'reviewer']));
    }
}
