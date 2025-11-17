<?php
/**
 * Dashboard Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class DashboardController
{
    /**
     * Get dashboard statistics
     */
    public static function stats(): void
    {
        // Verify authentication
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $today = date('Y-m-d');
        $monthStart = date('Y-m-01');

        try {
            // Basic stats
            $servers = Database::count('admin.mta_servers', 'status = ?', ['Activated'], 'system');
            $ips = Database::count(
                'admin.servers_vmtas',
                'status = ? AND type = ?',
                ['Activated', 'Default'],
                'system'
            );
            $affiliateNetworks = Database::count(
                'affiliate.affiliate_networks',
                'status = ?',
                ['Activated'],
                'system'
            );
            $offers = Database::count('affiliate.offers', 'status = ?', ['Activated'], 'system');

            // Process counts
            $tests = Database::queryFirst(
                "SELECT COUNT(*) as count FROM production.mta_processes 
                 WHERE process_type NOT LIKE 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            )['count'] ?? 0;

            $tests += Database::queryFirst(
                "SELECT COUNT(*) as count FROM production.smtp_processes 
                 WHERE process_type NOT LIKE 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            )['count'] ?? 0;

            $drops = Database::queryFirst(
                "SELECT COUNT(*) as count FROM production.mta_processes 
                 WHERE process_type = 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            )['count'] ?? 0;

            $drops += Database::queryFirst(
                "SELECT COUNT(*) as count FROM production.smtp_processes 
                 WHERE process_type = 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            )['count'] ?? 0;

            // Affiliate stats
            $affiliateStats = Database::queryFirst(
                "SELECT SUM(payout) as earnings, COUNT(1) as conversions 
                 FROM actions.leads 
                 WHERE action_time BETWEEN ? AND current_date + interval '1' day",
                [$monthStart],
                'system'
            );

            $earnings = (float)($affiliateStats['earnings'] ?? 0);
            $conversions = (int)($affiliateStats['conversions'] ?? 0);

            $clicks = Database::queryFirst(
                "SELECT COUNT(1) as count FROM actions.clicks 
                 WHERE action_time BETWEEN ? AND current_date + interval '1' day",
                [$monthStart],
                'system'
            )['count'] ?? 0;

            // Sending stats
            $mtaStats = Database::queryFirst(
                "SELECT SUM(progress) as sum_total, SUM(delivered) as sum_delivered, 
                        SUM(hard_bounced) as sum_hard_bounced 
                 FROM production.mta_processes 
                 WHERE process_type = 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            );

            $sent = (int)($mtaStats['sum_total'] ?? 0);
            $delivered = (int)($mtaStats['sum_delivered'] ?? 0);
            $bounced = (int)($mtaStats['sum_hard_bounced'] ?? 0);

            $smtpStats = Database::queryFirst(
                "SELECT SUM(progress) as sum_total, SUM(delivered) as sum_delivered, 
                        SUM(hard_bounced) as sum_hard_bounced 
                 FROM production.smtp_processes 
                 WHERE process_type = 'drop' 
                 AND start_time BETWEEN ? AND current_date + interval '1' day",
                [$today],
                'system'
            );

            $sent += (int)($smtpStats['sum_total'] ?? 0);
            $delivered += (int)($smtpStats['sum_delivered'] ?? 0);
            $bounced += (int)($smtpStats['sum_hard_bounced'] ?? 0);

            Response::success([
                'servers' => $servers,
                'ips' => $ips,
                'affiliate_networks' => $affiliateNetworks,
                'offers' => $offers,
                'tests' => $tests,
                'drops' => $drops,
                'earnings' => number_format($earnings, 2, '.', ''),
                'clicks' => $clicks,
                'conversions' => $conversions,
                'sent' => $sent,
                'delivered' => $delivered,
                'bounced' => $bounced,
            ]);

        } catch (\Exception $e) {
            Response::error('Failed to fetch dashboard statistics: ' . $e->getMessage(), 500);
        }
    }
}

