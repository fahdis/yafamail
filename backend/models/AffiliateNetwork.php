<?php
/**
 * Affiliate Network Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class AffiliateNetwork
{
    private ?int $id = null;
    private string $status = 'Inactivated';
    private ?int $affiliate_id = null;
    private string $name = '';
    private ?string $network_id = null;
    private ?string $company_name = null;
    private ?string $username = null;
    private ?string $api_type = null;
    private ?string $api_key = null;
    private ?string $api_secret = null;
    private ?string $website = null;
    private ?int $created_by = null;
    private ?int $last_updated_by = null;
    private ?string $created = null;
    private ?string $updated = null;

    /**
     * Find network by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT *, created_date AS created, last_updated_date AS updated FROM affiliate.affiliate_networks WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create network from array
     */
    public static function fromArray(array $data): self
    {
        $network = new self();
        $network->id = (int)($data['id'] ?? 0);
        $network->status = $data['status'] ?? 'Inactivated';
        $network->affiliate_id = isset($data['affiliate_id']) ? (int)$data['affiliate_id'] : null;
        $network->name = $data['name'] ?? '';
        $network->network_id = $data['network_id'] ?? null;
        $network->company_name = $data['company_name'] ?? null;
        $network->username = $data['username'] ?? null;
        $network->api_type = $data['api_type'] ?? null;
        $network->api_key = $data['api_key'] ?? null;
        $network->api_secret = $data['api_secret'] ?? null;
        $network->website = $data['website'] ?? null;
        $network->created_by = isset($data['created_by']) ? (int)$data['created_by'] : null;
        $network->last_updated_by = isset($data['last_updated_by']) ? (int)$data['last_updated_by'] : null;
        $network->created = $data['created'] ?? $data['created_date'] ?? null;
        $network->updated = $data['updated'] ?? $data['last_updated_date'] ?? null;
        return $network;
    }

    /**
     * Convert to array (without sensitive data)
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'affiliate_id' => $this->affiliate_id,
            'name' => $this->name,
            'network_id' => $this->network_id,
            'company_name' => $this->company_name,
            'username' => $this->username,
            'api_type' => $this->api_type,
            'website' => $this->website,
            'created_by' => $this->created_by,
            'last_updated_by' => $this->last_updated_by,
            'created' => $this->created,
            'updated' => $this->updated,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getStatus(): string { return $this->status; }
    public function getAffiliateId(): ?int { return $this->affiliate_id; }
    public function getName(): string { return $this->name; }
    public function getNetworkId(): ?string { return $this->network_id; }
    public function getCompanyName(): ?string { return $this->company_name; }
    public function getUsername(): ?string { return $this->username; }
    public function getApiType(): ?string { return $this->api_type; }
    public function getApiKey(): ?string { return $this->api_key; }
    public function getApiSecret(): ?string { return $this->api_secret; }
    public function getWebsite(): ?string { return $this->website; }
    public function getCreatedBy(): ?int { return $this->created_by; }
    public function getLastUpdatedBy(): ?int { return $this->last_updated_by; }
    public function getCreated(): ?string { return $this->created; }
    public function getUpdated(): ?string { return $this->updated; }
}

