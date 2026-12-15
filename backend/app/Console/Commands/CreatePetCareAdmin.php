<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class CreatePetCareAdmin extends Command
{
    protected $signature = 'petcare:create-admin';

    protected $description = 'Create the single Pet Care administrator account';

    public function handle(): int
    {
        if (User::where('role', 'admin')->exists()) {
            $this->error('An admin account already exists. No changes were made.');
            return self::FAILURE;
        }

        $email = 'admin@petcare.com';

        if (User::where('email', $email)->exists()) {
            $this->error('The reserved admin email already belongs to a user.');
            $this->line('No account was changed. Contact your project administrator.');
            return self::FAILURE;
        }

        $name = $this->ask('Admin name', 'Pet Care Admin');
        $password = $this->secret('Enter admin password (minimum 12 characters)');
        $confirm = $this->secret('Confirm admin password');

        if ($password !== $confirm) {
            $this->error('Passwords do not match. No account was created.');
            return self::FAILURE;
        }

        $validator = Validator::make([
            'name' => $name,
            'password' => $password,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'confirmed', Password::min(12)],
        ]);

        // Validate password confirmation explicitly.
        $validator = Validator::make([
            'name' => $name,
            'password' => $password,
            'password_confirmation' => $confirm,
        ], [
            'name' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string', 'confirmed', Password::min(12)],
        ]);

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $error) {
                $this->error($error);
            }

            return self::FAILURE;
        }

        User::create([
            'name' => $name,
            'email' => $email,
            'password' => Hash::make($password),
            'status' => 'Active',
            'role' => 'admin',
        ]);

        $this->info('Admin account created successfully.');
        $this->line('Login email: ' . $email);
        $this->line('Keep your password private.');

        return self::SUCCESS;
    }
}
