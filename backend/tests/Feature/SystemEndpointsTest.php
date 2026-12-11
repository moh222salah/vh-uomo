<?php

namespace Tests\Feature;

use Tests\TestCase;

final class SystemEndpointsTest extends TestCase
{
    public function test_health_endpoint_returns_api_status(): void
    {
        $this->getJson('/api/v1/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('api_version', 'v1');
    }

    public function test_metadata_endpoint_resolves_arabic_direction(): void
    {
        $this->getJson('/api/v1/meta?locale=ar')
            ->assertOk()
            ->assertJsonPath('locale', 'ar')
            ->assertJsonPath('direction', 'rtl')
            ->assertJsonPath('supported_locales', ['en', 'ar']);
    }

    public function test_metadata_endpoint_resolves_english_direction(): void
    {
        $this->getJson('/api/v1/meta?locale=en')
            ->assertOk()
            ->assertJsonPath('locale', 'en')
            ->assertJsonPath('direction', 'ltr');
    }
}
