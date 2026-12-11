<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('service_requests', function (Blueprint $table): void {
            $table->id();
            $table->uuid('reference')->unique();
            $table->string('type', 48)->index();
            $table->string('status', 24)->default('new')->index();
            $table->string('contact_name', 160);
            $table->string('email', 190)->nullable()->index();
            $table->string('phone', 40);
            $table->string('locale', 2)->default('en');
            $table->text('message')->nullable();
            $table->jsonb('metadata')->default('{}');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('service_requests');
    }
};
