<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Language;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Course> */
class CourseFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'language_id' => Language::factory(),
            'title' => fake()->unique()->sentence(3),
            'is_published' => true,
        ];
    }
}
