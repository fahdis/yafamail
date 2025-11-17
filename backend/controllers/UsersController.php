<?php
/**
 * Users Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\User;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class UsersController
{
    /**
     * Get all users
     */
    public static function index(): void
    {
        // Verify authentication
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $search = $_GET['search'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, production_id, master_access, status, first_name, last_name, email, avatar_name, created_by, last_updated_by, created_date AS created, last_updated_date AS updated 
                    FROM admin.users";
            $params = [];

            if ($search) {
                $sql .= " WHERE (first_name ILIKE :search OR last_name ILIKE :search OR email ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            $sql .= " ORDER BY created_date DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $users = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM admin.users";
            if ($search) {
                $countSql .= " WHERE (first_name ILIKE :search OR last_name ILIKE :search OR email ILIKE :search)";
            }
            $total = Database::queryFirst($countSql, $search ? ['search' => "%{$search}%"] : [], 'system')['count'] ?? 0;

            Response::paginated($users, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch users: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get user by ID
     */
    public static function show(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('User ID is required', 400);
            return;
        }

        try {
            $user = User::findById((int)$id);
            if (!$user) {
                Response::error('User not found', 404);
                return;
            }

            Response::success($user->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch user: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new user
     */
    public static function create(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['email', 'password', 'first_name', 'last_name'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
            Response::error('Invalid email format', 400);
            return;
        }

        try {
            // Check if user already exists
            $existing = User::findByEmail($input['email']);
            if ($existing) {
                Response::error('User with this email already exists', 409);
                return;
            }

            // Create user
            $hashedPassword = password_hash($input['password'], PASSWORD_DEFAULT);
            $status = $input['status'] ?? 'Inactivated';
            $masterAccess = $input['master_access'] ?? 'Disabled';
            $productionId = $input['production_id'] ?? null;

            $sql = "INSERT INTO admin.users (email, password, first_name, last_name, status, master_access, production_id, avatar_name, created_by, last_updated_by, created_date, last_updated_date)
                    VALUES (:email, :password, :first_name, :last_name, :status, :master_access, :production_id, :avatar_name, :created_by, :last_updated_by, CURRENT_DATE, CURRENT_DATE)
                    RETURNING id, email, first_name, last_name, status, master_access, production_id, avatar_name, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $params = [
                'email' => $input['email'],
                'password' => $hashedPassword,
                'first_name' => $input['first_name'],
                'last_name' => $input['last_name'],
                'status' => $status,
                'master_access' => $masterAccess,
                'production_id' => $productionId,
                'avatar_name' => $input['avatar_name'] ?? 'default.png',
                'created_by' => $auth['email'] ?? 'system',
                'last_updated_by' => $auth['email'] ?? 'system',
            ];

            $user = Database::queryFirst($sql, $params, 'system');

            Response::success($user, 'User created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create user: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update user
     */
    public static function update(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('User ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $user = User::findById((int)$id);
            if (!$user) {
                Response::error('User not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            if (isset($input['first_name'])) {
                $updates[] = 'first_name = :first_name';
                $params['first_name'] = $input['first_name'];
            }
            if (isset($input['last_name'])) {
                $updates[] = 'last_name = :last_name';
                $params['last_name'] = $input['last_name'];
            }
            if (isset($input['email'])) {
                if (!filter_var($input['email'], FILTER_VALIDATE_EMAIL)) {
                    Response::error('Invalid email format', 400);
                    return;
                }
                $updates[] = 'email = :email';
                $params['email'] = $input['email'];
            }
            if (isset($input['status'])) {
                $updates[] = 'status = :status';
                $params['status'] = $input['status'];
            }
            if (isset($input['master_access'])) {
                $updates[] = 'master_access = :master_access';
                $params['master_access'] = $input['master_access'];
            }
            if (isset($input['password'])) {
                $updates[] = 'password = :password';
                $params['password'] = password_hash($input['password'], PASSWORD_DEFAULT);
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'last_updated_by = :last_updated_by';
            $updates[] = 'last_updated_date = CURRENT_DATE';
            $params['last_updated_by'] = $auth['email'] ?? 'system';
            $sql = "UPDATE admin.users SET " . implode(', ', $updates) . " WHERE id = :id RETURNING id, email, first_name, last_name, status, master_access, production_id, avatar_name, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'User updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update user: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete user
     */
    public static function delete(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('User ID is required', 400);
            return;
        }

        try {
            $user = User::findById((int)$id);
            if (!$user) {
                Response::error('User not found', 404);
                return;
            }

            // Prevent deleting yourself
            if ($user->getId() === $auth['user_id']) {
                Response::error('Cannot delete your own account', 400);
                return;
            }

            $sql = "DELETE FROM admin.users WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'User deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete user: ' . $e->getMessage(), 500);
        }
    }
}

