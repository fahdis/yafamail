<?php
/**
 * Data Lists Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\DataList;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class DataListsController
{
    /**
     * Get all data lists
     */
    public static function index(): void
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
            $providerId = $_GET['provider_id'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, status, data_provider_id, data_provider_name, name, table_name, table_schema, 
                           isp_id, isp_name, total_count, encrypt_emails, created_date, last_updated_date
                    FROM lists.data_lists";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR table_name ILIKE :search OR data_provider_name ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if ($providerId) {
                $conditions[] = "data_provider_id = :provider_id";
                $params['provider_id'] = (int)$providerId;
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY created_date DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $lists = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM lists.data_lists";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($lists, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch data lists: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get data list by ID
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
            Response::error('Data list ID is required', 400);
            return;
        }

        try {
            $list = DataList::findById((int)$id);
            if (!$list) {
                Response::error('Data list not found', 404);
                return;
            }

            Response::success($list->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch data list: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new data list
     */
    public static function create(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name', 'data_provider_id', 'isp_id', 'table_name', 'table_schema'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            // Get provider name
            $provider = Database::queryFirst(
                "SELECT name FROM lists.data_providers WHERE id = :id",
                ['id' => (int)$input['data_provider_id']],
                'system'
            );

            if (!$provider) {
                Response::error('Data provider not found', 404);
                return;
            }

            // Get ISP name
            $isp = Database::queryFirst(
                "SELECT name FROM admin.isps WHERE id = :id",
                ['id' => (int)$input['isp_id']],
                'system'
            );

            if (!$isp) {
                Response::error('ISP not found', 404);
                return;
            }

            $sql = "INSERT INTO lists.data_lists 
                    (status, data_provider_id, data_provider_name, name, table_name, table_schema, 
                     isp_id, isp_name, total_count, encrypt_emails, created_by, created_date, last_updated_date)
                    VALUES (:status, :data_provider_id, :data_provider_name, :name, :table_name, :table_schema,
                            :isp_id, :isp_name, :total_count, :encrypt_emails, :created_by, CURRENT_DATE, CURRENT_DATE)
                    RETURNING id, status, data_provider_id, data_provider_name, name, table_name, table_schema,
                              isp_id, isp_name, total_count, encrypt_emails, created_date, last_updated_date";

            $params = [
                'status' => $input['status'] ?? 'Inactivated',
                'data_provider_id' => (int)$input['data_provider_id'],
                'data_provider_name' => $provider['name'],
                'name' => $input['name'],
                'table_name' => $input['table_name'],
                'table_schema' => $input['table_schema'],
                'isp_id' => (int)$input['isp_id'],
                'isp_name' => $isp['name'],
                'total_count' => isset($input['total_count']) ? (int)$input['total_count'] : null,
                'encrypt_emails' => $input['encrypt_emails'] ?? 'No',
                'created_by' => $auth['user_id'] ?? null,
            ];

            $list = Database::queryFirst($sql, $params, 'system');

            Response::success($list, 'Data list created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create data list: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update data list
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
            Response::error('Data list ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $list = DataList::findById((int)$id);
            if (!$list) {
                Response::error('Data list not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            $fields = ['name', 'table_name', 'table_schema', 'total_count', 'encrypt_emails', 'status'];
            foreach ($fields as $field) {
                if (isset($input[$field])) {
                    if ($field === 'total_count') {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = (int)$input[$field];
                    } else {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = $input[$field];
                    }
                }
            }

            // Update provider name if provider_id changed
            if (isset($input['data_provider_id'])) {
                $provider = Database::queryFirst(
                    "SELECT name FROM lists.data_providers WHERE id = :id",
                    ['id' => (int)$input['data_provider_id']],
                    'system'
                );
                if ($provider) {
                    $updates[] = "data_provider_id = :data_provider_id";
                    $updates[] = "data_provider_name = :data_provider_name";
                    $params['data_provider_id'] = (int)$input['data_provider_id'];
                    $params['data_provider_name'] = $provider['name'];
                }
            }

            // Update ISP name if isp_id changed
            if (isset($input['isp_id'])) {
                $isp = Database::queryFirst(
                    "SELECT name FROM admin.isps WHERE id = :id",
                    ['id' => (int)$input['isp_id']],
                    'system'
                );
                if ($isp) {
                    $updates[] = "isp_id = :isp_id";
                    $updates[] = "isp_name = :isp_name";
                    $params['isp_id'] = (int)$input['isp_id'];
                    $params['isp_name'] = $isp['name'];
                }
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'last_updated_by = :last_updated_by';
            $updates[] = 'last_updated_date = CURRENT_DATE';
            $params['last_updated_by'] = $auth['user_id'] ?? null;

            $sql = "UPDATE lists.data_lists SET " . implode(', ', $updates) . 
                   " WHERE id = :id RETURNING id, status, data_provider_id, data_provider_name, name, table_name, table_schema,
                    isp_id, isp_name, total_count, encrypt_emails, created_date, last_updated_date";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'Data list updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update data list: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete data list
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
            Response::error('Data list ID is required', 400);
            return;
        }

        try {
            $list = DataList::findById((int)$id);
            if (!$list) {
                Response::error('Data list not found', 404);
                return;
            }

            // Note: In production, you might want to drop the associated table
            // For now, we'll just delete the record
            $sql = "DELETE FROM lists.data_lists WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'Data list deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete data list: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get data providers
     */
    public static function providers(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $providers = Database::query(
                "SELECT id, name, status FROM lists.data_providers ORDER BY name",
                [],
                'system'
            );

            Response::success($providers);

        } catch (\Exception $e) {
            Response::error('Failed to fetch data providers: ' . $e->getMessage(), 500);
        }
    }
}

