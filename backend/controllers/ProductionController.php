<?php
/**
 * Production Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class ProductionController
{
    /**
     * Get MTA processes
     */
    public static function mtaProcesses(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $processType = $_GET['process_type'] ?? '';
            $status = $_GET['status'] ?? '';
            $dateFrom = $_GET['date_from'] ?? date('Y-m-d');
            $dateTo = $_GET['date_to'] ?? date('Y-m-d');

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, process_id, process_type, status, start_time, finish_time, 
                           total_emails, progress, delivered, hard_bounced, soft_bounced,
                           servers_ids, affiliate_network_id, offer_id, isp_id, lists
                    FROM production.mta_processes";
            $params = [];
            $conditions = [];

            if ($processType) {
                $conditions[] = "process_type = :process_type";
                $params['process_type'] = $processType;
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if ($dateFrom) {
                $conditions[] = "start_time >= :date_from";
                $params['date_from'] = $dateFrom;
            }

            if ($dateTo) {
                $conditions[] = "start_time <= :date_to";
                $params['date_to'] = $dateTo . ' 23:59:59';
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY start_time DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $processes = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM production.mta_processes";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($processes, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch MTA processes: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get SMTP processes
     */
    public static function smtpProcesses(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $page = (int)($_GET['page'] ?? 1);
            $perPage = (int)($_GET['per_page'] ?? 20);
            $processType = $_GET['process_type'] ?? '';
            $status = $_GET['status'] ?? '';
            $dateFrom = $_GET['date_from'] ?? date('Y-m-d');
            $dateTo = $_GET['date_to'] ?? date('Y-m-d');

            $offset = ($page - 1) * $perPage;

            $sql = "SELECT id, process_id, process_type, status, start_time, finish_time, 
                           total_emails, progress, delivered, hard_bounced, soft_bounced,
                           servers_ids, affiliate_network_id, offer_id, isp_id, lists
                    FROM production.smtp_processes";
            $params = [];
            $conditions = [];

            if ($processType) {
                $conditions[] = "process_type = :process_type";
                $params['process_type'] = $processType;
            }

            if ($status) {
                $conditions[] = "status = :status";
                $params['status'] = $status;
            }

            if ($dateFrom) {
                $conditions[] = "start_time >= :date_from";
                $params['date_from'] = $dateFrom;
            }

            if ($dateTo) {
                $conditions[] = "start_time <= :date_to";
                $params['date_to'] = $dateTo . ' 23:59:59';
            }

            if (!empty($conditions)) {
                $sql .= " WHERE " . implode(" AND ", $conditions);
            }

            $sql .= " ORDER BY start_time DESC LIMIT " . (int)$perPage . " OFFSET " . (int)$offset;

            $processes = Database::query($sql, $params, 'system');

            // Get total count
            $countSql = "SELECT COUNT(*) as count FROM production.smtp_processes";
            if (!empty($conditions)) {
                $countSql .= " WHERE " . implode(" AND ", $conditions);
            }
            $total = Database::queryFirst($countSql, $params, 'system')['count'] ?? 0;

            Response::paginated($processes, $page, $perPage, (int)$total);

        } catch (\Exception $e) {
            Response::error('Failed to fetch SMTP processes: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get process by ID
     */
    public static function getProcess(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        $type = $_GET['type'] ?? 'mta'; // mta or smtp

        if (!$id) {
            Response::error('Process ID is required', 400);
            return;
        }

        try {
            $table = $type === 'smtp' ? 'production.smtp_processes' : 'production.mta_processes';
            $sql = "SELECT * FROM {$table} WHERE id = :id LIMIT 1";
            $process = Database::queryFirst($sql, ['id' => $id], 'system');

            if (!$process) {
                Response::error('Process not found', 404);
                return;
            }

            Response::success($process);

        } catch (\Exception $e) {
            Response::error('Failed to fetch process: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get production statistics
     */
    public static function statistics(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $dateFrom = $_GET['date_from'] ?? date('Y-m-01');
            $dateTo = $_GET['date_to'] ?? date('Y-m-d');

            // MTA Processes stats
            $mtaStats = Database::queryFirst(
                "SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN process_type = 'drop' THEN 1 END) as drops,
                    COUNT(CASE WHEN process_type != 'drop' THEN 1 END) as tests,
                    SUM(progress) as total_sent,
                    SUM(delivered) as total_delivered,
                    SUM(hard_bounced) as total_bounced
                 FROM production.mta_processes
                 WHERE start_time BETWEEN :date_from AND :date_to",
                ['date_from' => $dateFrom, 'date_to' => $dateTo . ' 23:59:59'],
                'system'
            );

            // SMTP Processes stats
            $smtpStats = Database::queryFirst(
                "SELECT 
                    COUNT(*) as total,
                    COUNT(CASE WHEN process_type = 'drop' THEN 1 END) as drops,
                    COUNT(CASE WHEN process_type != 'drop' THEN 1 END) as tests,
                    SUM(progress) as total_sent,
                    SUM(delivered) as total_delivered,
                    SUM(hard_bounced) as total_bounced
                 FROM production.smtp_processes
                 WHERE start_time BETWEEN :date_from AND :date_to",
                ['date_from' => $dateFrom, 'date_to' => $dateTo . ' 23:59:59'],
                'system'
            );

            Response::success([
                'mta' => [
                    'total' => (int)($mtaStats['total'] ?? 0),
                    'drops' => (int)($mtaStats['drops'] ?? 0),
                    'tests' => (int)($mtaStats['tests'] ?? 0),
                    'sent' => (int)($mtaStats['total_sent'] ?? 0),
                    'delivered' => (int)($mtaStats['total_delivered'] ?? 0),
                    'bounced' => (int)($mtaStats['total_bounced'] ?? 0),
                ],
                'smtp' => [
                    'total' => (int)($smtpStats['total'] ?? 0),
                    'drops' => (int)($smtpStats['drops'] ?? 0),
                    'tests' => (int)($smtpStats['tests'] ?? 0),
                    'sent' => (int)($smtpStats['total_sent'] ?? 0),
                    'delivered' => (int)($smtpStats['total_delivered'] ?? 0),
                    'bounced' => (int)($smtpStats['total_bounced'] ?? 0),
                ],
                'combined' => [
                    'total' => (int)($mtaStats['total'] ?? 0) + (int)($smtpStats['total'] ?? 0),
                    'drops' => (int)($mtaStats['drops'] ?? 0) + (int)($smtpStats['drops'] ?? 0),
                    'tests' => (int)($mtaStats['tests'] ?? 0) + (int)($smtpStats['tests'] ?? 0),
                    'sent' => (int)($mtaStats['total_sent'] ?? 0) + (int)($smtpStats['total_sent'] ?? 0),
                    'delivered' => (int)($mtaStats['total_delivered'] ?? 0) + (int)($smtpStats['total_delivered'] ?? 0),
                    'bounced' => (int)($mtaStats['total_bounced'] ?? 0) + (int)($smtpStats['total_bounced'] ?? 0),
                ],
            ]);

        } catch (\Exception $e) {
            Response::error('Failed to fetch production statistics: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Delete process
     */
    public static function deleteProcess(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $id = $_GET['id'] ?? null;
        $type = $_GET['type'] ?? 'mta';

        if (!$id) {
            Response::error('Process ID is required', 400);
            return;
        }

        try {
            $table = $type === 'smtp' ? 'production.smtp_processes' : 'production.mta_processes';
            $sql = "DELETE FROM {$table} WHERE id = :id";
            Database::query($sql, ['id' => $id], 'system');

            Response::success(null, 'Process deleted successfully');

        } catch (\Exception $e) {
            Response::error('Failed to delete process: ' . $e->getMessage(), 500);
        }
    }
}

