<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\CourseResource;
use App\Models\Course;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class CourseController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $courses = $this->query()
            ->when($request->string('language')->value(), fn (Builder $q, string $lang) => $q->whereHas(
                'language', fn (Builder $l) => $l->where('slug', $lang)
            ))
            ->orderBy('sort_order')->orderBy('title')
            ->get();

        return CourseResource::collection($courses);
    }

    public function show(string $course): CourseResource
    {
        $model = $this->query()->where('slug', $course)
            ->with(['lessons' => fn ($q) => $q->published()->orderBy('position')->orderBy('id')])
            ->firstOrFail();

        return new CourseResource($model);
    }

    /** Ko'rinadigan kurslar, tili va nashr qilingan darslar soni bilan. */
    public static function query(): Builder
    {
        return Course::visible()->with(['language', 'cover'])
            ->withCount(['lessons' => fn (Builder $q) => $q->published()]);
    }
}
