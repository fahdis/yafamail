<?php
/**
 * Authentication Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\User;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Utils\JwtHelper;

class AuthController
{
    /**
     * Login endpoint
     */
    public static function login(): void
    {
        $input = json_decode(file_get_contents('php://input'), true);
        $email = $input['email'] ?? '';
        $password = $input['password'] ?? '';

        if (empty($email) || empty($password)) {
            Response::error('Email and password are required', 400);
            return;
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            Response::error('Invalid email format', 400);
            return;
        }

        $user = User::findByEmail($email);

        if (!$user || !password_verify($password, $user->getPassword())) {
            Response::error('Incorrect email or password', 401);
            return;
        }

        // Check if user is activated
        if ($user->getStatus() !== 'Activated') {
            Response::error('This user is inactivated', 403);
            return;
        }

        // Check if user has roles or master access
        if ($user->getMasterAccess() !== 'Enabled' && !$user->hasRoles()) {
            Response::error('This user has no role in this application', 403);
            return;
        }

        // Generate JWT token
        $token = JwtHelper::generate([
            'user_id' => $user->getId(),
            'email' => $user->getEmail(),
            'production_id' => $user->getProductionId(),
        ]);

        Response::success([
            'token' => $token,
            'user' => $user->toArray(),
        ], 'Login successful');
    }

    /**
     * Logout endpoint
     */
    public static function logout(): void
    {
        // In a stateless JWT system, logout is handled client-side
        // But we can add token blacklisting here if needed
        Response::success(null, 'Logout successful');
    }

    /**
     * Get current user endpoint
     */
    public static function me(): void
    {
        $headers = getallheaders();
        $authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

        if (empty($authHeader)) {
            Response::error('Unauthorized', 401);
            return;
        }

        if (preg_match('/Bearer\s+(.*)$/i', $authHeader, $matches)) {
            $token = $matches[1];
            $payload = JwtHelper::verify($token);

            if (!$payload || !isset($payload['user_id'])) {
                Response::error('Invalid token', 401);
                return;
            }

            $user = User::findById($payload['user_id']);
            if (!$user) {
                Response::error('User not found', 404);
                return;
            }

            Response::success(['user' => $user->toArray()]);
            return;
        }

        Response::error('Unauthorized', 401);
    }
}

