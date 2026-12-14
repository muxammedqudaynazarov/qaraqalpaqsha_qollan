<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Enums\Difficulty;
use App\Models\Concerns\HasAuthors;
use App\Models\Concerns\HasContentStatus;
use App\Models\Concerns\HasContributions;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Task extends Model
{
    use HasAuthors, HasContentStatus, HasContributions, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['difficulty' => Difficulty::class, 'keywords' => KeywordList::class];

    public function searchableText(): array
    {
        return [$this->title, static::plainText($this->body_html)];
    }

    public function language(): BelongsTo
    {
        return $this->belongsTo(Language::class);
    }
}
