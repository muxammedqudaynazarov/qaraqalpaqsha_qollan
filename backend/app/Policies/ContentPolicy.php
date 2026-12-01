<?php

namespace App\Policies;

use App\Enums\ContentStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Barcha kontent modellari uchun ruxsatlar (spec 5.3, rejadagi jadval).
 * Volontyor faqat o'z draft'lari bilan ishlaydi; muharrir va admin — hamma narsa bilan.
 */
class ContentPolicy
{
    public function before(User $user): ?bool
    {
        return $user->is_active ? null : false;
    }

    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, Model $content): bool
    {
        return $user->canReview() || $this->owns($user, $content);
    }

    public function create(User $user): bool
    {
        return true;
    }

    public function update(User $user, Model $content): bool
    {
        return $user->canReview() || ($this->owns($user, $content) && $content->status === ContentStatus::Draft);
    }

    public function delete(User $user, Model $content): bool
    {
        return $this->update($user, $content);
    }

    public function submit(User $user, Model $content): bool
    {
        return $user->canReview() || $this->owns($user, $content);
    }

    public function review(User $user, ?Model $content = null): bool
    {
        return $user->canReview();
    }

    public function restore(User $user, Model $content): bool
    {
        return $user->canReview();
    }

    private function owns(User $user, Model $content): bool
    {
        return $content->author_id !== null && (int) $content->author_id === (int) $user->id;
    }
}
