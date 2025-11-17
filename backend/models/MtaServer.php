<?php
/**
 * MTA Server Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class MtaServer
{
    private ?int $id = null;
    private ?int $provider_id = null;
    private string $provider_name = '';
    private string $name = '';
    private string $host_name = '';
    private string $main_ip = '';
    private string $ssh_username = '';
    private string $ssh_password = '';
    private int $ssh_port = 22;
    private string $status = 'Inactivated';
    private ?string $created_date = null;
    private ?string $last_updated_date = null;

    /**
     * Find server by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM admin.mta_servers WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create server from array
     */
    public static function fromArray(array $data): self
    {
        $server = new self();
        $server->id = (int)($data['id'] ?? 0);
        $server->provider_id = isset($data['provider_id']) ? (int)$data['provider_id'] : null;
        $server->provider_name = $data['provider_name'] ?? '';
        $server->name = $data['name'] ?? '';
        $server->host_name = $data['host_name'] ?? '';
        $server->main_ip = $data['main_ip'] ?? '';
        $server->ssh_username = $data['ssh_username'] ?? '';
        $server->ssh_password = $data['ssh_password'] ?? '';
        $server->ssh_port = isset($data['ssh_port']) ? (int)$data['ssh_port'] : 22;
        $server->status = $data['status'] ?? 'Inactivated';
        $server->created_date = $data['created_date'] ?? null;
        $server->last_updated_date = $data['last_updated_date'] ?? null;
        return $server;
    }

    /**
     * Convert to array (without password)
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'provider_id' => $this->provider_id,
            'provider_name' => $this->provider_name,
            'name' => $this->name,
            'host_name' => $this->host_name,
            'main_ip' => $this->main_ip,
            'ssh_username' => $this->ssh_username,
            'ssh_port' => $this->ssh_port,
            'status' => $this->status,
            'created_date' => $this->created_date,
            'last_updated_date' => $this->last_updated_date,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getProviderId(): ?int { return $this->provider_id; }
    public function getProviderName(): string { return $this->provider_name; }
    public function getName(): string { return $this->name; }
    public function getHostName(): string { return $this->host_name; }
    public function getMainIp(): string { return $this->main_ip; }
    public function getSshUsername(): string { return $this->ssh_username; }
    public function getSshPassword(): string { return $this->ssh_password; }
    public function getSshPort(): int { return $this->ssh_port; }
    public function getStatus(): string { return $this->status; }
    public function getCreatedDate(): ?string { return $this->created_date; }
    public function getLastUpdatedDate(): ?string { return $this->last_updated_date; }
}

