<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\V1\PageResource;
use App\Support\PublicContent;

class PageController extends Controller
{
    public function show(string $slug): PageResource
    {
        return new PageResource(PublicContent::pages()->where('slug', $slug)->firstOrFail());
    }
}
