<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Modules\JenisSampah\Models\JenisSampah;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@RecycleHub.id'],
            [
                'name' => 'Admin Pengelola JenisSampah',
                'role' => UserRole::Admin,
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'nasabah@RecycleHub.id'],
            [
                'name' => 'Raka Pratama',
                'role' => UserRole::nasabah,
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );

        User::query()->updateOrCreate(
            ['email' => 'morgan@Yahoo.Vl'],
            [
                'name' => 'Arthur Morgan',
                'role' => UserRole::nasabah,
                'email_verified_at' => now(),
                'password' => 'password',
            ],
        );
    }
}
