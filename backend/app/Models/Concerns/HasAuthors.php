<?php

namespace App\Models\Concerns;

use App\Models\Author;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

/** Kontentga bir nechta muallif, berilgan tartibda (spec 11). */
trait HasAuthors
{
    public function authors(): MorphToMany
    {
        return $this->morphToMany(Author::class, 'authorable')
            ->withPivot('position')
            ->orderByPivot('position');
    }

    /** @param  list<int>  $ids */
    public function syncAuthors(array $ids): void
    {
        $this->authors()->sync(collect(array_values(array_unique($ids)))
            ->mapWithKeys(fn (int $id, int $i) => [$id => ['position' => $i]])
            ->all());
    }
}
