<?php

namespace App\Models;

use App\Models\Concerns\HasAuthors;
use App\Models\Concerns\HasContentStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class ReferenceEntry extends Model
{
    use HasAuthors, HasContentStatus, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['browser_support' => 'array'];

    protected static function booted(): void
    {
        // Til guruhdan olinadi: slug unikalligi til ichida tekshiriladi.
        static::saving(function (self $entry) {
            if ($entry->group_id && ! $entry->language_id) {
                $entry->language_id = ReferenceGroup::whereKey($entry->group_id)->value('language_id');
            }
        });
    }

    protected function slugScope(): Builder
    {
        // HasSlug hook booted() dan oldin ishlaydi, shuning uchun tilni shu yerda aniqlaymiz.
        $languageId = $this->language_id
            ?? ReferenceGroup::whereKey($this->group_id)->value('language_id');

        return static::query()->where('language_id', $languageId);
    }

    public function searchableText(): array
    {
        return [$this->title, $this->summary, $this->syntax, static::plainText($this->body_html)];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(ReferenceGroup::class, 'group_id');
    }

    public function language(): BelongsTo
    {
        return $this->belongsTo(Language::class);
    }

    public function related(): BelongsToMany
    {
        return $this->belongsToMany(self::class, 'reference_entry_related', 'entry_id', 'related_entry_id');
    }
}
