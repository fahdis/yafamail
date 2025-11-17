<?php
/**
 * Servers Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\MtaServer;
use Yafamail\Backend\Models\SmtpServer;
use Yafamail\Backend\Models\ManagementServer;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class ServersController
{
    /**
     * Get all MTA servers
     */
    public static function mtaServers(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, provider_id, provider_name, name, host_name, main_ip, ssh_username, ssh_port, status, created_date, last_updated_date 
                    FROM admin.mta_servers";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR host_name ILIKE :search OR main_ip ILIKE :search OR provider_name ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY created_date DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $servers = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM admin.mta_servers";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($servers, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch MTA servers: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get MTA server by ID
     */
    public static function mtaServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = MtaServer::findById((int)$id);
            if (!$server) {
                Response::error('Server not found', 404);
                return;
            }

            Response::success($server->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new MTA server
     */
    public static function createMtaServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name', 'host', 'username', 'password'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            $name = $input['name'];
            $host = $input['host'];
            $port = (int)($input['port'] ?? 22);
            $username = $input['username'];
            $password = $input['password'];
            $providerId = isset($input['provider_id']) ? (int)$input['provider_id'] : null;
            $providerName = $input['provider_name'] ?? '';
            $status = $input['status'] ?? 'Inactivated';

            $sql = "INSERT INTO admin.mta_servers (name, host, port, username, password, provider_id, provider_name, status, created, updated)
                    VALUES (:name, :host, :port, :username, :password, :provider_id, :provider_name, :status, NOW(), NOW())
                    RETURNING id, name, host, port, username, provider_id, provider_name, status, created, updated";

            $params = [
                'name' => $name,
                'host' => $host,
                'port' => $port,
                'username' => $username,
                'password' => $password,
                'provider_id' => $providerId,
                'provider_name' => $providerName,
                'status' => $status,
            ];

            $server = Database::queryFirst($sql, $params, 'system');

            Response::success($server, 'MTA server created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create MTA server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update MTA server
     */
    public static function updateMtaServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $server = MtaServer::findById((int)$id);
            if (!$server) {
                Response::error('Server not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            if (isset($input['name'])) {
                $updates[] = 'name = :name';
                $params['name'] = $input['name'];
            }
            if (isset($input['host'])) {
                $updates[] = 'host = :host';
                $params['host'] = $input['host'];
            }
            if (isset($input['port'])) {
                $updates[] = 'port = :port';
                $params['port'] = (int)$input['port'];
            }
            if (isset($input['username'])) {
                $updates[] = 'username = :username';
                $params['username'] = $input['username'];
            }
            if (isset($input['password'])) {
                $updates[] = 'password = :password';
                $params['password'] = $input['password'];
            }
            if (isset($input['status'])) {
                $updates[] = 'status = :status';
                $params['status'] = $input['status'];
            }
            if (isset($input['provider_id'])) {
                $updates[] = 'provider_id = :provider_id';
                $params['provider_id'] = $input['provider_id'];
            }
            if (isset($input['provider_name'])) {
                $updates[] = 'provider_name = :provider_name';
                $params['provider_name'] = $input['provider_name'];
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'updated = NOW()';
            $sql = "UPDATE admin.mta_servers SET " . implode(', ', $updates) . " WHERE id = :id RETURNING id, name, host, port, username, provider_id, provider_name, status, created, updated";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'MTA server updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update MTA server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete MTA server
     */
    public static function deleteMtaServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = MtaServer::findById((int)$id);
            if (!$server) {
                Response::error('Server not found', 404);
                return;
            }

            $sql = "DELETE FROM admin.mta_servers WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'MTA server deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete MTA server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get server statistics
     */
    public static function stats(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $mtaTotal = Database::count('admin.mta_servers', '', [], 'system');
            $mtaActive = Database::count('admin.mta_servers', 'status = ?', ['Activated'], 'system');
            $smtpTotal = Database::count('admin.smtp_servers', '', [], 'system');
            $smtpActive = Database::count('admin.smtp_servers', 'status = ?', ['Activated'], 'system');
            $mgmtTotal = Database::count('admin.management_servers', '', [], 'system');
            $mgmtActive = Database::count('admin.management_servers', 'status = ?', ['Activated'], 'system');

            Response::success([
                'mta' => [
                    'total' => $mtaTotal,
                    'active' => $mtaActive,
                    'inactive' => $mtaTotal - $mtaActive,
                ],
                'smtp' => [
                    'total' => $smtpTotal,
                    'active' => $smtpActive,
                    'inactive' => $smtpTotal - $smtpActive,
                ],
                'management' => [
                    'total' => $mgmtTotal,
                    'active' => $mgmtActive,
                    'inactive' => $mgmtTotal - $mgmtActive,
                ],
            ]);

        } catch (\Exception $e) {
            Response::error('Failed to fetch server statistics: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get all SMTP servers
     */
    public static function smtpServers(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, provider_id, provider_name, name, host_name, encryption_type, smtp_port, users_count, status, expiration_date, created_by, last_updated_by, created_date AS created, last_updated_date AS updated 
                    FROM admin.smtp_servers";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR host_name ILIKE :search OR provider_name ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY created_date DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $servers = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM admin.smtp_servers";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($servers, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch SMTP servers: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get SMTP server by ID
     */
    public static function smtpServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = SmtpServer::findById((int)$id);
            if (!$server) {
                Response::error('SMTP server not found', 404);
                return;
            }

            Response::success($server->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch SMTP server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new SMTP server
     */
    public static function createSmtpServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name', 'provider_id', 'provider_name'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            $sql = "INSERT INTO admin.smtp_servers 
                    (name, provider_id, provider_name, host_name, encryption_type, smtp_port, users_count, expiration_date, status, created_by, last_updated_by, created_date, last_updated_date)
                    VALUES (:name, :provider_id, :provider_name, :host_name, :encryption_type, :smtp_port, :users_count, :expiration_date, :status, :created_by, :last_updated_by, CURRENT_DATE, CURRENT_DATE)
                    RETURNING id, provider_id, provider_name, name, host_name, encryption_type, smtp_port, users_count, status, expiration_date, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $params = [
                'name' => $input['name'],
                'provider_id' => (int)$input['provider_id'],
                'provider_name' => $input['provider_name'],
                'host_name' => $input['host_name'] ?? null,
                'encryption_type' => $input['encryption_type'] ?? 'TLS',
                'smtp_port' => (int)($input['smtp_port'] ?? 587),
                'users_count' => (int)($input['users_count'] ?? 0),
                'expiration_date' => $input['expiration_date'] ?? null,
                'status' => $input['status'] ?? 'Inactivated',
                'created_by' => $auth['email'] ?? 'system',
                'last_updated_by' => $auth['email'] ?? 'system',
            ];

            $server = Database::queryFirst($sql, $params, 'system');

            Response::success($server, 'SMTP server created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create SMTP server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update SMTP server
     */
    public static function updateSmtpServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $server = SmtpServer::findById((int)$id);
            if (!$server) {
                Response::error('SMTP server not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            $fields = ['name', 'provider_id', 'provider_name', 'host_name', 'encryption_type', 'smtp_port', 'users_count', 'expiration_date', 'status'];
            foreach ($fields as $field) {
                if (isset($input[$field])) {
                    if ($field === 'provider_id' || $field === 'smtp_port' || $field === 'users_count') {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = (int)$input[$field];
                    } else {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = $input[$field];
                    }
                }
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'last_updated_by = :last_updated_by';
            $updates[] = 'last_updated_date = CURRENT_DATE';
            $params['last_updated_by'] = $auth['email'] ?? 'system';
            $sql = "UPDATE admin.smtp_servers SET " . implode(', ', $updates) . 
                   " WHERE id = :id RETURNING id, provider_id, provider_name, name, host_name, encryption_type, smtp_port, users_count, status, expiration_date, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'SMTP server updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update SMTP server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete SMTP server
     */
    public static function deleteSmtpServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = SmtpServer::findById((int)$id);
            if (!$server) {
                Response::error('SMTP server not found', 404);
                return;
            }

            $sql = "DELETE FROM admin.smtp_servers WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'SMTP server deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete SMTP server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get all Management servers
     */
    public static function managementServers(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $search = $_GET['search'] ?? '';
            $status = $_GET['status'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, provider_id, provider_name, name, host_name, main_ip, ssh_login_type, 
                           ssh_username, ssh_port, status, expiration_date, created_date, last_updated_date
                    FROM admin.management_servers";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR host_name ILIKE :search OR main_ip ILIKE :search OR provider_name ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY created_date DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $servers = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM admin.management_servers";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($servers, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch Management servers: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get Management server by ID
     */
    public static function managementServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = ManagementServer::findById((int)$id);
            if (!$server) {
                Response::error('Management server not found', 404);
                return;
            }

            Response::success($server->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch Management server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new Management server
     */
    public static function createManagementServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name', 'provider_id', 'provider_name', 'main_ip', 'ssh_username'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            $sql = "INSERT INTO admin.management_servers 
                    (name, provider_id, provider_name, host_name, main_ip, ssh_login_type, ssh_username, 
                     ssh_password, ssh_pem_content, ssh_passphrase, ssh_port, expiration_date, status, 
                     created_by, created_date, last_updated_date)
                    VALUES (:name, :provider_id, :provider_name, :host_name, :main_ip, :ssh_login_type, :ssh_username,
                            :ssh_password, :ssh_pem_content, :ssh_passphrase, :ssh_port, :expiration_date, :status,
                            :created_by, CURRENT_DATE, CURRENT_DATE)
                    RETURNING id, name, provider_id, provider_name, host_name, main_ip, ssh_login_type, 
                              ssh_username, ssh_port, status, expiration_date, created_date, last_updated_date";

            $params = [
                'name' => $input['name'],
                'provider_id' => (int)$input['provider_id'],
                'provider_name' => $input['provider_name'],
                'host_name' => $input['host_name'] ?? null,
                'main_ip' => $input['main_ip'],
                'ssh_login_type' => $input['ssh_login_type'] ?? 'password',
                'ssh_username' => $input['ssh_username'],
                'ssh_password' => $input['ssh_password'] ?? null,
                'ssh_pem_content' => $input['ssh_pem_content'] ?? null,
                'ssh_passphrase' => $input['ssh_passphrase'] ?? null,
                'ssh_port' => (int)($input['ssh_port'] ?? 22),
                'expiration_date' => $input['expiration_date'] ?? null,
                'status' => $input['status'] ?? 'Inactivated',
                'created_by' => $auth['user_id'] ?? null,
            ];

            $server = Database::queryFirst($sql, $params, 'system');

            Response::success($server, 'Management server created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create Management server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update Management server
     */
    public static function updateManagementServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $server = ManagementServer::findById((int)$id);
            if (!$server) {
                Response::error('Management server not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            $fields = ['name', 'provider_id', 'provider_name', 'host_name', 'main_ip', 'ssh_login_type', 
                      'ssh_username', 'ssh_password', 'ssh_pem_content', 'ssh_passphrase', 'ssh_port', 
                      'expiration_date', 'status'];
            foreach ($fields as $field) {
                if (isset($input[$field])) {
                    if ($field === 'provider_id' || $field === 'ssh_port') {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = (int)$input[$field];
                    } else {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = $input[$field];
                    }
                }
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'last_updated_by = :last_updated_by';
            $updates[] = 'last_updated_date = CURRENT_DATE';
            $params['last_updated_by'] = $auth['user_id'] ?? null;

            $sql = "UPDATE admin.management_servers SET " . implode(', ', $updates) . 
                   " WHERE id = :id RETURNING id, name, provider_id, provider_name, host_name, main_ip, 
                    ssh_login_type, ssh_username, ssh_port, status, expiration_date, created_date, last_updated_date";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'Management server updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update Management server: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete Management server
     */
    public static function deleteManagementServer(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        if (!$id) {
            Response::error('Server ID is required', 400);
            return;
        }

        try {
            $server = ManagementServer::findById((int)$id);
            if (!$server) {
                Response::error('Management server not found', 404);
                return;
            }

            $sql = "DELETE FROM admin.management_servers WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'Management server deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete Management server: ' . $e->getMessage(), 500);
        }
    }
}

