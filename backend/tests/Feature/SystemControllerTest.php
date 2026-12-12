<?php

namespace Tests\Feature;

use Tests\TestCase;

final class SystemControllerTest extends TestCase
{
    public function test_health_endpoint_reports_service_and_requested_locale(): void
    {
        $this->getJson('/api/v1/health?locale=ar')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('api_version', 'v1')
            ->assertJsonPath('locale', 'ar');
    }

    public function test_meta_endpoint_resolves_arabic_direction_and_safe_default(): void
    {
        $this->getJson('/api/v1/meta?locale=ar')
            ->assertOk()
            ->assertJsonPath('locale', 'ar')
            ->assertJsonPath('direction', 'rtl')
            ->assertJsonPath('supported_locales', ['en', 'ar']);

        $this->getJson('/api/v1/meta?locale=fr')
            ->assertOk()
            ->assertJsonPath('locale', 'en')
            ->assertJsonPath('direction', 'ltr');
    }
}
