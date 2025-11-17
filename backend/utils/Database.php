<?php
/**
 * Database Connection Utility
 */

namespace Yafamail\Backend\Utils;

use PDO;
use PDOException;

class Database
{
    private static array $connections = [];
    private static array $configs = [];

    /**
     * Load database configurations
     */
    public static function loadConfigs(): void
    {
        if (empty(self::$configs)) {
            self::$configs = require __DIR__ . '/../config/database.php';
        }
    }

    /**
     * Get database connection
     */
    public static function getConnection(string $key = 'system'): PDO
    {
        self::loadConfigs();

        if (isset(self::$connections[$key])) {
            return self::$connections[$key];
        }

        if (!isset(self::$configs[$key])) {
            throw new \RuntimeException("Database configuration '{$key}' not found");
        }

        $config = self::$configs[$key];
        $dsn = sprintf(
            '%s:host=%s;port=%s;dbname=%s',
            $config['driver'],
            $config['host'],
            $config['port'],
            $config['database']
        );

        try {
            $pdo = new PDO(
                $dsn,
                $config['username'],
                $config['password'],
                $config['options'] ?? []
            );

            self::$connections[$key] = $pdo;
            return $pdo;
        } catch (PDOException $e) {
            throw new \RuntimeException("Database connection failed: " . $e->getMessage());
        }
    }

    /**
     * Close database connection
     */
    public static function closeConnection(string $key): void
    {
        if (isset(self::$connections[$key])) {
            self::$connections[$key] = null;
            unset(self::$connections[$key]);
        }
    }

    /**
     * Close all connections
     */
    public static function closeAllConnections(): void
    {
        foreach (self::$connections as $key => $connection) {
            self::closeConnection($key);
        }
    }

    /**
     * Execute a query and return results
     */
    public static function query(string $sql, array $params = [], string $connection = 'system'): array
    {
        $pdo = self::getConnection($connection);
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    /**
     * Execute a query and return first result
     */
    public static function queryFirst(string $sql, array $params = [], string $connection = 'system'): ?array
    {
        $results = self::query($sql, $params, $connection);
        return $results[0] ?? null;
    }

    /**
     * Execute a query and return count
     */
    public static function count(string $table, string $where = '', array $params = [], string $connection = 'system'): int
    {
        $sql = "SELECT COUNT(*) as count FROM {$table}";
        if ($where) {
            $sql .= " WHERE {$where}";
        }
        $result = self::queryFirst($sql, $params, $connection);
        return (int)($result['count'] ?? 0);
    }
}

