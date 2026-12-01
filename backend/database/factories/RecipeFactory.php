<?php

namespace Database\Factories;

use App\Models\Language;
use App\Models\Recipe;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Recipe> */
class RecipeFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'language_id' => Language::factory(),
            'title' => fake()->unique()->sentence(4),
            'body_html' => '<p>'.fake()->paragraph().'</p>',
        ];
    }
}
