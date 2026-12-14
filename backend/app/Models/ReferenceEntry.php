<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Models\Concerns\HasAuthors;
use App\Models\Concerns\HasContentStatus;
use App\Models\Concerns\HasContributions;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class ReferenceEntry extends Model
{
    use HasAuthors, HasContentStatus, HasContributions, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['browser_support' => 'array', 'keywords' => KeywordList::class];

    protected static function booted(): void
    {
        // Atribut guruh va tilni ota tegidan oladi; teg tilni guruhdan oladi.
        static::saving(function (self $entry) {
            if ($entry->parent_id && ($parent = self::find($entry->parent_id))) {
                $entry->group_id = $parent->group_id;
                $entry->language_id = $parent->language_id;
            } elseif ($entry->group_id && ! $entry->language_id) {
                $entry->language_id = ReferenceGroup::whereKey($entry->group_id)->value('language_id');
            }
            // Eng past qo'llab-quvvatlanadigan versiya: "10.50" → "10.50+" (darajalar — full/partial/none — o'zgarmaydi).
            if (is_array($entry->browser_support)) {
                $entry->browser_support = array_map(
                    fn ($v) => is_string($v) && preg_match('/^\d{1,3}(\.\d{1,3}){0,2}$/', $v) ? "{$v}+" : $v,
                    $entry->browser_support,
                );
            }
        });
    }

    protected function slugScope(): Builder
    {
        // HasSlug hook booted() dan oldin ishlaydi, shuning uchun til va ota tegni shu yerda aniqlaymiz.
        $parent = $this->parent_id ? self::find($this->parent_id) : null;
        $languageId = $parent?->language_id ?? $this->language_id
            ?? ReferenceGroup::whereKey($this->group_id)->value('language_id');

        return static::query()->where('language_id', $languageId)
            ->when($parent, fn (Builder $q) => $q->where('parent_id', $parent->id), fn (Builder $q) => $q->whereNull('parent_id'));
    }

    public function searchableText(): array
    {
        return [$this->title, $this->summary, $this->syntax, static::plainText($this->body_html)];
    }

    public function group(): BelongsTo
    {
        return $this->belongsTo(ReferenceGroup::class, 'group_id');
    }

    /** Atributning ota tegi. */
    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    /** Tegning atributlari. */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->alphabetical();
    }

    /** Qollanbada teglar va atributlar ingliz alifbosi bo'yicha (foydalanuvchi so'rovi 2026-12-02). */
    public function scopeAlphabetical(Builder $query): Builder
    {
        return $query->orderByRaw($this->qualifyColumn('slug').' COLLATE "C"')->orderBy($this->qualifyColumn('id'));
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
