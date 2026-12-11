<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Model;

final class ServiceRequest extends Model
{
    protected $fillable = [
        'reference', 'type', 'status', 'contact_name', 'email',
        'phone', 'locale', 'message', 'metadata',
    ];

    protected function casts(): array
    {
        return ['metadata' => 'array'];
    }
}
