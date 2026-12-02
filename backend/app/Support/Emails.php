<?php

namespace App\Support;

use App\Models\User;
use Closure;

/** Email manzillari katta-kichik harfga sezgir emas: kichik harfda saqlanadi va solishtiriladi. */
final class Emails
{
    public static function normalize(mixed $email): string
    {
        return mb_strtolower(trim((string) $email));
    }

    /** `unique:users,email` o'rniga: eski (aralash harfli) yozuvlar bilan ham to'qnashuvni topadi. */
    public static function uniqueRule(): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) {
            if (User::whereRaw('lower(email) = ?', [self::normalize($value)])->exists()) {
                $fail('Bul email menen hisap bar.');
            }
        };
    }
}
