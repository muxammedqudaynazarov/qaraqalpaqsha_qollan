<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\LessonResource;

class LessonController extends Controller
{
    public function show(string $course, string $lesson): LessonResource
    {
        $courseModel = CourseController::query()->where('slug', $course)->firstOrFail();
        $lessons = $courseModel->lessons()->published()->orderBy('position')->orderBy('id')->get();

        $index = $lessons->search(fn ($l) => $l->slug === $lesson);
        abort_if($index === false, 404);

        $current = $lessons[$index]->setRelation('course', $courseModel)->load(['authors.avatarMedia', 'contributions.user.author']);

        return new LessonResource($current, $lessons[$index - 1] ?? null, $lessons[$index + 1] ?? null);
    }
}
