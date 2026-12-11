<?php

namespace App\Http\Controllers\Api\V1;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class SystemController
{
    private function locale(Request $request): string
    {
        $requested = $request->query('locale', $request->header('Accept-Language', 'en'));
        $locale = strtolower(substr((string) $requested, 0, 2));

        return in_array($locale, ['ar', 'en'], true) ? $locale : 'en';
    }

    public function health(Request $request): JsonResponse
    {
        return response()->json([
            'status' => 'ok',
            'service' => config('app.name', 'Project API'),
            'api_version' => 'v1',
            'locale' => $this->locale($request),
            'timestamp' => now()->toISOString(),
        ]);
    }

    public function meta(Request $request): JsonResponse
    {
        $locale = $this->locale($request);

        return response()->json([
            'locale' => $locale,
            'direction' => $locale === 'ar' ? 'rtl' : 'ltr',
            'supported_locales' => ['en', 'ar'],
            'default_locale' => 'en',
            'content_localization' => 'localized-fields-required',
        ]);
    }
}
