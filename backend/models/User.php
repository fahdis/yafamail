<?php
/**
 * User Model
 */

namespace Yafamail\Backend\Models;

use Yafamail\Backend\Utils\Database;

class User
{
    private ?int $id = null;
    private ?int $production_id = null;
    private string $master_access = 'Disabled';
    private string $status = 'Inactivated';
    private string $first_name = '';
    private string $last_name = '';
    private string $email = '';
    private string $password = '';
    private string $avatar_name = 'default.png';
    private ?string $created_by = null;
    private ?string $last_updated_by = null;
    private ?string $created = null;
    private ?string $updated = null;

    /**
     * Find user by email
     */
    public static function findByEmail(string $email): ?self
    {
        $sql = "SELECT * FROM admin.users WHERE email = :email LIMIT 1";
        $data = Database::queryFirst($sql, ['email' => $email], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Find user by ID
     */
    public static function findById(int $id): ?self
    {
        $sql = "SELECT * FROM admin.users WHERE id = :id LIMIT 1";
        $data = Database::queryFirst($sql, ['id' => $id], 'system');
        
        if (!$data) {
            return null;
        }

        return self::fromArray($data);
    }

    /**
     * Create user from array
     */
    public static function fromArray(array $data): self
    {
        $user = new self();
        $user->id = (int)($data['id'] ?? 0);
        $user->production_id = isset($data['production_id']) ? (int)$data['production_id'] : null;
        $user->master_access = $data['master_access'] ?? 'Disabled';
        $user->status = $data['status'] ?? 'Inactivated';
        $user->first_name = $data['first_name'] ?? '';
        $user->last_name = $data['last_name'] ?? '';
        $user->email = $data['email'] ?? '';
        $user->password = $data['password'] ?? '';
        $user->avatar_name = $data['avatar_name'] ?? 'default.png';
        $user->created_by = $data['created_by'] ?? null;
        $user->last_updated_by = $data['last_updated_by'] ?? null;
        $user->created = $data['created'] ?? $data['created_date'] ?? null;
        $user->updated = $data['updated'] ?? $data['last_updated_date'] ?? null;
        return $user;
    }

    /**
     * Check if user has roles
     */
    public function hasRoles(): bool
    {
        $sql = "SELECT COUNT(*) as count FROM admin.users_roles WHERE user_id = :user_id";
        $result = Database::queryFirst($sql, ['user_id' => $this->id], 'system');
        return (int)($result['count'] ?? 0) > 0;
    }

    /**
     * Convert to array (without password)
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'production_id' => $this->production_id,
            'master_access' => $this->master_access,
            'status' => $this->status,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'email' => $this->email,
            'avatar_name' => $this->avatar_name,
            'created_by' => $this->created_by,
            'last_updated_by' => $this->last_updated_by,
            'created' => $this->created,
            'updated' => $this->updated,
        ];
    }

    // Getters
    public function getId(): ?int { return $this->id; }
    public function getProductionId(): ?int { return $this->production_id; }
    public function getMasterAccess(): string { return $this->master_access; }
    public function getStatus(): string { return $this->status; }
    public function getFirstName(): string { return $this->first_name; }
    public function getLastName(): string { return $this->last_name; }
    public function getEmail(): string { return $this->email; }
    public function getPassword(): string { return $this->password; }
    public function getAvatarName(): string { return $this->avatar_name; }
    public function getCreatedBy(): ?string { return $this->created_by; }
    public function getLastUpdatedBy(): ?string { return $this->last_updated_by; }
    public function getCreated(): ?string { return $this->created; }
    public function getUpdated(): ?string { return $this->updated; }
}

