<?php

namespace App\Support;

use App\Models\Author;

/** Anketa maydonlari — admin va ochiq API da bir xil ko'rinishda. */
final class AuthorProfileFields
{
    public static function of(Author $author): array
    {
        return [
            'headline' => $author->headline,
            'status' => $author->status,
            'city' => $author->city,
            'region' => $author->region,
            'country' => $author->country,
            // jsonb kalitlar tartibini o'zgartiradi — chiqishda bir xil tartib.
            'education' => AuthorProfile::entries($author->education, ['school', 'field', 'start', 'end']) ?? [],
            'experience' => AuthorProfile::entries($author->experience, ['org', 'role', 'start', 'end']) ?? [],
            'skills' => $author->skills ?? [],
            'email' => $author->email,
            'phone' => $author->phone,
            'cover_url' => $author->coverUrl(),
        ];
    }
}
