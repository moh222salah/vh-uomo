# VH Uomo API

Laravel REST API foundation for the VH Uomo luxury commerce, atelier and membership platform.

## Stack
- PHP 8.3+
- Laravel 13
- Laravel Sanctum (first-party authentication integration to be enabled during the authenticated API phase)
- PostgreSQL
- REST API under `/api/v1`
- OpenAPI 3.1 contract: `../openapi/openapi.yaml`

## Local setup
1. Copy `.env.example` to `.env` and configure PostgreSQL.
2. Install dependencies with Composer.
3. Generate an application key: `php artisan key:generate`.
4. Start the API: `php artisan serve --host=127.0.0.1 --port=8000`.
5. Run tests: `php artisan test`.

Health: `GET /api/v1/health`  
Locale metadata: `GET /api/v1/meta?locale=ar`

## Migration safety
The existing Next.js application currently owns the live commerce domain logic and schema bootstrap. This Laravel service is intentionally additive. Do not point production writes at it until the schema inventory, migrations, pricing/stock/order parity, authentication, idempotency and rollback have been tested and approved. Never seed demo accounts into production.

## Current status
The system endpoints and their feature tests are scaffolded. Commerce endpoints are specified in the OpenAPI contract but are not yet implemented. Payment processing and transactional email remain disabled pending approved providers and credentials.
