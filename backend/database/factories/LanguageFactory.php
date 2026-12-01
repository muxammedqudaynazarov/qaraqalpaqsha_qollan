<?php

namespace Database\Factories;

use App\Models\Language;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Language> */
class LanguageFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'slug' => fake()->unique()->slug(2),
            'name' => fake()->unique()->word(),
            'short_description' => fake()->sentence(),
            'is_published' => true,
        ];
    }
}
