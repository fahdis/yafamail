<?php
/**
 * Standardized API Response Utility
 */

namespace Yafamail\Backend\Utils;

class Response
{
    /**
     * Send success response
     */
    public static function success($data = null, string $message = 'Success', int $code = 200): void
    {
        http_response_code($code);
        header('Content-Type: application/json');
        
        echo json_encode([
            'success' => true,
            'message' => $message,
            'data' => $data,
            'timestamp' => date('c'),
        ], JSON_PRETTY_PRINT);
        exit;
    }

    /**
     * Send error response
     */
    public static function error(string $message = 'Error', int $code = 400, $errors = null): void
    {
        http_response_code($code);
        header('Content-Type: application/json');
        
        $response = [
            'success' => false,
            'message' => $message,
            'timestamp' => date('c'),
        ];
        
        if ($errors !== null) {
            $response['errors'] = $errors;
        }
        
        echo json_encode($response, JSON_PRETTY_PRINT);
        exit;
    }

    /**
     * Send paginated response
     */
    public static function paginated($data, int $page, int $perPage, int $total): void
    {
        http_response_code(200);
        header('Content-Type: application/json');
        
        echo json_encode([
            'success' => true,
            'data' => $data,
            'pagination' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => ceil($total / $perPage),
            ],
            'timestamp' => date('c'),
        ], JSON_PRETTY_PRINT);
        exit;
    }
}

