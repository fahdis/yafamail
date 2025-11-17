<?php
/**
 * Simple Router for API endpoints
 */

namespace Yafamail\Backend\Utils;

class Router
{
    private static array $routes = [];

    /**
     * Register a route
     */
    public static function register(string $method, string $path, callable $handler): void
    {
        self::$routes[] = [
            'method' => strtoupper($method),
            'path' => $path,
            'handler' => $handler,
        ];
    }

    /**
     * Handle request
     */
    public static function handle(): void
    {
        $method = $_SERVER['REQUEST_METHOD'];
        $path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        
        // Remove /api/v1 prefix if present
        $path = preg_replace('#^/api/v1#', '', $path);
        $path = trim($path, '/');

        foreach (self::$routes as $route) {
            if ($route['method'] === $method && self::matchPath($route['path'], $path)) {
                call_user_func($route['handler']);
                return;
            }
        }

        // 404 Not Found
        Response::error('Route not found', 404);
    }

    /**
     * Match route path with request path
     */
    private static function matchPath(string $routePath, string $requestPath): bool
    {
        // Simple exact match for now
        // Can be extended to support parameters like /users/:id
        return $routePath === $requestPath;
    }
}

