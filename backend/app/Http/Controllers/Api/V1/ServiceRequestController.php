<?php

namespace App\\Http\\Controllers\\Api\\V1;

use App\\Models\\ServiceRequest;
use Illuminate\\Http\\JsonResponse;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Str;
use Illuminate\\Validation\\Rule;

final class ServiceRequestController
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'string', Rule::in(["atelier_appointment","product_inquiry","private_membership"])],
            'contact_name' => ['required', 'string', 'min:2', 'max:160'],
            'email' => ['nullable', 'email:rfc', 'max:190'],
            'phone' => ['required', 'string', 'min:7', 'max:40'],
            'locale' => ['required', Rule::in(['ar', 'en'])],
            'message' => ['nullable', 'string', 'max:5000'],
            'metadata' => ['sometimes', 'array'],
        ]);

        $record = ServiceRequest::query()->create([
            ...$validated,
            'reference' => (string) Str::uuid(),
            'status' => 'new',
            'metadata' => $validated['metadata'] ?? [],
        ]);

        return response()->json([
            'data' => [
                'reference' => $record->reference,
                'status' => $record->status,
                'created_at' => $record->created_at?->toISOString(),
            ],
        ], 201);
    }
}
