<?php

namespace App\Enums;

use App\Models\Article;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\Recipe;
use App\Models\ReferenceEntry;
use App\Models\Task;
use App\Support\Keywords;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\Rule;

/** Admin panelda boshqariladigan kontent turlari (URL: /api/admin/content/{type}). */
enum ContentType: string
{
    case Lessons = 'lessons';
    case ReferenceEntries = 'reference-entries';
    case Articles = 'articles';
    case Recipes = 'recipes';
    case Tasks = 'tasks';
    case Pages = 'pages';

    /** Qollanbadagi "Brauzerlerde qollap-quwatlanıwı" jadvali ustunlari (tartibi bilan). */
    public const BROWSERS = ['chrome', 'edge', 'firefox', 'safari', 'opera', 'samsung', 'android', 'ios'];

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

    /** Mualliflar biriktiriladimi (statik sahifalarga — yo'q). */
    public function hasAuthors(): bool
    {
        return $this !== self::Pages;
    }

    /** Admin javoblari uchun yuklanadigan bog'lanishlar. */
    public function adminRelations(): array
    {
        return [
            'author', 'reviewer',
            ...($this->hasAuthors() ? ['authors'] : []),
            ...($this === self::ReferenceEntries ? ['parent'] : []),
        ];
    }

    /** @return list<string> */
    public function htmlFields(): array
    {
        return $this === self::Tasks ? ['body_html', 'solution_html'] : ['body_html'];
    }

    /** Sarlavha va slug'dan tashqari tahrirlanadigan ustunlar (ContentResource `fields` ham shular). */
    public function fields(): array
    {
        return match ($this) {
            self::Lessons => ['course_id', 'position', 'summary', 'body_html', 'keywords'],
            self::ReferenceEntries => ['group_id', 'parent_id', 'summary', 'syntax', 'body_html', 'browser_support', 'keywords'],
            self::Articles => ['excerpt', 'body_html', 'cover_media_id', 'keywords'],
            self::Recipes => ['language_id', 'body_html', 'keywords'],
            self::Tasks => ['language_id', 'difficulty', 'body_html', 'solution_html', 'keywords'],
            self::Pages => ['body_html', 'keywords'],
        };
    }

    /** Foydalanuvchi o'zgartirish taklif qila oladigan matn maydonlari (sahifalar — yo'q). */
    public function suggestableFields(): array
    {
        return match ($this) {
            self::Lessons => ['title', 'summary', 'body_html'],
            self::ReferenceEntries => ['title', 'summary', 'syntax', 'body_html'],
            self::Articles => ['title', 'excerpt', 'body_html'],
            self::Recipes => ['title', 'body_html'],
            self::Tasks => ['title', 'body_html', 'solution_html'],
            self::Pages => [],
        };
    }

    /** Saytda ko'rinadigan materiallar so'rovi. */
    public function publicQuery(): Builder
    {
        return match ($this) {
            self::Lessons => PublicContent::lessons(),
            self::ReferenceEntries => PublicContent::referenceEntries(),
            self::Articles => PublicContent::articles(),
            self::Recipes => PublicContent::recipes(),
            self::Tasks => PublicContent::tasks(),
            self::Pages => PublicContent::pages(),
        };
    }

    /** Ko'p-ko'p bog'lanishlar: so'rov maydoni => model munosabati. */
    public function syncFields(): array
    {
        return match ($this) {
            self::ReferenceEntries => ['related_ids' => 'related'],
            self::Articles => ['language_ids' => 'languages'],
            default => [],
        };
    }

    /** Yaratish ($creating) yoki tahrirlash uchun validatsiya qoidalari. */
    public function rules(bool $creating): array
    {
        $required = $creating ? 'required' : 'sometimes';
        $html = ['nullable', 'string', 'max:500000'];

        $common = [
            'title' => [$required, 'string', 'max:255'],
            'slug' => [$this === self::Pages && $creating ? 'required' : 'nullable', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/'],
            'body_html' => $html,
        ];

        $authors = $this->hasAuthors() ? [
            'author_ids' => ['nullable', 'array', 'max:10'],
            'author_ids.*' => ['integer', 'distinct', 'exists:authors,id'],
            // Qo'lda yozilgan mualliflar (tartib bilan): mavjudi `id`, yangisi `name` bilan.
            'authors' => ['nullable', 'array', 'max:10'],
            'authors.*' => ['array:id,name'],
            'authors.*.id' => ['nullable', 'integer', 'exists:authors,id'],
            'authors.*.name' => ['required_without:authors.*.id', 'nullable', 'string', 'min:2', 'max:120'],
        ] : [];

        return $common + $authors + Keywords::rules() + match ($this) {
            self::Lessons => [
                'course_id' => [$required, 'integer', 'exists:courses,id'],
                'position' => ['nullable', 'integer', 'min:0', 'max:10000'],
                'summary' => ['nullable', 'string', 'max:500'],
            ],
            self::ReferenceEntries => [
                // Atribut (parent_id) guruhni ota tegidan oladi.
                'group_id' => [$creating ? 'required_without:parent_id' : 'sometimes', 'nullable', 'integer', 'exists:reference_groups,id'],
                'parent_id' => ['nullable', 'integer', 'exists:reference_entries,id'],
                'summary' => ['nullable', 'string', 'max:255'],
                'syntax' => ['nullable', 'string', 'max:2000'],
                // Brauzer => versiya ("1.0+", "12") yoki daraja (full|partial|none), htmlbook kabi.
                'browser_support' => ['nullable', 'array:'.implode(',', self::BROWSERS)],
                'browser_support.*' => ['string', 'max:12', 'regex:/^(full|partial|none|\d{1,3}(\.\d{1,3}){0,2}\+?)$/'],
                'related_ids' => ['nullable', 'array', 'max:20'],
                'related_ids.*' => ['integer', 'exists:reference_entries,id'],
            ],
            self::Articles => [
                'excerpt' => ['nullable', 'string', 'max:500'],
                'cover_media_id' => ['nullable', 'integer', 'exists:media,id'],
                'language_ids' => ['nullable', 'array', 'max:10'],
                'language_ids.*' => ['integer', 'exists:languages,id'],
            ],
            self::Recipes => [
                'language_id' => ['nullable', 'integer', 'exists:languages,id'],
            ],
            self::Tasks => [
                'language_id' => ['nullable', 'integer', 'exists:languages,id'],
                'difficulty' => [$required, Rule::enum(Difficulty::class)],
                'solution_html' => $html,
            ],
            self::Pages => [],
        };
    }

    /** Admin ro'yxatini til slug'i bo'yicha filtrlash. */
    public function filterByLanguage(Builder $query, string $slug): Builder
    {
        $bySlug = fn (Builder $q) => $q->where('slug', $slug);

        return match ($this) {
            self::Lessons => $query->whereHas('course.language', $bySlug),
            self::ReferenceEntries, self::Recipes, self::Tasks => $query->whereHas('language', $bySlug),
            self::Articles => $query->whereHas('languages', $bySlug),
            self::Pages => $query,
        };
    }
}
