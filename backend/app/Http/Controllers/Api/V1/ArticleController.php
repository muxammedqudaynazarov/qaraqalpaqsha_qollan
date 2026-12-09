<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\ArticleResource;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ArticleController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $articles = PublicContent::articles()->with(['languages', 'cover', 'authors.avatarMedia'])
            ->when($request->string('language')->value(), fn (Builder $q, string $lang) => $q->whereHas(
                'languages', fn (Builder $l) => $l->where('slug', $lang)
            ))
            ->orderByDesc('published_at')->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return ArticleResource::collection($articles);
    }

    public function show(string $slug): ArticleResource
    {
        return new ArticleResource(
            PublicContent::articles()->with(['languages', 'cover', 'authors.avatarMedia', 'contributions.user.author'])->where('slug', $slug)->firstOrFail()
        );
    }
}
