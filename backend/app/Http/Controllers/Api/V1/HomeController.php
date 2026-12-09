<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ArticleResource;
use App\Http\Resources\V1\AuthorResource;
use App\Http\Resources\V1\LanguageResource;
use App\Http\Resources\V1\RecipeResource;
use App\Http\Resources\V1\TaskResource;
use App\Models\Language;
use App\Support\LanguageStats;
use App\Support\PublicAuthors;
use App\Support\PublicContent;
use App\Support\PublicSettings;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HomeController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $latest = fn ($query, int $n) => $query->orderByDesc('published_at')->orderByDesc('id')->limit($n)->get();

        return response()->json(['data' => [
            'languages' => LanguageResource::collection(
                LanguageStats::attach(Language::visible()->orderBy('sort_order')->orderBy('name')->get())
            )->resolve($request),
            'latest_articles' => ArticleResource::collection(
                $latest(PublicContent::articles()->with(['languages', 'cover', 'authors.avatarMedia']), 4)
            )->resolve($request),
            'recipes' => RecipeResource::collection($latest(PublicContent::recipes()->with('language'), 5))->resolve($request),
            'tasks' => TaskResource::collection($latest(PublicContent::tasks()->with('language'), 5))->resolve($request),
            'authors' => AuthorResource::collection(PublicAuthors::top(8))->resolve($request),
            'settings' => PublicSettings::all(),
        ]]);
    }
}
