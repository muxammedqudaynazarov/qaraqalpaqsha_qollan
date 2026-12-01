<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Lesson;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Lesson> */
class LessonFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'title' => fake()->sentence(3),
            'summary' => fake()->sentence(),
            'body_html' => '<p>'.fake()->paragraph().'</p>',
            'position' => fake()->numberBetween(1, 50),
        ];
    }
}
