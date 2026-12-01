<?php

namespace App\Services\Search;

final readonly class SearchResult
{
    public function __construct(
        public string $type,
        public string $title,
        public string $snippet,
        public string $path,
        public float $score = 0.0,
    ) {}

    /** @return array{type: string, title: string, snippet: string, path: string} */
    public function toArray(): array
    {
        return [
            'type' => $this->type,
            'title' => $this->title,
            'snippet' => $this->snippet,
            'path' => $this->path,
        ];
    }
}
