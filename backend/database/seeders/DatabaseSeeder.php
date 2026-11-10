<?php

namespace Database\Seeders;

use App\Models\JobApplication;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Fictional examples only. firstOrCreate keeps repeated demo seeding safe.
        foreach ([
            ['company' => 'Demo: RheinCode', 'position' => 'Ausbildung Fachinformatiker Anwendungsentwicklung', 'location' => 'Cologne', 'status' => 'Applied', 'notes' => 'Fictional example. Prepare a short introduction in German.'],
            ['company' => 'Demo: Elbe Digital', 'position' => 'Ausbildung Software Development', 'location' => 'Hamburg', 'status' => 'Interview', 'notes' => 'Fictional example. Practise explaining this project.'],
            ['company' => 'Demo: Spree Systems', 'position' => 'Junior Web Developer', 'location' => 'Berlin', 'status' => 'To apply', 'notes' => 'Fictional example. Review the requirements before applying.'],
            ['company' => 'Demo: Atlas Web', 'position' => 'Frontend Internship', 'location' => 'Remote', 'status' => 'Rejected', 'notes' => 'Fictional example. Keep learning and continue applying.'],
        ] as $index => $example) {
            JobApplication::firstOrCreate(['company' => $example['company']], $example + [
                'applied_on' => $example['status'] === 'To apply' ? null : now()->subDays(6 + $index)->toDateString(),
                'follow_up_on' => in_array($example['status'], ['Applied', 'Interview']) ? now()->addDays($index + 1)->toDateString() : null,
            ]);
        }
    }
}
