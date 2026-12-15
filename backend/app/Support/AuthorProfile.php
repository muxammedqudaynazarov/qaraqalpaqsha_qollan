<?php

namespace App\Support;

use Closure;
use Illuminate\Validation\Rule;

/**
 * Avtor anketasi: maydonlar ro'yxati, tozalash va tekshiruv qoidalari.
 * Ijtimoiy tarmoq: `@username` yoki shu tarmoq domenidagi https manzil.
 */
final class AuthorProfile
{
    public const STATUSES = ['student', 'pupil', 'teacher', 'developer', 'other'];

    /** Oddiy (matnli) maydonlar — to'ldirish va birlashtirishda bir xil ishlaydi. */
    public const TEXT_FIELDS = ['headline', 'status', 'city', 'region', 'country', 'email', 'phone'];

    public const LIST_FIELDS = ['education', 'experience', 'skills'];

    public const MAX_ENTRIES = 6;

    public const MAX_SKILLS = 20;

    /** Tarmoq → [ruxsat etilgan domenlar, `@username` uchun manzil qolipi]. */
    public const NETWORKS = [
        'website' => [null, null],
        'telegram' => [['t.me', 'telegram.me'], 'https://t.me/%s'],
        'instagram' => [['instagram.com'], 'https://www.instagram.com/%s'],
        'facebook' => [['facebook.com', 'fb.com'], 'https://www.facebook.com/%s'],
        'linkedin' => [['linkedin.com'], 'https://www.linkedin.com/in/%s'],
        'github' => [['github.com'], 'https://github.com/%s'],
        'youtube' => [['youtube.com', 'youtu.be'], 'https://www.youtube.com/@%s'],
        'x' => [['x.com', 'twitter.com'], 'https://x.com/%s'],
    ];

    /** Kelgan ma'lumotni tekshiruvdan oldin tozalaydi (bo'sh qatorlar, ortiqcha bo'shliq, `@username`). */
    public static function normalize(array $input): array
    {
        foreach (['headline', 'city', 'region', 'country', 'email', 'phone'] as $field) {
            if (array_key_exists($field, $input)) {
                $input[$field] = self::text($input[$field]);
            }
        }
        foreach (['education' => 'school', 'experience' => 'org'] as $field => $main) {
            if (array_key_exists($field, $input) && is_array($input[$field])) {
                $rows = array_map(fn ($row) => is_array($row) ? array_map(fn ($v) => is_string($v) ? self::text($v) : $v, $row) : $row, $input[$field]);
                $input[$field] = array_values(array_filter($rows, fn ($row) => ! is_array($row) || collect($row)->filter(fn ($v) => filled($v))->isNotEmpty()));
            }
        }
        if (array_key_exists('skills', $input) && is_array($input['skills'])) {
            $seen = [];
            foreach ($input['skills'] as $skill) {
                $skill = is_string($skill) ? self::text($skill) : $skill;
                if ($skill === null || (is_string($skill) && isset($seen[mb_strtolower($skill)]))) {
                    continue;
                }
                if (is_string($skill)) {
                    $seen[mb_strtolower($skill)] = true;
                }
                $out[] = $skill;
            }
            $input['skills'] = $out ?? [];
        }
        if (isset($input['links']) && is_array($input['links'])) {
            foreach ($input['links'] as $key => $value) {
                $input['links'][$key] = self::link((string) $key, $value);
            }
        }

        return $input;
    }

    /** @param  array  $data  tozalangan (normalize) ma'lumot — tugash yilini o'sha qatordagi boshlanish bilan solishtirish uchun */
    public static function rules(array $data): array
    {
        $year = ['nullable', 'integer', 'min:1950', 'max:'.(now()->year + 6)];
        $endAfterStart = function (string $attribute, mixed $value, Closure $fail) use ($data) {
            $start = data_get($data, preg_replace('/\.end$/', '.start', $attribute));
            if ($value !== null && is_numeric($start) && (int) $value < (int) $start) {
                $fail('Tamamlanǵan jıl baslanǵan jıldan keyin bolıwı kerek.');
            }
        };

        $rules = [
            'headline' => ['sometimes', 'nullable', 'string', 'max:140'],
            'status' => ['sometimes', 'nullable', Rule::in(self::STATUSES)],
            'city' => ['sometimes', 'nullable', 'string', 'max:80'],
            'region' => ['sometimes', 'nullable', 'string', 'max:80'],
            'country' => ['sometimes', 'nullable', 'string', 'max:80'],
            'email' => ['sometimes', 'nullable', 'email', 'max:120'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:32', 'regex:/^\+?[0-9][0-9 ()\-]{6,30}$/'],
            'cover_media_id' => ['sometimes', 'nullable', 'integer', 'exists:media,id'],
            'education' => ['sometimes', 'nullable', 'array', 'max:'.self::MAX_ENTRIES],
            'education.*' => ['array:school,field,start,end'],
            'education.*.school' => ['required', 'string', 'max:160'],
            'education.*.field' => ['nullable', 'string', 'max:160'],
            'education.*.start' => $year,
            'education.*.end' => [...$year, $endAfterStart],
            'experience' => ['sometimes', 'nullable', 'array', 'max:'.self::MAX_ENTRIES],
            'experience.*' => ['array:org,role,start,end'],
            'experience.*.org' => ['required', 'string', 'max:160'],
            'experience.*.role' => ['nullable', 'string', 'max:160'],
            'experience.*.start' => $year,
            'experience.*.end' => [...$year, $endAfterStart],
            'skills' => ['sometimes', 'nullable', 'array', 'max:'.self::MAX_SKILLS],
            'skills.*' => ['string', 'max:40'],
            'links' => ['sometimes', 'nullable', 'array:'.implode(',', array_keys(self::NETWORKS))],
        ];
        foreach (self::NETWORKS as $key => [$hosts]) {
            $rules["links.{$key}"] = ['nullable', 'url:https', 'max:255', ...($hosts ? [self::onHosts($hosts)] : [])];
        }

        return $rules;
    }

    /** Yozuvlar (o'qish/ish) — faqat ma'lum kalitlar, yillar butun son. */
    public static function entries(?array $rows, array $keys): ?array
    {
        $rows = array_map(fn (array $row) => collect($keys)->mapWithKeys(fn ($k) => [
            $k => in_array($k, ['start', 'end'], true) ? (isset($row[$k]) ? (int) $row[$k] : null) : ($row[$k] ?? null),
        ])->all(), $rows ?? []);

        return $rows ?: null;
    }

    private static function onHosts(array $hosts): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($hosts) {
            $host = strtolower((string) parse_url((string) $value, PHP_URL_HOST));
            $host = preg_replace('/^(www\.|m\.)/', '', $host);
            if ($value !== null && ! in_array($host, $hosts, true)) {
                $fail('Bul tarmaqtıń mánzilin jazıń ('.implode(', ', $hosts).').');
            }
        };
    }

    private static function link(string $key, mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }
        $value = trim($value);
        if ($value === '') {
            return null;
        }
        $template = self::NETWORKS[$key][1] ?? null;
        if ($template && preg_match('/^@?([A-Za-z0-9_.\-]{2,64})$/', $value, $m)) {
            return sprintf($template, $m[1]);
        }

        return $value;
    }

    private static function text(mixed $value): mixed
    {
        if (! is_string($value)) {
            return $value;
        }
        $value = trim(preg_replace('/\s+/u', ' ', $value));

        return $value === '' ? null : $value;
    }
}
