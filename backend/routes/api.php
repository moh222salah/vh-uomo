<?php

use App\\Http\\Controllers\\Api\\V1\\ServiceRequestController;
use App\\Http\\Controllers\\Api\\V1\\SystemController;
use Illuminate\\Support\\Facades\\Route;

Route::prefix('v1')->group(function (): void {
    Route::get('/health', [SystemController::class, 'health'])->name('api.v1.health');
    Route::get('/meta', [SystemController::class, 'meta'])->name('api.v1.meta');
    Route::post('/requests', [ServiceRequestController::class, 'store'])
        ->middleware('throttle:10,1')
        ->name('api.v1/requests.store');
});
