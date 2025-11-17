<?php
/**
 * Offer Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class Offer
{
    private ?int $id = null;
    private string $status = 'Inactivated';
    private int $affiliate_network_id;
    private string $affiliate_network_name = '';
    private string $production_id = '';
    private string $campaign_id = '';
    private ?string $verticals_ids = null;
    private string $name = '';
    private string $countries = '';
    private ?string $description = null;
    private ?string $rules = null;
    private ?string $expiration_date = null;
    private string $type = '';
    private string $payout = '';
    private string $available_days = '';
    private bool $auto_sup = false;
    private ?string $default_suppression_link = null;
    private ?string $suppression_file = null;
    private ?string $created_by = null;
    private ?string $last_updated_by = null;
    private ?string $created_date = null;
    private ?string $last_updated_date = null;

    /**
     * Find offer by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM affiliate.offers WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create offer from array
     */
    public static function fromArray(array $data): self
    {
        $offer = new self();
        $offer->id = (int)($data['id'] ?? 0);
        $offer->status = $data['status'] ?? 'Inactivated';
        $offer->affiliate_network_id = (int)($data['affiliate_network_id'] ?? 0);
        $offer->affiliate_network_name = $data['affiliate_network_name'] ?? '';
        $offer->production_id = $data['production_id'] ?? '';
        $offer->campaign_id = $data['campaign_id'] ?? '';
        $offer->verticals_ids = $data['verticals_ids'] ?? null;
        $offer->name = $data['name'] ?? '';
        $offer->countries = $data['countries'] ?? '';
        $offer->description = $data['description'] ?? null;
        $offer->rules = $data['rules'] ?? null;
        $offer->expiration_date = $data['expiration_date'] ?? null;
        $offer->type = $data['type'] ?? '';
        $offer->payout = $data['payout'] ?? '';
        $offer->available_days = $data['available_days'] ?? '';
        $offer->auto_sup = isset($data['auto_sup']) ? (bool)$data['auto_sup'] : false;
        $offer->default_suppression_link = $data['default_suppression_link'] ?? null;
        $offer->suppression_file = $data['suppression_file'] ?? null;
        $offer->created_by = $data['created_by'] ?? null;
        $offer->last_updated_by = $data['last_updated_by'] ?? null;
        $offer->created_date = $data['created_date'] ?? null;
        $offer->last_updated_date = $data['last_updated_date'] ?? null;
        return $offer;
    }

    /**
     * Convert to array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'affiliate_network_id' => $this->affiliate_network_id,
            'affiliate_network_name' => $this->affiliate_network_name,
            'production_id' => $this->production_id,
            'campaign_id' => $this->campaign_id,
            'verticals_ids' => $this->verticals_ids,
            'name' => $this->name,
            'countries' => $this->countries,
            'description' => $this->description,
            'rules' => $this->rules,
            'expiration_date' => $this->expiration_date,
            'type' => $this->type,
            'payout' => $this->payout,
            'available_days' => $this->available_days,
            'auto_sup' => $this->auto_sup,
            'default_suppression_link' => $this->default_suppression_link,
            'suppression_file' => $this->suppression_file,
            'created_by' => $this->created_by,
            'last_updated_by' => $this->last_updated_by,
            'created_date' => $this->created_date,
            'last_updated_date' => $this->last_updated_date,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getStatus(): string { return $this->status; }
    public function getAffiliateNetworkId(): int { return $this->affiliate_network_id; }
    public function getAffiliateNetworkName(): string { return $this->affiliate_network_name; }
    public function getProductionId(): string { return $this->production_id; }
    public function getCampaignId(): string { return $this->campaign_id; }
    public function getName(): string { return $this->name; }
    public function getCountries(): string { return $this->countries; }
    public function getDescription(): ?string { return $this->description; }
    public function getType(): string { return $this->type; }
    public function getPayout(): string { return $this->payout; }
}

