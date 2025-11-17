<?php
/**
 * Management Server Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class ManagementServer
{
    private ?int $id = null;
    private int $provider_id;
    private string $provider_name = '';
    private string $status = 'Inactivated';
    private string $name = '';
    private ?string $host_name = null;
    private string $main_ip = '';
    private string $ssh_login_type = 'password';
    private string $ssh_username = '';
    private ?string $ssh_password = null;
    private ?string $ssh_pem_content = null;
    private ?string $ssh_passphrase = null;
    private int $ssh_port = 22;
    private ?string $expiration_date = null;
    private ?string $created_by = null;
    private ?string $last_updated_by = null;
    private ?string $created_date = null;
    private ?string $last_updated_date = null;

    /**
     * Find management server by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM admin.management_servers WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create management server from array
     */
    public static function fromArray(array $data): self
    {
        $server = new self();
        $server->id = (int)($data['id'] ?? 0);
        $server->provider_id = (int)($data['provider_id'] ?? 0);
        $server->provider_name = $data['provider_name'] ?? '';
        $server->status = $data['status'] ?? 'Inactivated';
        $server->name = $data['name'] ?? '';
        $server->host_name = $data['host_name'] ?? null;
        $server->main_ip = $data['main_ip'] ?? '';
        $server->ssh_login_type = $data['ssh_login_type'] ?? 'password';
        $server->ssh_username = $data['ssh_username'] ?? '';
        $server->ssh_password = $data['ssh_password'] ?? null;
        $server->ssh_pem_content = $data['ssh_pem_content'] ?? null;
        $server->ssh_passphrase = $data['ssh_passphrase'] ?? null;
        $server->ssh_port = (int)($data['ssh_port'] ?? 22);
        $server->expiration_date = $data['expiration_date'] ?? null;
        $server->created_by = $data['created_by'] ?? null;
        $server->last_updated_by = $data['last_updated_by'] ?? null;
        $server->created_date = $data['created_date'] ?? null;
        $server->last_updated_date = $data['last_updated_date'] ?? null;
        return $server;
    }

    /**
     * Convert to array (without sensitive data)
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'provider_id' => $this->provider_id,
            'provider_name' => $this->provider_name,
            'status' => $this->status,
            'name' => $this->name,
            'host_name' => $this->host_name,
            'main_ip' => $this->main_ip,
            'ssh_login_type' => $this->ssh_login_type,
            'ssh_username' => $this->ssh_username,
            'ssh_port' => $this->ssh_port,
            'expiration_date' => $this->expiration_date,
            'created_by' => $this->created_by,
            'created_date' => $this->created_date,
            'last_updated_date' => $this->last_updated_date,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getProviderId(): int { return $this->provider_id; }
    public function getProviderName(): string { return $this->provider_name; }
    public function getStatus(): string { return $this->status; }
    public function getName(): string { return $this->name; }
    public function getHostName(): ?string { return $this->host_name; }
    public function getMainIp(): string { return $this->main_ip; }
    public function getSshLoginType(): string { return $this->ssh_login_type; }
    public function getSshUsername(): string { return $this->ssh_username; }
    public function getSshPort(): int { return $this->ssh_port; }
    public function getExpirationDate(): ?string { return $this->expiration_date; }
}

