<?php

namespace App\Policies;

use App\Enums\ContentStatus;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * Barcha kontent modellari uchun ruxsatlar.
 * Volontyor — faqat o'z qoralamalari; muharrir — hamma narsani ko'radi va nashr qilinmagan materiallarni tahrirlaydi;
 * nashr qilish, nashr qilingan materialni o'zgartirish va tiklash — faqat admin (foydalanuvchi qarori, 2026-12-09).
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
        return $user->canApprove()
            || ($user->canReview() && $content->status !== ContentStatus::Published)
            || ($this->owns($user, $content) && $content->status === ContentStatus::Draft);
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
        return $user->canApprove();
    }

    public function restore(User $user, Model $content): bool
    {
        return $user->canApprove();
    }

    private function owns(User $user, Model $content): bool
    {
        return $content->author_id !== null && (int) $content->author_id === (int) $user->id;
    }
}
