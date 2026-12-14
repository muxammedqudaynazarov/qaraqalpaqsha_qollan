<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Models\Concerns\HasAuthors;
use App\Models\Concerns\HasContentStatus;
use App\Models\Concerns\HasContributions;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Recipe extends Model
{
    use HasAuthors, HasContentStatus, HasContributions, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['keywords' => KeywordList::class];

    public function searchableText(): array
    {
        return [$this->title, static::plainText($this->body_html)];
    }

    public function language(): BelongsTo
    {
        return $this->belongsTo(Language::class);
    }
}
