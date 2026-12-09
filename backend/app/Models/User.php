<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use App\Enums\Role;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

#[Fillable(['name', 'email', 'password', 'role', 'is_active', 'must_change_password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected static function booted(): void
    {
        // Har bir foydalanuvchi — potensial muallif (spec 11).
        static::created(fn (User $user) => Author::forUser($user));
    }

    public function author(): HasOne
    {
        return $this->hasOne(Author::class);
    }

    public function socialAccounts(): HasMany
    {
        return $this->hasMany(SocialAccount::class);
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
            'role' => Role::class,
            'is_active' => 'boolean',
            'must_change_password' => 'boolean',
        ];
    }

    /** Muharrir yoki admin: kontentni tekshiradi va istalganini tahrirlaydi. */
    public function canReview(): bool
    {
        return in_array($this->role, [Role::Admin, Role::Editor], true);
    }

    /** Nashrni tasdiqlash (tekshiruv, takliflar, nashrdan olish, tiklash) — faqat admin. */
    public function canApprove(): bool
    {
        return $this->role === Role::Admin;
    }

    public function isAdmin(): bool
    {
        return $this->role === Role::Admin;
    }
}
