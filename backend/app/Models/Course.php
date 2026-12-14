<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Models\Concerns\HasSlug;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Course extends Model
{
    use HasFactory, HasSlug;

    protected $guarded = ['id'];

    protected $casts = ['is_published' => 'boolean', 'keywords' => KeywordList::class];

    /** Admin panel muqovani oldindan ko'rsatishi uchun. */
    protected $appends = ['cover_url'];

    /** Kurs va uning tili ikkalasi ham nashr qilingan. */
    public function scopeVisible(Builder $query): Builder
    {
        return $query->where('is_published', true)
            ->whereHas('language', fn (Builder $q) => $q->where('is_published', true));
    }

    public function language(): BelongsTo
    {
        return $this->belongsTo(Language::class);
    }

    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    public function getCoverUrlAttribute(): ?string
    {
        return $this->cover?->url();
    }

    public function lessons(): HasMany
    {
        return $this->hasMany(Lesson::class);
    }
}
