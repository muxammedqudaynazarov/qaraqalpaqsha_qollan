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

class Lesson extends Model
{
    use HasAuthors, HasContentStatus, HasContributions, HasFactory;

    protected $guarded = ['id', 'search_text'];

    protected $casts = ['keywords' => KeywordList::class];

    protected function slugScope(): Builder
    {
        return static::query()->where('course_id', $this->course_id);
    }

    public function searchableText(): array
    {
        return [$this->title, $this->summary, static::plainText($this->body_html)];
    }

    public function course(): BelongsTo
    {
        return $this->belongsTo(Course::class);
    }
}
