<?php

namespace App\Observers;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Models\Lesson;
use App\Models\ReferenceEntry;
use App\Support\FrontendRevalidator;
use Illuminate\Database\Eloquent\Model;

/**
 * Nashr qilingan (yoki hozirgina nashrdan olingan) kontent o'zgarsa — `content`, `<type>`,
 * `<type>:<kalit>` tag'lari; tuzilma va sozlamalar o'zgarsa — `content`.
 */
class RevalidateObserver
{
    public function __construct(private FrontendRevalidator $revalidator) {}

    public function saved(Model $model): void
    {
        $this->handle($model);
    }

    public function deleted(Model $model): void
    {
        $this->handle($model);
    }

    private function handle(Model $model): void
    {
        $type = rescue(fn () => ContentType::fromModel($model), null, report: false);
        if ($type === null) {
            $this->revalidator->add('content');

            return;
        }

        $was = $model->getOriginal('status');
        $isPublic = $model->status === ContentStatus::Published || $was === ContentStatus::Published;
        if (! $isPublic) {
            return;
        }

        $this->revalidator->add('content', $type->value, $type->value.':'.self::key($model));
    }

    /** Frontend sahifasini aniqlaydigan kalit (darslar va ma'lumotnoma uchun ota-ona slug'i bilan). */
    public static function key(Model $model): string
    {
        return match (true) {
            $model instanceof Lesson => $model->course?->slug.'/'.$model->slug,
            $model instanceof ReferenceEntry => $model->language?->slug.'/'.($model->parent ? $model->parent->slug.'/' : '').$model->slug,
            default => (string) $model->slug,
        };
    }
}
