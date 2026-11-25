<?php

namespace Database\Seeders;

use App\Models\Opening;
use Illuminate\Database\Seeder;

/**
 * Two example roles, hidden: they show the admin what a role looks like
 * without putting made-up jobs on the live site. Edit and switch one on.
 */
class OpeningSeeder extends Seeder
{
    public function run(): void
    {
        if (Opening::query()->exists()) {
            return;
        }

        Opening::query()->create([
            'title' => 'Content producer',
            'team' => 'Production',
            'type' => 'full_time',
            'location' => 'Mumbai · in the studio',
            'summary' => 'Plan and run shoots for brands and artists, from call sheet to final cut.',
            'description' => "You will plan shoots, book crews and talent, and stay on set until the last frame.\n\nYou have produced at least a few shoots end to end, you are calm when the light goes, and you care how the final thing looks.",
            'is_active' => false,
        ]);
        Opening::query()->create([
            'title' => 'Design intern',
            'team' => 'Brand',
            'type' => 'internship',
            'location' => 'Mumbai · in the studio',
            'summary' => 'Six months on identities, campaigns and social, alongside the founder.',
            'description' => "You will work on real briefs: logos, campaign visuals and content systems.\n\nShow us three things you made and why you made them that way.",
            'is_active' => false,
        ]);
    }
}
