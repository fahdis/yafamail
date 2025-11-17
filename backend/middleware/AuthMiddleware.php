<?php
/**
 * Authentication Middleware
 */

namespace Yafamail\Backend\Middleware;

use Yafamail\Backend\Utils\Response;

class AuthMiddleware
{
    /**
     * Get all HTTP headers (polyfill for getallheaders)
     */
    private static function getAllHeaders(): array
    {
        if (function_exists('getallheaders')) {
            return getallheaders();
        }

        // Fallback for environments where getallheaders() is not available
        $headers = [];
        foreach ($_SERVER as $name => $value) {
            if (substr($name, 0, 5) == 'HTTP_') {
                $header = str_replace(' ', '-', ucwords(strtolower(str_replace('_', ' ', substr($name, 5)))));
                $headers[$header] = $value;
            }
        }
        return $headers;
    }

    /**
     * Verify JWT token from Authorization header
     */
    public static function verify(): ?array
    {
        $headers = self::getAllHeaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

        if (empty($authHeader)) {
            return null;
        }

        // Extract token from "Bearer <token>"
        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = $matches[1];
            return self::decodeToken($token);
        }

        return null;
    }

    /**
     * Decode JWT token (simplified - should use firebase/jwt in production)
     */
    private static function decodeToken(string $token): ?array
    {
        $config = require __DIR__ . '/../config/app.php';
        
        // For now, simple token validation
        // In production, use firebase/php-jwt library
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        // Decode payload (simplified - should verify signature)
        $payload = json_decode(base64_decode($parts[1]), true);
        
        if (!$payload || !isset($payload['user_id'])) {
            return null;
        }

        // Check expiration
        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }

    /**
     * Handle authentication check
     */
    public static function handle(): ?array
    {
        $payload = self::verify();
        
        if (!$payload) {
            Response::error('Unauthorized', 401);
            return null;
        }

        return $payload;
    }
}

