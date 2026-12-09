<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\RecipeResource;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class RecipeController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $recipes = PublicContent::recipes()->with(['language', 'authors.avatarMedia'])
            ->when($request->string('language')->value(), fn (Builder $q, string $lang) => $q->whereHas(
                'language', fn (Builder $l) => $l->where('slug', $lang)
            ))
            ->orderByDesc('published_at')->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return RecipeResource::collection($recipes);
    }

    public function show(string $slug): RecipeResource
    {
        return new RecipeResource(PublicContent::recipes()->with(['language', 'authors.avatarMedia', 'contributions.user.author'])->where('slug', $slug)->firstOrFail());
    }
}
