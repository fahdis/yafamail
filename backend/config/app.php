<?php
/**
 * Application Configuration
 */

return [
    'name' => 'Yafamail',
    'version' => '1.0.0',
    'env' => $_ENV['APP_ENV'] ?? 'production',
    'debug' => ($_ENV['APP_DEBUG'] ?? 'false') === 'true',
    'timezone' => 'UTC',
    'locale' => 'en',
    'url' => $_ENV['APP_URL'] ?? 'http://localhost',
    'api_version' => 'v1',
    'jwt' => [
        'secret' => $_ENV['JWT_SECRET'] ?? 'your-secret-key-change-in-production',
        'algorithm' => 'HS256',
        'expiration' => 86400, // 24 hours
    ],
];

