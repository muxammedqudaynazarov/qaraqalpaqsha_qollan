<?php

namespace App\Models\Concerns;

use App\Models\Contribution;
use Illuminate\Database\Eloquent\Relations\MorphMany;

/** Materialga qabul qilingan o'zgarishlar (kim, qaysi qism). */
trait HasContributions
{
    public function contributions(): MorphMany
    {
        return $this->morphMany(Contribution::class, 'contributable')->orderBy('created_at')->orderBy('id');
    }
}
