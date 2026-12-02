<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\LanguageResource;
use App\Http\Resources\V1\ReferenceEntryResource;
use App\Models\Language;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;

class ReferenceController extends Controller
{
    public function index(string $language): JsonResponse
    {
        $lang = Language::visible()->where('slug', $language)->firstOrFail();
        $groups = $lang->referenceGroups()->orderBy('sort_order')->orderBy('title')
            ->with(['entries' => fn ($q) => $q->published()->orderBy('sort_order')->orderBy('title')])
            ->get();

        return response()->json(['data' => [
            'language' => LanguageResource::ref($lang),
            'groups' => $groups->map(fn ($g) => [
                'slug' => $g->slug,
                'title' => $g->title,
                'entries' => $g->entries->map(fn ($e) => [
                    'slug' => $e->slug, 'title' => $e->title, 'summary' => $e->summary,
                ])->values(),
            ])->values(),
        ]]);
    }

    public function show(string $language, string $entry): ReferenceEntryResource
    {
        $ordered = PublicContent::referenceEntries()
            ->whereHas('language', fn (Builder $q) => $q->where('slug', $language))
            ->orderBy('sort_order')->orderBy('title')->orderBy('id')
            ->get(['id', 'slug', 'title']);

        $index = $ordered->search(fn ($e) => $e->slug === $entry);
        abort_if($index === false, 404);

        $model = PublicContent::referenceEntries()->whereKey($ordered[$index]->id)
            ->with(['group', 'language', 'authors.avatarMedia', 'related' => fn ($q) => $q->published()])
            ->firstOrFail();

        return new ReferenceEntryResource($model, $ordered[$index - 1] ?? null, $ordered[$index + 1] ?? null);
    }
}
