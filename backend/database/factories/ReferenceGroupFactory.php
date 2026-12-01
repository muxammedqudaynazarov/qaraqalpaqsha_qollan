<?php

namespace Database\Factories;

use App\Models\ReferenceGroup;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ReferenceGroup> */
class ReferenceGroupFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'language_id' => \App\Models\Language::factory(),
            'title' => fake()->unique()->words(2, true),
        ];
    }
}
