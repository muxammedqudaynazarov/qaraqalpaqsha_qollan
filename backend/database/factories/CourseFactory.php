<?php

namespace Database\Factories;

use App\Models\Course;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Course> */
class CourseFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'language_id' => \App\Models\Language::factory(),
            'title' => fake()->unique()->sentence(3),
            'is_published' => true,
        ];
    }
}
