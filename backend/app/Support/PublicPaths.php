<?php

namespace App\Support;

use App\Models\Article;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use Illuminate\Database\Eloquent\Model;

/** Materialning saytdagi manzili (frontend `paths` bilan bir xil). */
final class PublicPaths
{
    public static function for(Model $model): ?string
    {
        return match (true) {
            $model instanceof Article => "/news/{$model->slug}",
            $model instanceof Lesson => $model->course ? "/tutorials/{$model->course->slug}/{$model->slug}" : null,
            $model instanceof ReferenceEntry => $model->language
                ? "/reference/{$model->language->slug}/".($model->parent ? "{$model->parent->slug}/" : '').$model->slug
                : null,
            $model instanceof Recipe => "/recipes/{$model->slug}",
            $model instanceof Task => "/practice/{$model->slug}",
            $model instanceof Page => "/{$model->slug}",
            default => null,
        };
    }
}
