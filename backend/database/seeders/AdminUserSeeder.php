<?php

namespace Database\Seeders;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = config('qollan.admin.email');
        $password = config('qollan.admin.password');

        if (blank($email) || blank($password) || User::where('email', $email)->exists()) {
            return;
        }

        User::create([
            'name' => config('qollan.admin.name'),
            'email' => $email,
            'password' => $password,
            'role' => Role::Admin,
            'is_active' => true,
        ]);
    }
}
