<?php
/**
 * Database Configuration
 * Maintains compatibility with existing winblue database structure
 */

return [
    'system' => [
        'driver' => 'pgsql',
        'host' => $_ENV['DB_SYSTEM_HOST'] ?? 'localhost',
        'port' => $_ENV['DB_SYSTEM_PORT'] ?? '5432',
        'database' => $_ENV['DB_SYSTEM_NAME'] ?? 'system1',
        'username' => $_ENV['DB_SYSTEM_USER'] ?? 'admin',
        'password' => $_ENV['DB_SYSTEM_PASSWORD'] ?? '',
        'charset' => 'utf8',
        'options' => [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ],
    ],
    'clients' => [
        'driver' => 'pgsql',
        'host' => $_ENV['DB_CLIENTS_HOST'] ?? 'localhost',
        'port' => $_ENV['DB_CLIENTS_PORT'] ?? '5432',
        'database' => $_ENV['DB_CLIENTS_NAME'] ?? 'ir_clients1',
        'username' => $_ENV['DB_CLIENTS_USER'] ?? 'admin',
        'password' => $_ENV['DB_CLIENTS_PASSWORD'] ?? '',
        'charset' => 'utf8',
        'options' => [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ],
    ],
];

