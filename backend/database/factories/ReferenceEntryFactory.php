<?php

namespace Database\Factories;

use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use Database\Factories\Concerns\PublishesContent;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<ReferenceEntry> */
class ReferenceEntryFactory extends Factory
{
    use PublishesContent;

    public function definition(): array
    {
        return [
            'group_id' => ReferenceGroup::factory(),
            'title' => fake()->unique()->word(),
            'summary' => fake()->sentence(),
            'body_html' => '<p>'.fake()->paragraph().'</p>',
        ];
    }
}
