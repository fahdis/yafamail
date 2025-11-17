<?php
/**
 * Settings Controller
 */

namespace Yafamail\Backend\Controllers;

use Yafamail\Backend\Utils\Database;
use Yafamail\Backend\Utils\Response;
use Yafamail\Backend\Middleware\AuthMiddleware;

class SettingsController
{
    /**
     * Get application settings
     */
    public static function get(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            // Load settings from JSON file (or database if migrated)
            $configPath = __DIR__ . '/../../config/application.json';
            
            if (file_exists($configPath)) {
                $settings = json_decode(file_get_contents($configPath), true);
                Response::success($settings['application'] ?? []);
            } else {
                // Return default settings structure
                $defaultSettings = [
                    'name' => 'Yafamail',
                    'company' => '',
                    'pmta_version' => 'v5',
                    'upload_center_id' => null,
                    'webmail_server_id' => null,
                    'pmta_config_type' => 'default',
                    'pmta_http_port' => '8080',
                    'pmta_firewall_ips_domains' => '',
                    'new_tab_open' => 'same',
                    'optizmo_token' => '',
                    'bit_shortlinks_token' => '',
                    'sidebar_behaviour' => 'expended',
                    'gcloud_bucket_size' => '',
                    'gcloud_object_size' => '',
                    'ssl_email' => '',
                    'suppression_timer' => '7',
                    'tracking_enc_key' => '',
                    'base_url' => '',
                ];
                Response::success($defaultSettings);
            }

        } catch (\Exception $e) {
            Response::error('Failed to fetch settings: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get management servers for dropdowns
     */
    public static function getServers(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $sql = "SELECT id, name, provider_name, main_ip 
                    FROM admin.management_servers 
                    WHERE status = 'Activated'
                    ORDER BY name ASC";
            
            $servers = Database::query($sql, [], 'system');
            Response::success($servers);

        } catch (\Exception $e) {
            Response::error('Failed to fetch servers: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Get template files
     */
    public static function getTemplates(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        try {
            $templatesPath = __DIR__ . '/../../assets/templates/production';
            $mtaHeader = '';
            $smtpHeader = '';
            $gcloudCert = '';

            $mtaHeaderPath = $templatesPath . '/mta_header.tpl';
            if (file_exists($mtaHeaderPath)) {
                $mtaHeader = file_get_contents($mtaHeaderPath);
            }

            $smtpHeaderPath = $templatesPath . '/smtp_header.tpl';
            if (file_exists($smtpHeaderPath)) {
                $smtpHeader = file_get_contents($smtpHeaderPath);
            }

            $gcloudCertPath = __DIR__ . '/../../config/gcloud.crd.json';
            if (file_exists($gcloudCertPath)) {
                $gcloudCert = file_get_contents($gcloudCertPath);
            }

            Response::success([
                'mta_header' => $mtaHeader,
                'smtp_header' => $smtpHeader,
                'gcloud_cert' => $gcloudCert,
            ]);

        } catch (\Exception $e) {
            Response::error('Failed to fetch templates: ' . $e->getMessage(), 500);
        }
    }

    /**
     * Update application settings
     */
    public static function update(): void
    {
        $auth = AuthMiddleware::verify();
        if (!$auth) {
            Response::error('Unauthorized', 401);
            return;
        }

        $input = json_decode(file_get_contents('php://input'), true);

        try {
            // Validate tracking encryption key
            if (isset($input['tracking_enc_key']) && strlen($input['tracking_enc_key']) !== 64) {
                Response::error('Tracking encryption key must be exactly 64 characters', 400);
                return;
            }

            $configPath = __DIR__ . '/../../config/application.json';
            
            // Load existing settings or create default structure
            if (file_exists($configPath)) {
                $settings = json_decode(file_get_contents($configPath), true);
            } else {
                $settings = ['application' => []];
            }

            // Update settings
            $allowedFields = [
                'name', 'company', 'pmta_version', 'upload_center_id', 'webmail_server_id',
                'pmta_config_type', 'pmta_http_port', 'pmta_firewall_ips_domains',
                'new_tab_open', 'optizmo_token', 'bit_shortlinks_token', 'sidebar_behaviour',
                'gcloud_bucket_size', 'gcloud_object_size', 'ssl_email', 'suppression_timer',
                'tracking_enc_key', 'base_url'
            ];

            foreach ($allowedFields as $field) {
                if (isset($input[$field])) {
                    // Sanitize tracking encryption key
                    if ($field === 'tracking_enc_key') {
                        $settings['application'][$field] = trim(str_replace(["'", '"'], '_', $input[$field]));
                    } else {
                        $settings['application'][$field] = $input[$field];
                    }
                }
            }

            // Ensure base_url is set
            if (empty($settings['application']['base_url'])) {
                $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
                $host = $_SERVER['HTTP_HOST'] ?? 'localhost';
                $settings['application']['base_url'] = $protocol . '://' . $host;
            }

            // Save to file
            $configDir = dirname($configPath);
            if (!is_dir($configDir)) {
                mkdir($configDir, 0755, true);
            }

            $json = json_encode($settings, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
            if (file_put_contents($configPath, $json) === false) {
                Response::error('Failed to save settings', 500);
                return;
            }

            // Save templates if provided
            if (isset($input['mta_header']) || isset($input['smtp_header']) || isset($input['gcloud_cert'])) {
                $templatesPath = __DIR__ . '/../../assets/templates/production';
                if (!is_dir($templatesPath)) {
                    mkdir($templatesPath, 0755, true);
                }

                if (isset($input['mta_header'])) {
                    file_put_contents($templatesPath . '/mta_header.tpl', $input['mta_header']);
                }

                if (isset($input['smtp_header'])) {
                    file_put_contents($templatesPath . '/smtp_header.tpl', $input['smtp_header']);
                }

                if (isset($input['gcloud_cert'])) {
                    $gcloudCertPath = __DIR__ . '/../../config/gcloud.crd.json';
                    file_put_contents($gcloudCertPath, $input['gcloud_cert']);
                }
            }

            Response::success($settings['application'], 'Settings updated successfully');

        } catch (\Exception $e) {
            Response::error('Failed to update settings: ' . $e->getMessage(), 500);
        }
    }
}

