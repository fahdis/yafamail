<?php
/**
 * Data List Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class DataList
{
    private ?int $id = null;
    private string $status = 'Inactivated';
    private int $data_provider_id;
    private string $data_provider_name = '';
    private string $name = '';
    private string $table_name = '';
    private string $table_schema = '';
    private int $isp_id;
    private string $isp_name = '';
    private ?int $total_count = null;
    private string $encrypt_emails = 'No';
    private ?string $created_by = null;
    private ?string $last_updated_by = null;
    private ?string $created_date = null;
    private ?string $last_updated_date = null;

    /**
     * Find data list by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM lists.data_lists WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create data list from array
     */
    public static function fromArray(array $data): self
    {
        $list = new self();
        $list->id = (int)($data['id'] ?? 0);
        $list->status = $data['status'] ?? 'Inactivated';
        $list->data_provider_id = (int)($data['data_provider_id'] ?? 0);
        $list->data_provider_name = $data['data_provider_name'] ?? '';
        $list->name = $data['name'] ?? '';
        $list->table_name = $data['table_name'] ?? '';
        $list->table_schema = $data['table_schema'] ?? '';
        $list->isp_id = (int)($data['isp_id'] ?? 0);
        $list->isp_name = $data['isp_name'] ?? '';
        $list->total_count = isset($data['total_count']) ? (int)$data['total_count'] : null;
        $list->encrypt_emails = $data['encrypt_emails'] ?? 'No';
        $list->created_by = $data['created_by'] ?? null;
        $list->last_updated_by = $data['last_updated_by'] ?? null;
        $list->created_date = $data['created_date'] ?? null;
        $list->last_updated_date = $data['last_updated_date'] ?? null;
        return $list;
    }

    /**
     * Convert to array
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'status' => $this->status,
            'data_provider_id' => $this->data_provider_id,
            'data_provider_name' => $this->data_provider_name,
            'name' => $this->name,
            'table_name' => $this->table_name,
            'table_schema' => $this->table_schema,
            'isp_id' => $this->isp_id,
            'isp_name' => $this->isp_name,
            'total_count' => $this->total_count,
            'encrypt_emails' => $this->encrypt_emails,
            'created_by' => $this->created_by,
            'last_updated_by' => $this->last_updated_by,
            'created_date' => $this->created_date,
            'last_updated_date' => $this->last_updated_date,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getStatus(): string { return $this->status; }
    public function getDataProviderId(): int { return $this->data_provider_id; }
    public function getDataProviderName(): string { return $this->data_provider_name; }
    public function getName(): string { return $this->name; }
    public function getTableName(): string { return $this->table_name; }
    public function getTableSchema(): string { return $this->table_schema; }
    public function getIspId(): int { return $this->isp_id; }
    public function getIspName(): string { return $this->isp_name; }
    public function getTotalCount(): ?int { return $this->total_count; }
    public function getEncryptEmails(): string { return $this->encrypt_emails; }
}

