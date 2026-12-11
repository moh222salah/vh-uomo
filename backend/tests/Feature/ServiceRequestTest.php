<?php

namespace Tests\\Feature;

use Illuminate\\Foundation\\Testing\\RefreshDatabase;
use Tests\\TestCase;

final class ServiceRequestTest extends TestCase
{
    use RefreshDatabase;

    public function test_valid_request_is_persisted_and_returns_reference(): void
    {
        $response = $this->postJson('/api/v1/requests', [
            'type' => 'atelier_appointment',
            'contact_name' => 'Test Customer',
            'email' => 'customer@example.com',
            'phone' => '+201000000000',
            'locale' => 'en',
            'message' => 'Please contact me.',
            'metadata' => ['source' => 'website'],
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'new')
            ->assertJsonStructure(['data' => ['reference', 'status', 'created_at']]);

        $this->assertDatabaseHas('service_requests', [
            'contact_name' => 'Test Customer',
            'type' => 'atelier_appointment',
            'locale' => 'en',
        ]);
    }

    public function test_unknown_request_type_is_rejected(): void
    {
        $this->postJson('/api/v1/requests', [
            'type' => 'not_supported',
            'contact_name' => 'Test Customer',
            'phone' => '+201000000000',
            'locale' => 'ar',
        ])->assertUnprocessable()->assertJsonValidationErrors('type');
    }
}
