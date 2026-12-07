<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Carbon;
use Laravel\Fortify\Contracts\PasskeyUser;
use Laravel\Fortify\PasskeyAuthenticatable;
use Laravel\Fortify\TwoFactorAuthenticatable;
use Spatie\Permission\Traits\HasRoles;

/**
 * @property int $id
 * @property string $name
 * @property string $email
 * @property Carbon|null $email_verified_at
 * @property string $password
 * @property string|null $two_factor_secret
 * @property string|null $two_factor_recovery_codes
 * @property Carbon|null $two_factor_confirmed_at
 * @property string|null $remember_token
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property 'student'|'admin'|'system_admin' $role
 * @property bool $has_custom_permissions
 */
#[Fillable(['name', 'email', 'password', 'role', 'has_custom_permissions'])]
#[Hidden(['password', 'two_factor_secret', 'two_factor_recovery_codes', 'remember_token'])]
class User extends Authenticatable implements PasskeyUser
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, PasskeyAuthenticatable, TwoFactorAuthenticatable;
    use HasRoles {
        hasPermissionTo as traitHasPermissionTo;
        getAllPermissions as traitGetAllPermissions;
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'two_factor_confirmed_at' => 'datetime',
            'has_custom_permissions' => 'boolean',
        ];
    }

    /**
     * Determine if user has the designated permission.
     * If granular direct permissions have been customized by a Super Admin,
     * those exact capabilities take precedence over default role assignments.
     */
    public function hasPermissionTo($permission, ?string $guardName = null): bool
    {
        if ($this->isSystemAdmin()) {
            return true;
        }

        if ($this->has_custom_permissions) {
            return $this->hasDirectPermission($permission);
        }

        return $this->traitHasPermissionTo($permission, $guardName);
    }

    /**
     * Return all effective permissions for this user.
     */
    public function getAllPermissions(): \Illuminate\Support\Collection
    {
        if ($this->has_custom_permissions) {
            return $this->loadMissing('permissions')->permissions->sort()->values();
        }

        return $this->traitGetAllPermissions();
    }

    /**
     * Get list of active permission names.
     */
    public function getActivePermissionsAttribute(): array
    {
        return $this->getAllPermissions()->pluck('name')->toArray();
    }

    /**
     * True for Student Affairs reviewers AND system administrators.
     * Evaluates permissions dynamically with fallback to role strings.
     */
    public function isAdmin(): bool
    {
        return $this->isSystemAdmin()
            || $this->hasRole('Admin')
            || $this->hasRole('Student Affairs Admin')
            || $this->can('review applications')
            || in_array($this->role, ['admin', 'system_admin'], true);
    }

    public function isStudentPresident(): bool
    {
        return $this->hasRole('Student President')
            || $this->hasRole('Organization President');
    }

    /**
     * Account is pending if user is a student without an assigned role from a Super Admin.
     */
    public function isPending(): bool
    {
        if ($this->isSystemAdmin() || $this->isAdmin()) {
            return false;
        }

        return ! $this->roles()->exists();
    }

    public function isStudent(): bool
    {
        return ! $this->isAdmin();
    }

    /**
     * True only for System Administrators (Super Admin Spatie role or legacy system_admin column).
     */
    public function isSystemAdmin(): bool
    {
        return $this->hasRole('Super Admin')
            || $this->role === 'system_admin';
    }

    public function applications(): HasMany
    {
        return $this->hasMany(OrganizationApplication::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(ApplicationReview::class, 'admin_id');
    }
}
