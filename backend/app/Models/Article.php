<?php

namespace App\Models;

use App\Casts\KeywordList;
use App\Models\Concerns\HasAuthors;
use App\Models\Concerns\HasContentStatus;
use App\Models\Concerns\HasContributions;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Article extends Model
{
    use HasAuthors, HasContentStatus, HasContributions, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['keywords' => KeywordList::class];

    public function searchableText(): array
    {
        return [$this->title, $this->excerpt, static::plainText($this->body_html)];
    }

    public function languages(): BelongsToMany
    {
        return $this->belongsToMany(Language::class);
    }

    public function cover(): BelongsTo
    {
        return $this->belongsTo(Media::class, 'cover_media_id');
    }
}
