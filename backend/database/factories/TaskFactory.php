<?php

namespace Database\Factories;

use App\Models\Language;
use App\Models\Task;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Task> */
class TaskFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'language_id' => Language::factory(),
            'title' => fake()->unique()->sentence(3),
            'difficulty' => 'ansat',
            'body_html' => '<p>'.fake()->paragraph().'</p>',
            'solution_html' => '<p>'.fake()->sentence().'</p>',
        ];
    }
}
