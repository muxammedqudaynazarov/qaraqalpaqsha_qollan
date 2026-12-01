<?php

namespace App\Enums;

use App\Models\Article;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use Illuminate\Database\Eloquent\Model;

/** Admin panelda boshqariladigan kontent turlari (URL: /api/admin/content/{type}). */
enum ContentType: string
{
    case Lessons = 'lessons';
    case ReferenceEntries = 'reference-entries';
    case Articles = 'articles';
    case Recipes = 'recipes';
    case Tasks = 'tasks';
    case Pages = 'pages';

    /** @return class-string<Model> */
    public function modelClass(): string
    {
        return match ($this) {
            self::Lessons => Lesson::class,
            self::ReferenceEntries => ReferenceEntry::class,
            self::Articles => Article::class,
            self::Recipes => Recipe::class,
            self::Tasks => Task::class,
            self::Pages => Page::class,
        };
    }

    public static function fromModel(Model $model): self
    {
        foreach (self::cases() as $type) {
            if ($model instanceof ($type->modelClass())) {
                return $type;
            }
        }

        throw new \InvalidArgumentException('Not a content model: '.$model::class);
    }

    /** @return list<string> */
    public function htmlFields(): array
    {
        return $this === self::Tasks ? ['body_html', 'solution_html'] : ['body_html'];
    }
}
