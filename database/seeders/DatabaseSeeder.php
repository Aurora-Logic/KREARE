<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([ContentSeeder::class, OpeningSeeder::class]);

        // No hard-coded credentials: the first admin comes from the environment,
        // or from `php artisan make:filament-user` when these are unset.
        if (filled(env('ADMIN_EMAIL')) && filled(env('ADMIN_PASSWORD'))) {
            User::query()->firstOrCreate(
                ['email' => env('ADMIN_EMAIL')],
                ['name' => env('ADMIN_NAME', 'KREARE Admin'), 'password' => env('ADMIN_PASSWORD'), 'role' => 'super_admin', 'is_active' => true],
            );
        }
    }
}
