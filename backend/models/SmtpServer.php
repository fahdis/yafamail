<?php
/**
 * SMTP Server Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class SmtpServer
{
    private ?int $id = null;
    private int $provider_id;
    private string $provider_name = '';
    private string $status = 'Inactivated';
    private string $name = '';
    private ?string $host_name = null;
    private string $encryption_type = 'TLS';
    private int $smtp_port = 587;
    private int $users_count = 0;
    private ?string $expiration_date = null;
    private ?string $created_by = null;
    private ?string $last_updated_by = null;
    private ?string $created = null;
    private ?string $updated = null;

    /**
     * Find SMTP server by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM admin.smtp_servers WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create SMTP server from array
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
        $server->encryption_type = $data['encryption_type'] ?? 'TLS';
        $server->smtp_port = (int)($data['smtp_port'] ?? 587);
        $server->users_count = (int)($data['users_count'] ?? 0);
        $server->expiration_date = $data['expiration_date'] ?? null;
        $server->created_by = $data['created_by'] ?? null;
        $server->last_updated_by = $data['last_updated_by'] ?? null;
        $server->created = $data['created'] ?? $data['created_date'] ?? null;
        $server->updated = $data['updated'] ?? $data['last_updated_date'] ?? null;
        return $server;
    }

    /**
     * Convert to array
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
            'encryption_type' => $this->encryption_type,
            'smtp_port' => $this->smtp_port,
            'users_count' => $this->users_count,
            'expiration_date' => $this->expiration_date,
            'created_by' => $this->created_by,
            'last_updated_by' => $this->last_updated_by,
            'created' => $this->created,
            'updated' => $this->updated,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getProviderId(): int { return $this->provider_id; }
    public function getProviderName(): string { return $this->provider_name; }
    public function getStatus(): string { return $this->status; }
    public function getName(): string { return $this->name; }
    public function getHostName(): ?string { return $this->host_name; }
    public function getEncryptionType(): string { return $this->encryption_type; }
    public function getSmtpPort(): int { return $this->smtp_port; }
    public function getUsersCount(): int { return $this->users_count; }
    public function getExpirationDate(): ?string { return $this->expiration_date; }
    public function getCreatedBy(): ?string { return $this->created_by; }
    public function getLastUpdatedBy(): ?string { return $this->last_updated_by; }
}

