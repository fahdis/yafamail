<?php
/**
 * Offers Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Models\Offer;
use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class OffersController
{
    /**
     * Get all offers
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
            $networkId = $_GET['network_id'] ?? '';

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, status, affiliate_network_id, affiliate_network_name, production_id, campaign_id, 
                           name, countries, description, type, payout, expiration_date, created_date
                    FROM affiliate.offers";
            $params = [];
            $conditions = [];

            if ($search) {
                $conditions[] = "(name ILIKE :search OR campaign_id ILIKE :search OR production_id ILIKE :search)";
                $params['search'] = "%{$search}%";
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if ($networkId) {
                $conditions[] = "affiliate_network_id = :network_id";
                $params['network_id'] = (int)$networkId;
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY created_date DESC LIMIT {$perPage} OFFSET {$offset}";

            $offers = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM affiliate.offers";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($offers, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch offers: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get offer by ID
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
            Response::error('Offer ID is required', 400);
            return;
        }

        try {
            $offer = Offer::findById((int)$id);
            if (!$offer) {
                Response::error('Offer not found', 404);
                return;
            }

            Response::success($offer->toArray());

        } catch (\Exception $e) {
            Response::error('Failed to fetch offer: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Create new offer
     */
    public static function create(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);
        
        $required = ['name', 'affiliate_network_id', 'production_id', 'campaign_id', 'countries', 'type', 'payout'];
        foreach ($required as $field) {
            if (empty($input[$field])) {
                Response::error("Field '{$field}' is required", 400);
                return;
            }
        }

        try {
            // Get network name
            $network = Database::queryFirst(
                "SELECT name FROM affiliate.affiliate_networks WHERE id = :id",
                ['id' => (int)$input['affiliate_network_id']],
                'system'
            );

            if (!$network) {
                Response::error('Affiliate network not found', 404);
                return;
            }

            $sql = "INSERT INTO affiliate.offers 
                    (status, affiliate_network_id, affiliate_network_name, production_id, campaign_id, 
                     verticals_ids, name, countries, description, rules, expiration_date, type, payout, 
                     available_days, auto_sup, default_suppression_link, created_by, created_date, last_updated_date)
                    VALUES (:status, :affiliate_network_id, :affiliate_network_name, :production_id, :campaign_id,
                            :verticals_ids, :name, :countries, :description, :rules, :expiration_date, :type, :payout,
                            :available_days, :auto_sup, :default_suppression_link, :created_by, CURRENT_DATE, CURRENT_DATE)
                    RETURNING id, status, affiliate_network_id, affiliate_network_name, production_id, campaign_id,
                              name, countries, description, type, payout, expiration_date, created_date";

            $params = [
                'status' => $input['status'] ?? 'Inactivated',
                'affiliate_network_id' => (int)$input['affiliate_network_id'],
                'affiliate_network_name' => $network['name'],
                'production_id' => $input['production_id'],
                'campaign_id' => $input['campaign_id'],
                'verticals_ids' => $input['verticals_ids'] ?? null,
                'name' => $input['name'],
                'countries' => $input['countries'],
                'description' => $input['description'] ?? null,
                'rules' => $input['rules'] ?? null,
                'expiration_date' => $input['expiration_date'] ?? null,
                'type' => $input['type'],
                'payout' => $input['payout'],
                'available_days' => $input['available_days'] ?? '',
                'auto_sup' => isset($input['auto_sup']) ? ($input['auto_sup'] ? 't' : 'f') : 'f',
                'default_suppression_link' => $input['default_suppression_link'] ?? null,
                'created_by' => $auth['user_id'] ?? null,
            ];

            $offer = Database::queryFirst($sql, $params, 'system');

            Response::success($offer, 'Offer created successfully', 201);

        } catch (\Exception $e) {
            Response::error('Failed to create offer: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update offer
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
            Response::error('Offer ID is required', 400);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            $offer = Offer::findById((int)$id);
            if (!$offer) {
                Response::error('Offer not found', 404);
                return;
            }

            $updates = [];
            $params = ['id' => $id];

            $fields = [
                'status', 'production_id', 'campaign_id', 'verticals_ids', 'name', 'countries',
                'description', 'rules', 'expiration_date', 'type', 'payout', 'available_days',
                'auto_sup', 'default_suppression_link'
            ];

            foreach ($fields as $field) {
                if (isset($input[$field])) {
                    if ($field === 'auto_sup') {
                        $updates[] = "auto_sup = :{$field}";
                        $params[$field] = $input[$field] ? 't' : 'f';
                    } else {
                        $updates[] = "{$field} = :{$field}";
                        $params[$field] = $input[$field];
                    }
                }
            }

            // Update network name if network_id changed
            if (isset($input['affiliate_network_id'])) {
                $network = Database::queryFirst(
                    "SELECT name FROM affiliate.affiliate_networks WHERE id = :id",
                    ['id' => (int)$input['affiliate_network_id']],
                    'system'
                );
                if ($network) {
                    $updates[] = "affiliate_network_id = :affiliate_network_id";
                    $updates[] = "affiliate_network_name = :affiliate_network_name";
                    $params['affiliate_network_id'] = (int)$input['affiliate_network_id'];
                    $params['affiliate_network_name'] = $network['name'];
                }
            }

            if (empty($updates)) {
                Response::error('No fields to update', 400);
                return;
            }

            $updates[] = 'last_updated_by = :last_updated_by';
            $updates[] = 'last_updated_date = CURRENT_DATE';
            $params['last_updated_by'] = $auth['user_id'] ?? null;

            $sql = "UPDATE affiliate.offers SET " . implode(', ', $updates) . 
                   " WHERE id = :id RETURNING id, status, affiliate_network_id, affiliate_network_name, 
                    production_id, campaign_id, name, countries, description, type, payout, expiration_date, created_date";

            $updated = Database::queryFirst($sql, $params, 'system');

            Response::success($updated, 'Offer updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update offer: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete offer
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
            Response::error('Offer ID is required', 400);
            return;
        }

        try {
            $offer = Offer::findById((int)$id);
            if (!$offer) {
                Response::error('Offer not found', 404);
                return;
            }

            $sql = "DELETE FROM affiliate.offers WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'Offer deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete offer: ' . $e->getMessage(), 500);
        }
    }
}

