<?php

namespace App\Models;

use App\Models\Concerns\HasContentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Page extends Model
{
    use HasContentStatus, HasFactory;

    protected $guarded = ['id', 'search_text'];

    public function searchableText(): array
    {
        return [$this->title, static::plainText($this->body_html)];
    }
}
