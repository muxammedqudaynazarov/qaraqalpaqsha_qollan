<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ArticleResource;
use App\Http\Resources\V1\AuthorResource;
use App\Http\Resources\V1\LanguageResource;
use App\Http\Resources\V1\RecipeResource;
use App\Http\Resources\V1\TaskResource;
use App\Models\Author;
use App\Support\AuthorProfileFields;
use App\Support\PublicAuthors;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => AuthorResource::collection(PublicAuthors::top(100))->resolve($request)]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $author = Author::with(['avatarMedia', 'coverMedia'])->where('slug', $slug)->firstOrFail();
        $count = PublicAuthors::count($author);
        abort_if($count === 0, 404);

        $content = fn (string $source, array $with) => PublicAuthors::contentOf($author, $source)->with($with)->get();

        return response()->json(['data' => AuthorResource::ref($author) + [
            'bio' => $author->bio,
            ...AuthorProfileFields::of($author),
            'links' => (object) ($author->links ?? []),
            'published_count' => $count,
            ...array_intersect_key(PublicAuthors::summary($author), ['topics' => 1, 'sample' => 1]),
            'created_at' => $author->created_at?->toIso8601String(),
            'updated_at' => $author->updated_at?->toIso8601String(),
            'articles' => ArticleResource::collection($content('articles', ['languages', 'cover', 'authors.avatarMedia']))->resolve($request),
            'lessons' => $content('lessons', ['course'])->map(fn ($l) => [
                'slug' => $l->slug, 'title' => $l->title,
                'course' => ['slug' => $l->course->slug, 'title' => $l->course->title],
            ])->values(),
            'reference_entries' => $content('reference-entries', ['language', 'parent'])->map(fn ($e) => [
                'slug' => $e->slug, 'title' => $e->title, 'language' => LanguageResource::ref($e->language),
                'parent' => $e->parent ? ['slug' => $e->parent->slug, 'title' => $e->parent->title] : null,
            ])->values(),
            'recipes' => RecipeResource::collection($content('recipes', ['language', 'authors.avatarMedia']))->resolve($request),
            'tasks' => TaskResource::collection($content('tasks', ['language', 'authors.avatarMedia']))->resolve($request),
        ]]);
    }
}
