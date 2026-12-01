<?php

namespace App\Observers;

use App\Enums\ContentType;
use App\Models\Revision;
use Illuminate\Database\Eloquent\Model;

/** Har yaratish/tahrirda kontent nusxasini `revisions` ga yozadi (spec 5.3: tarix va tiklash). */
class RevisionObserver
{
    public function created(Model $model): void
    {
        $this->record($model);
    }

    public function updated(Model $model): void
    {
        $this->record($model);
    }

    private function record(Model $model): void
    {
        Revision::create([
            'revisionable_type' => $model->getMorphClass(),
            'revisionable_id' => $model->getKey(),
            'snapshot' => self::snapshot($model),
            'user_id' => auth()->id(),
        ]);
    }

    /** Tiklanadigan maydonlar: sarlavha, slug, holat (faqat ma'lumot uchun) va turga xos maydonlar. */
    public static function snapshot(Model $model): array
    {
        $type = ContentType::fromModel($model);
        $fields = ['title', 'slug', 'status', ...$type->fields()];

        return collect($fields)->mapWithKeys(function (string $field) use ($model) {
            $value = $model->{$field};

            return [$field => $value instanceof \BackedEnum ? $value->value : $value];
        })->all();
    }
}
