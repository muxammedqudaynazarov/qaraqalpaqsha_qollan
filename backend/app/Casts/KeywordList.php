<?php

namespace App\Casts;

use App\Support\Keywords;
use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/** jsonb `keywords` ustuni: o'qishda doim ro'yxat, yozishda tozalangan (bo'sh bo'lsa null). */
class KeywordList implements CastsAttributes
{
    public function get(Model $model, string $key, mixed $value, array $attributes): array
    {
        return $value === null ? [] : Keywords::normalize(json_decode($value, true));
    }

    public function set(Model $model, string $key, mixed $value, array $attributes): ?string
    {
        $words = Keywords::normalize($value);

        return $words === [] ? null : json_encode($words, JSON_UNESCAPED_UNICODE);
    }
}
