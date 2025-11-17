<?php
/**
 * CORS Configuration for Angular Frontend
 */

return [
    'allowed_origins' => [
        $_ENV['FRONTEND_URL'] ?? 'http://localhost:4200',
        'http://localhost:4200',
        'http://127.0.0.1:4200',
        'http://localhost:61976',
        'http://127.0.0.1:61976',
    ],
    'allowed_methods' => ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    'allowed_headers' => [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
    ],
    'exposed_headers' => [],
    'max_age' => 3600,
    'supports_credentials' => true,
];

