<?php
/**
 * Yafamail Backend API Entry Point
 */

// Load environment variables
if (file_exists(__DIR__ . '/../.env')) {
    $lines = file(__DIR__ . '/../.env', FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    foreach ($lines as $line) {
        if (strpos(trim($line), '#') === 0) continue;
        if (strpos($line, '=') === false) continue;
        list($name, $value) = explode('=', $line, 2);
        $_ENV[trim($name)] = trim($value);
    }
}

// Autoloader
require_once __DIR__ . '/../vendor/autoload.php';

// Load configuration
$config = require __DIR__ . '/../config/app.php';

// CORS Middleware
$cors = new \Yafamail\Backend\Middleware\CorsMiddleware();
$cors->handle();

// Error handling
error_reporting($config['debug'] ? E_ALL : 0);
ini_set('display_errors', $config['debug'] ? '1' : '0');

// Set timezone
date_default_timezone_set($config['timezone']);

// Register routes
use Yafamail\Backend\Utils\Router;
use Yafamail\Backend\Controllers\AuthController;
use Yafamail\Backend\Controllers\DashboardController;
use Yafamail\Backend\Controllers\UsersController;
use Yafamail\Backend\Controllers\ServersController;
use Yafamail\Backend\Controllers\ProductionController;
use Yafamail\Backend\Controllers\AffiliateNetworksController;
use Yafamail\Backend\Controllers\OffersController;
use Yafamail\Backend\Controllers\DataListsController;
use Yafamail\Backend\Controllers\SettingsController;
use Yafamail\Backend\Utils\Response;

// Health check
Router::register('GET', 'health', function() use ($config) {
    Response::success([
        'status' => 'running',
        'version' => $config['version'],
    ], 'Yafamail API is running');
});

// Auth routes
Router::register('POST', 'auth/login', [AuthController::class, 'login']);
Router::register('POST', 'auth/logout', [AuthController::class, 'logout']);
Router::register('GET', 'auth/me', [AuthController::class, 'me']);

// Dashboard routes
Router::register('GET', 'dashboard/stats', [DashboardController::class, 'stats']);

// Users routes
Router::register('GET', 'users', [UsersController::class, 'index']);
Router::register('GET', 'users/show', [UsersController::class, 'show']);
Router::register('POST', 'users', [UsersController::class, 'create']);
Router::register('PUT', 'users/update', [UsersController::class, 'update']);
Router::register('DELETE', 'users/delete', [UsersController::class, 'delete']);

// Servers routes
Router::register('GET', 'servers/mta', [ServersController::class, 'mtaServers']);
Router::register('GET', 'servers/mta/show', [ServersController::class, 'mtaServer']);
Router::register('POST', 'servers/mta', [ServersController::class, 'createMtaServer']);
Router::register('PUT', 'servers/mta/update', [ServersController::class, 'updateMtaServer']);
Router::register('DELETE', 'servers/mta/delete', [ServersController::class, 'deleteMtaServer']);
Router::register('GET', 'servers/smtp', [ServersController::class, 'smtpServers']);
Router::register('GET', 'servers/smtp/show', [ServersController::class, 'smtpServer']);
Router::register('POST', 'servers/smtp', [ServersController::class, 'createSmtpServer']);
Router::register('PUT', 'servers/smtp/update', [ServersController::class, 'updateSmtpServer']);
Router::register('DELETE', 'servers/smtp/delete', [ServersController::class, 'deleteSmtpServer']);
Router::register('GET', 'servers/management', [ServersController::class, 'managementServers']);
Router::register('GET', 'servers/management/show', [ServersController::class, 'managementServer']);
Router::register('POST', 'servers/management', [ServersController::class, 'createManagementServer']);
Router::register('PUT', 'servers/management/update', [ServersController::class, 'updateManagementServer']);
Router::register('DELETE', 'servers/management/delete', [ServersController::class, 'deleteManagementServer']);
Router::register('GET', 'servers/stats', [ServersController::class, 'stats']);

// Production routes
Router::register('GET', 'production/mta-processes', [ProductionController::class, 'mtaProcesses']);
Router::register('GET', 'production/smtp-processes', [ProductionController::class, 'smtpProcesses']);
Router::register('GET', 'production/process', [ProductionController::class, 'getProcess']);
Router::register('GET', 'production/statistics', [ProductionController::class, 'statistics']);
Router::register('DELETE', 'production/process', [ProductionController::class, 'deleteProcess']);

// Affiliate Networks routes
Router::register('GET', 'affiliate-networks', [AffiliateNetworksController::class, 'index']);
Router::register('GET', 'affiliate-networks/show', [AffiliateNetworksController::class, 'show']);
Router::register('POST', 'affiliate-networks', [AffiliateNetworksController::class, 'create']);
Router::register('PUT', 'affiliate-networks/update', [AffiliateNetworksController::class, 'update']);
Router::register('DELETE', 'affiliate-networks/delete', [AffiliateNetworksController::class, 'delete']);
Router::register('GET', 'affiliate-networks/statistics', [AffiliateNetworksController::class, 'statistics']);

// Offers routes
Router::register('GET', 'offers', [OffersController::class, 'index']);
Router::register('GET', 'offers/show', [OffersController::class, 'show']);
Router::register('POST', 'offers', [OffersController::class, 'create']);
Router::register('PUT', 'offers/update', [OffersController::class, 'update']);
Router::register('DELETE', 'offers/delete', [OffersController::class, 'delete']);

// Data Lists routes
Router::register('GET', 'data-lists', [DataListsController::class, 'index']);
Router::register('GET', 'data-lists/show', [DataListsController::class, 'show']);
Router::register('POST', 'data-lists', [DataListsController::class, 'create']);
Router::register('PUT', 'data-lists/update', [DataListsController::class, 'update']);
Router::register('DELETE', 'data-lists/delete', [DataListsController::class, 'delete']);
Router::register('GET', 'data-lists/providers', [DataListsController::class, 'providers']);

// Settings routes
Router::register('GET', 'settings', [SettingsController::class, 'get']);
Router::register('PUT', 'settings', [SettingsController::class, 'update']);
Router::register('GET', 'settings/servers', [SettingsController::class, 'getServers']);
Router::register('GET', 'settings/templates', [SettingsController::class, 'getTemplates']);

// Handle request
try {
    Router::handle();
} catch (\Exception $e) {
    Response::error('Internal server error: ' . $e->getMessage(), 500);
}

