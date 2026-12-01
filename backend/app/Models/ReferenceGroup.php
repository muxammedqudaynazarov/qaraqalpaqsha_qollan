<?php

namespace App\Models;

use App\Models\Concerns\HasSlug;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReferenceGroup extends Model
{
    use HasFactory, HasSlug;

    protected $guarded = ['id'];

    protected function slugScope(): Builder
    {
        return static::query()->where('language_id', $this->language_id);
    }

    public function language(): BelongsTo
    {
        return $this->belongsTo(Language::class);
    }

    public function entries(): HasMany
    {
        return $this->hasMany(ReferenceEntry::class, 'group_id');
    }
}
