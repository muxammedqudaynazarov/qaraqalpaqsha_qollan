<?php

namespace App\Support;

use App\Models\Course;
use App\Models\Language;
use Illuminate\Support\Collection;

/**
 * Har bir tilda qancha ko'rinadigan material borligi (sayt dizayni: tillar va qollanbalar ro'yxati).
 * Bir nechta GROUP BY so'rovi — tillar soni kichik.
 */
final class LanguageStats
{
    /** @param  Collection<int, Language>  $languages */
    public static function attach(Collection $languages): Collection
    {
        $courses = Course::visible()->groupBy('language_id')->selectRaw('language_id, count(*) as total')->pluck('total', 'language_id');
        $lessons = PublicContent::lessons()->join('courses', 'courses.id', '=', 'lessons.course_id')
            ->groupBy('courses.language_id')->selectRaw('courses.language_id, count(*) as total')->pluck('total', 'language_id');
        $entries = PublicContent::referenceEntries()->whereNull('parent_id')
            ->groupBy('language_id')->selectRaw('language_id, count(*) as total')->pluck('total', 'language_id');
        $attributes = PublicContent::referenceEntries()->whereNotNull('parent_id')
            ->groupBy('language_id')->selectRaw('language_id, count(*) as total')->pluck('total', 'language_id');

        return $languages->each(fn (Language $l) => $l->setAttribute('stats', [
            'courses' => (int) ($courses[$l->id] ?? 0),
            'lessons' => (int) ($lessons[$l->id] ?? 0),
            'reference_entries' => (int) ($entries[$l->id] ?? 0),
            'attributes' => (int) ($attributes[$l->id] ?? 0),
        ]));
    }
}
