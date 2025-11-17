<?php
/**
 * Test script to debug offers endpoint
 */

// Simulate web server environment
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['REQUEST_URI'] = '/api/v1/offers?page=1&per_page=20';
$_GET['page'] = 1;
$_GET['per_page'] = 20;
$_GET['search'] = '';
$_GET['status'] = '';
$_GET['network_id'] = '';

// Mock auth token (you'll need a real one for actual testing)
$_SERVER['HTTP_AUTHORIZATION'] = 'Bearer test-token';

// Change to public directory
chdir(__DIR__ . '/public');

// Capture output
ob_start();

try {
    // Include the main entry point
    require __DIR__ . '/public/index.php';
} catch (Exception $e) {
    echo "Fatal error: " . $e->getMessage() . "\n";
    echo $e->getTraceAsString();
}

$output = ob_get_clean();
echo $output;
