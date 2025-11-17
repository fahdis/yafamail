<?php
/**
 * CORS Middleware
 */

namespace Yafamail\Backend\Middleware;

class CorsMiddleware
{
    private array $config;

    public function __construct()
    {
        $this->config = require __DIR__ . '/../config/cors.php';
    }

    public function handle(): void
    {
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        
        if (in_array($origin, $this->config['allowed_origins'])) {
            header("Access-Control-Allow-Origin: $origin");
        }
        
        header('Access-Control-Allow-Methods: ' . implode(', ', $this->config['allowed_methods']));
        header('Access-Control-Allow-Headers: ' . implode(', ', $this->config['allowed_headers']));
        header('Access-Control-Max-Age: ' . $this->config['max_age']);
        
        if ($this->config['supports_credentials']) {
            header('Access-Control-Allow-Credentials: true');
        }

        // Handle preflight requests
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit;
        }
    }
}

