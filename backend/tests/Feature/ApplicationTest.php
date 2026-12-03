<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ApplicationTest extends TestCase
{
    use RefreshDatabase;

    private function application(array $overrides = []): array
    {
        return array_merge([
            'company' => 'Example GmbH', 'position' => 'Ausbildung Developer',
            'location' => 'Berlin', 'status' => 'Applied',
            'job_url' => 'https://example.com/jobs/1', 'applied_on' => '2026-11-10',
            'follow_up_on' => '2026-11-17', 'notes' => 'Prepare a German introduction.',
        ], $overrides);
    }

    public function test_application_lifecycle_persists_edits_and_deletes(): void
    {
        $this->getJson('/api/applications')->assertOk()->assertExactJson(['data' => []]);
        $id = $this->postJson('/api/applications', $this->application())
            ->assertCreated()->assertJsonPath('data.applied_on', '2026-11-10')->json('data.id');
        $this->assertDatabaseHas('job_applications', ['id' => $id, 'company' => 'Example GmbH']);
        $this->getJson('/api/applications')->assertJsonCount(1, 'data');
        $this->putJson("/api/applications/$id", $this->application(['status' => 'Interview', 'notes' => 'Interview on Monday.']))
            ->assertOk()->assertJsonPath('data.status', 'Interview');
        $this->getJson("/api/applications/$id")->assertOk()->assertJsonPath('data.notes', 'Interview on Monday.');
        $this->deleteJson("/api/applications/$id")->assertNoContent();
        $this->assertDatabaseMissing('job_applications', ['id' => $id]);
        $this->getJson("/api/applications/$id")->assertNotFound();
    }

    public function test_invalid_fields_are_rejected_without_writing_data(): void
    {
        $this->postJson('/api/applications', $this->application([
            'company' => ' ', 'position' => '', 'status' => 'Unknown',
            'job_url' => 'javascript:alert(1)', 'applied_on' => 'not-a-date', 'notes' => str_repeat('a', 5001),
        ]))->assertUnprocessable()->assertJsonValidationErrors(['company', 'position', 'status', 'job_url', 'applied_on', 'notes']);
        $this->assertDatabaseCount('job_applications', 0);
    }

    public function test_optional_fields_can_be_cleared_and_unknown_fields_are_ignored(): void
    {
        $id = $this->postJson('/api/applications', $this->application(['id' => 500]))->assertCreated()->json('data.id');
        $this->assertNotEquals(500, $id);
        $this->putJson("/api/applications/$id", $this->application([
            'location' => null, 'job_url' => null, 'notes' => null, 'applied_on' => null, 'follow_up_on' => null,
        ]))->assertOk()->assertJsonPath('data.applied_on', null)->assertJsonPath('data.notes', null);
    }

    public function test_unknown_update_and_delete_return_not_found(): void
    {
        $this->putJson('/api/applications/9999', $this->application())->assertNotFound();
        $this->deleteJson('/api/applications/9999')->assertNotFound();
    }

    public function test_demo_seeder_can_run_twice_without_duplicates(): void
    {
        $this->seed();
        $this->seed();
        $this->assertDatabaseCount('job_applications', 4);
    }
}
