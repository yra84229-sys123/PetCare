<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    /**
     * Return all accounts for the admin dashboard.
     * Never expose passwords, Google IDs, or authentication tokens.
     */
    public function index()
    {
        return response()->json(
            User::query()
                ->select([
                    'id',
                    'name',
                    'email',
                    'phone',
                    'status',
                    'role',
                    'created_at',
                ])
                ->latest()
                ->get()
        );
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:255'],
            'status' => ['required', Rule::in(['Active', 'Inactive'])],
            'password' => ['required', 'string', 'min:8'],
        ]);

        $validated['email'] = strtolower($validated['email']);

        if ($validated['email'] === 'admin@petcare.com') {
            return response()->json([
                'message' => 'The administrator account already exists and cannot be created here.',
            ], 422);
        }

        // All accounts created here are regular users.
        $validated['role'] = 'user';

        $user = User::create($validated);

        return response()->json($this->userData($user), 201);
    }

    public function show(User $user)
    {
        return response()->json($this->userData($user));
    }

    public function update(Request $request, User $user)
    {
        // Protect the administrator account.
        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'The administrator account cannot be modified through user management.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'phone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'required', Rule::in(['Active', 'Inactive'])],
            'password' => ['sometimes', 'nullable', 'string', 'min:8'],
        ]);

        if (isset($validated['email'])) {
            $validated['email'] = strtolower($validated['email']);
        }

        if (empty($validated['password'])) {
            unset($validated['password']);
        } else {
            $validated['password'] = Hash::make($validated['password']);
        }

        // Never allow the request to change a user's role.
        unset($validated['role']);

        $user->update($validated);

        return response()->json($this->userData($user->fresh()));
    }

    public function destroy(User $user)
    {
        if ($user->role === 'admin') {
            return response()->json([
                'message' => 'The administrator account cannot be deleted.',
            ], 403);
        }

        $user->delete();

        return response()->json([
            'message' => 'User deleted successfully.',
        ]);
    }

    /**
     * Return only safe account fields.
     */
    private function userData(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'status' => $user->status,
            'role' => $user->role,
            'created_at' => $user->created_at,
        ];
    }
}
