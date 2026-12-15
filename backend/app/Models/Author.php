<?php

namespace App\Models;

use App\Models\Concerns\HasSlug;
use Database\Factories\AuthorFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

/**
 * Kontent muallifi (spec 11). Har bir foydalanuvchiga avtomatik profil; sayt xodimi bo'lmagan
 * muallif `user_id` siz bo'ladi.
 */
class Author extends Model
{
    /** @use HasFactory<AuthorFactory> */
    use HasFactory, HasSlug;

    protected $guarded = ['id'];

    protected function casts(): array
    {
        return ['links' => 'array', 'education' => 'array', 'experience' => 'array', 'skills' => 'array'];
    }

    public static function forUser(User $user): self
    {
        return static::firstOrCreate(['user_id' => $user->id], ['name' => $user->name]);
    }

    /** Profili yo'q foydalanuvchilarga profil yaratadi (migratsiya va tuzatish uchun). */
    public static function backfill(): void
    {
        User::query()->whereDoesntHave('author')->each(fn (User $user) => static::forUser($user));
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function avatarMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'avatar_media_id');
    }

    public function coverMedia(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }

    public function coverUrl(): ?string
    {
        return $this->coverMedia?->url();
    }

    /** Yuklangan rasm bo'lsa o'sha, aks holda Google/Yandex rasmi. */
    public function avatarUrl(): ?string
    {
        return $this->avatarMedia?->url() ?? $this->avatar_url;
    }

    public function articles(): MorphToMany
    {
        return $this->content(Article::class);
    }

    public function lessons(): MorphToMany
    {
        return $this->content(Lesson::class);
    }

    public function referenceEntries(): MorphToMany
    {
        return $this->content(ReferenceEntry::class);
    }

    public function recipes(): MorphToMany
    {
        return $this->content(Recipe::class);
    }

    public function tasks(): MorphToMany
    {
        return $this->content(Task::class);
    }

    private function content(string $class): MorphToMany
    {
        return $this->morphedByMany($class, 'authorable')->withPivot('position');
    }
}
