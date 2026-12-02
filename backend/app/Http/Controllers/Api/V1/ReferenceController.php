<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\LanguageResource;
use App\Http\Resources\V1\ReferenceEntryResource;
use App\Models\Language;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Collection;

class ReferenceController extends Controller
{
    public function index(string $language): JsonResponse
    {
        $lang = Language::visible()->where('slug', $language)->firstOrFail();
        $groups = $lang->referenceGroups()->orderBy('sort_order')->orderBy('title')
            ->with(['entries' => fn ($q) => $q->published()->whereNull('parent_id')->orderBy('sort_order')->orderBy('title')
                ->with(['children' => fn ($c) => $c->published()])])
            ->get();

        $brief = fn ($e) => ['slug' => $e->slug, 'title' => $e->title, 'summary' => $e->summary];

        return response()->json(['data' => [
            'language' => LanguageResource::ref($lang),
            'groups' => $groups->map(fn ($g) => [
                'slug' => $g->slug,
                'title' => $g->title,
                'entries' => $g->entries->map(fn ($e) => $brief($e) + [
                    'children' => $e->children->map($brief)->values(),
                ])->values(),
            ])->values(),
        ]]);
    }

    public function show(string $language, string $entry): ReferenceEntryResource
    {
        $ordered = PublicContent::referenceEntries()->whereNull('parent_id')
            ->whereHas('language', fn (Builder $q) => $q->where('slug', $language))
            ->orderBy('sort_order')->orderBy('title')->orderBy('id')
            ->get(['id', 'slug', 'title']);

        return $this->present($ordered, $entry, withAttributes: true);
    }

    /** Teg atributi: `/languages/{lang}/reference/{entry}/{attribute}`, oldingi/keyingi — shu tegning atributlari. */
    public function attribute(string $language, string $entry, string $attribute): ReferenceEntryResource
    {
        $parent = PublicContent::referenceEntries()->whereNull('parent_id')
            ->whereHas('language', fn (Builder $q) => $q->where('slug', $language))
            ->where('slug', $entry)->firstOrFail();

        $siblings = PublicContent::referenceEntries()->where('parent_id', $parent->id)
            ->orderBy('sort_order')->orderBy('title')->orderBy('id')
            ->get(['id', 'slug', 'title']);

        return $this->present($siblings, $attribute, withAttributes: false);
    }

    private function present(Collection $ordered, string $slug, bool $withAttributes): ReferenceEntryResource
    {
        $index = $ordered->search(fn ($e) => $e->slug === $slug);
        abort_if($index === false, 404);

        $model = PublicContent::referenceEntries()->whereKey($ordered[$index]->id)
            ->with(['group', 'language', 'parent', 'authors.avatarMedia', 'related' => fn ($q) => $q->published()])
            ->when($withAttributes, fn (Builder $q) => $q->with(['children' => fn ($c) => $c->published()]))
            ->firstOrFail();

        return new ReferenceEntryResource($model, $ordered[$index - 1] ?? null, $ordered[$index + 1] ?? null);
    }
}
