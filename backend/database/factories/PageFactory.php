<?php

namespace Database\Factories;

use App\Models\Page;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Page> */
class PageFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'title' => fake()->unique()->sentence(2),
            'body_html' => '<p>'.fake()->paragraph().'</p>',
        ];
    }
}
