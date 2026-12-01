<?php

namespace Database\Factories\Concerns;

use App\Enums\ContentStatus;

trait PublishesContent
{
    public function published(): static
    {
        return $this->state(fn () => [
            'status' => ContentStatus::Published,
            'published_at' => now()->subHour(),
        ]);
    }
}
