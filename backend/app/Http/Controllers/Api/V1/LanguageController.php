<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\LanguageResource;
use App\Models\Language;
use App\Support\LanguageStats;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class LanguageController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return LanguageResource::collection(
            LanguageStats::attach(Language::visible()->orderBy('sort_order')->orderBy('name')->get())
        );
    }

    public function show(string $language): LanguageResource
    {
        $model = Language::visible()->where('slug', $language)
            ->with([
                'courses' => fn ($q) => $q->where('is_published', true)->with('cover')
                    ->withCount(['lessons' => fn (Builder $l) => $l->published()])
                    ->orderBy('sort_order'),
                'referenceGroups' => fn ($q) => $q
                    ->withCount(['entries' => fn (Builder $e) => $e->published()->whereNull('parent_id')])
                    ->orderBy('sort_order'),
            ])
            ->firstOrFail();

        return new LanguageResource($model);
    }
}
