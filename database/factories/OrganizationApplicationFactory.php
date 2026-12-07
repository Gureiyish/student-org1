<?php

namespace Database\Factories;

use App\Models\OrganizationApplication;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrganizationApplication>
 */
class OrganizationApplicationFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'name' => fake()->company().' Student Club',
            'acronym' => strtoupper(fake()->lexify('???')),
            'type' => 'new',
            'category' => 'academic',
            'description' => fake()->paragraph(),
            'mission_statement' => fake()->paragraph(),
            'status' => 'draft',
            'faculty_advisor_name' => fake()->name(),
            'faculty_advisor_email' => fake()->safeEmail(),
            'faculty_advisor_department' => 'Academic Affairs',
            'faculty_advisor_confirmed' => true,
            'constitution_bylaws' => 'Article III: The organization will not discriminate on any basis.',
            'has_non_discrimination_clause' => true,
        ];
    }
}
