<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\Difficulty;
use App\Http\Controllers\Controller;
use App\Http\Resources\V1\TaskResource;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class TaskController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['difficulty' => ['nullable', Rule::enum(Difficulty::class)]]);

        $tasks = PublicContent::tasks()->with(['language', 'authors.avatarMedia'])
            ->when($request->string('language')->value(), fn (Builder $q, string $lang) => $q->whereHas(
                'language', fn (Builder $l) => $l->where('slug', $lang)
            ))
            ->when($request->string('difficulty')->value(), fn (Builder $q, string $d) => $q->where('difficulty', $d))
            ->orderByDesc('published_at')->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return TaskResource::collection($tasks);
    }

    public function show(string $slug): TaskResource
    {
        return new TaskResource(PublicContent::tasks()->with(['language', 'authors.avatarMedia', 'contributions.user.author'])->where('slug', $slug)->firstOrFail());
    }
}
