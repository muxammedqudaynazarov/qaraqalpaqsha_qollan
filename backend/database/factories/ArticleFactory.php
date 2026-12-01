<?php

namespace Database\Factories;

use App\Models\Article;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Article> */
class ArticleFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'title' => fake()->unique()->sentence(4),
            'excerpt' => fake()->sentence(),
            'body_html' => '<p>'.fake()->paragraph().'</p>',
        ];
    }
}
