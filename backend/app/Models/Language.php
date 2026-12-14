<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Models\Concerns\HasSlug;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Language extends Model
{
    use HasFactory, HasSlug;

    protected $guarded = ['id'];

    protected $casts = ['is_published' => 'boolean', 'keywords' => KeywordList::class];

    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_published', true);
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class);
    }

    public function referenceGroups(): HasMany
    {
        return $this->hasMany(ReferenceGroup::class);
    }

    public function referenceEntries(): HasMany
    {
        return $this->hasMany(ReferenceEntry::class);
    }

    public function recipes(): HasMany
    {
        return $this->hasMany(Recipe::class);
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }
}
