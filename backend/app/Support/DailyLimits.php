<?php

namespace App\Support;

use App\Enums\ContentType;
use App\Enums\Role;
use App\Models\Media;
use App\Models\User;

/** Ochiq ro'yxatdan o'tgan volontyorlar uchun kunlik limitlar (spec 11): spamga qarshi. */
final class DailyLimits
{
    public static function ensureMedia(User $user): void
    {
        if (! self::applies($user)) {
            return;
        }

        $count = Media::where('uploaded_by', $user->id)->where('created_at', '>=', now()->subDay())->count();
        abort_if($count >= (int) config('qollan.limits.daily_media'), 429, 'Bir kúnde júklenetuǵın súwretler limiti tawsıldı.');
    }

    public static function ensureContent(User $user): void
    {
        if (! self::applies($user)) {
            return;
        }

        $count = collect(ContentType::cases())->sum(fn (ContentType $t) => $t->modelClass()::query()
            ->where('author_id', $user->id)->where('created_at', '>=', now()->subDay())->count());
        abort_if($count >= (int) config('qollan.limits.daily_content'), 429, 'Bir kúnde jaratılatuǵın materiallar limiti tawsıldı.');
    }

    private static function applies(User $user): bool
    {
        return $user->role === Role::Volunteer;
    }
}
