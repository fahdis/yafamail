<?php
/**
 * Affiliate Networks Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\AffiliateNetwork;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class AffiliateNetworksController
{
    /**
     * Get all affiliate networks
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

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, status, affiliate_id, name, network_id, api_type, website, company_name, username, created_by, last_updated_by, created_date AS created, last_updated_date AS updated 
                    FROM affiliate.affiliate_networks";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR website ILIKE :search OR network_id ILIKE :search OR company_name ILIKE :search)";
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

            $networks = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM affiliate.affiliate_networks";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($networks, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch affiliate networks: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get affiliate network by ID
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
            Response::error('Network ID is required', 400);
            return;
        }

        try {
            $network = AffiliateNetwork::findById((int)$id);
            if (!$network) {
                Response::error('Affiliate network not found', 404);
                return;
            }

            Response::success($network->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch affiliate network: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new affiliate network
     */
    public static function create(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            $name = $input['name'];
            $status = $input['status'] ?? 'Inactivated';
            $affiliateId = isset($input['affiliate_id']) ? (int)$input['affiliate_id'] : null;
            $networkId = $input['network_id'] ?? null;
            $apiType = $input['api_type'] ?? null;
            $apiKey = $input['api_key'] ?? null;
            $apiSecret = $input['api_secret'] ?? null;
            $website = $input['website'] ?? null;
            $createdBy = $auth['user_id'] ?? null;

            $affiliateId = isset($input['affiliate_id']) ? (int)$input['affiliate_id'] : 1;
            $companyName = $input['company_name'] ?? null;
            $baseUsername = strtolower(preg_replace('/\s+/', '_', $name ?? '') ?? '');
            $username = $input['username'] ?? (($baseUsername ?: 'network') . '_user');
            $password = $input['password'] ?? bin2hex(random_bytes(6));
            $lastUpdatedBy = $auth['user_id'] ?? null;

            $sql = "INSERT INTO affiliate.affiliate_networks 
                    (name, status, affiliate_id, network_id, api_type, api_key, api_secret, website, company_name, username, password, created_by, last_updated_by, created_date, last_updated_date)
                    VALUES (:name, :status, :affiliate_id, :network_id, :api_type, :api_key, :api_secret, :website, :company_name, :username, :password, :created_by, :last_updated_by, NOW(), NOW())
                    RETURNING id, status, affiliate_id, name, network_id, api_type, website, company_name, username, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $params = [
                'name' => $name,
                'status' => $status,
                'affiliate_id' => $affiliateId,
                'network_id' => $networkId,
                'api_type' => $apiType,
                'api_key' => $apiKey,
                'api_secret' => $apiSecret,
                'website' => $website,
                'created_by' => $createdBy,
                'company_name' => $companyName,
                'username' => $username,
                'password' => $password,
                'last_updated_by' => $lastUpdatedBy,
            ];

            $network = Database::queryFirst($sql, $params, 'system');

            Response::success($network, 'Affiliate network created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create affiliate network: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update affiliate network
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
            Response::error('Network ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $network = AffiliateNetwork::findById((int)$id);
            if (!$network) {
                Response::error('Affiliate network not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            if (isset($input['name'])) {
                $updates[] = 'name = :name';
                $params['name'] = $input['name'];
            }
            if (isset($input['status'])) {
                $updates[] = 'status = :status';
                $params['status'] = $input['status'];
            }
            if (isset($input['affiliate_id'])) {
                $updates[] = 'affiliate_id = :affiliate_id';
                $params['affiliate_id'] = (int)$input['affiliate_id'];
            }
            if (isset($input['network_id'])) {
                $updates[] = 'network_id = :network_id';
                $params['network_id'] = $input['network_id'];
            }
            if (isset($input['api_type'])) {
                $updates[] = 'api_type = :api_type';
                $params['api_type'] = $input['api_type'];
            }
            if (isset($input['api_key'])) {
                $updates[] = 'api_key = :api_key';
                $params['api_key'] = $input['api_key'];
            }
            if (isset($input['api_secret'])) {
                $updates[] = 'api_secret = :api_secret';
                $params['api_secret'] = $input['api_secret'];
            }
            if (isset($input['website'])) {
                $updates[] = 'website = :website';
                $params['website'] = $input['website'];
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            if (isset($input['company_name'])) {
                $updates[] = 'company_name = :company_name';
                $params['company_name'] = $input['company_name'];
            }
            if (isset($input['username'])) {
                $updates[] = 'username = :username';
                $params['username'] = $input['username'];
            }
            if (isset($input['password'])) {
                $updates[] = 'password = :password';
                $params['password'] = $input['password'];
            }
            $updates[] = 'last_updated_by = :last_updated_by';
            $params['last_updated_by'] = $auth['user_id'] ?? null;
            $updates[] = 'last_updated_date = NOW()';
            $sql = "UPDATE affiliate.affiliate_networks SET " . implode(', ', $updates) . 
                   " WHERE id = :id RETURNING id, status, affiliate_id, name, network_id, api_type, website, company_name, username, created_by, last_updated_by, created_date AS created, last_updated_date AS updated";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'Affiliate network updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update affiliate network: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete affiliate network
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
            Response::error('Network ID is required', 400);
            return;
        }

        try {
            $network = AffiliateNetwork::findById((int)$id);
            if (!$network) {
                Response::error('Affiliate network not found', 404);
                return;
            }

            $sql = "DELETE FROM affiliate.affiliate_networks WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'Affiliate network deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete affiliate network: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get network statistics
     */
    public static function statistics(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $total = Database::count('affiliate.affiliate_networks', '', [], 'system');
            $active = Database::count('affiliate.affiliate_networks', 'status = ?', ['Activated'], 'system');
            $offers = Database::count('affiliate.offers', '', [], 'system');
            $activeOffers = Database::count('affiliate.offers', 'status = ?', ['Activated'], 'system');

            Response::success([
                'networks' => [
                    'total' => $total,
                    'active' => $active,
                    'inactive' => $total - $active,
                ],
                'offers' => [
                    'total' => $offers,
                    'active' => $activeOffers,
                    'inactive' => $offers - $activeOffers,
                ],
            ]);

        } catch (\Exception $e) {
            Response::error('Failed to fetch statistics: ' . $e->getMessage(), 500);
        }
    }
}

