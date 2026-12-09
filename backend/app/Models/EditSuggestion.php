<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;

/** Material uchun o'zgartirish taklifi: muharrir qabul qilsa material yangilanadi. */
class EditSuggestion extends Model
{
    public const PENDING = 'pending';

    public const ACCEPTED = 'accepted';

    public const REJECTED = 'rejected';

    public const STATUSES = [self::PENDING, self::ACCEPTED, self::REJECTED];

    protected $guarded = ['id'];

    protected $casts = ['payload' => 'array', 'base' => 'array', 'reviewed_at' => 'datetime'];

    public function suggestable(): MorphTo
    {
        return $this->morphTo();
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function reviewer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', self::PENDING);
    }

    public function isPending(): bool
    {
        return $this->status === self::PENDING;
    }

    /** Berilgan maydonlarning modeldagi joriy qiymatlari. */
    public static function valuesOf(Model $model, array $fields): array
    {
        return collect($fields)->mapWithKeys(fn (string $f) => [$f => $model->{$f}])->all();
    }
}
