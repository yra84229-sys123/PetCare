<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Owner;
use Illuminate\Http\Request;

class OwnerController extends Controller
{
    /**
     * Display owner profiles.
     * Admins can see all profiles; regular users see only their own.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return response()->json(
                Owner::latest()->get()
            );
        }

        $owner = $user->owner;

        return response()->json(
            $owner ? collect([$owner]) : collect()
        );
    }

    /**
     * Create an owner profile.
     * Regular users can create a profile only for their own account.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        if ($user->role !== 'admin' && $user->owner) {
            return response()->json([
                'message' => 'Your owner profile already exists.',
            ], 409);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:255'],
            'address' => ['nullable', 'string'],
        ]);

        if ($user->role !== 'admin') {
            // Never trust a user_id supplied by the frontend.
            $validated['user_id'] = $user->id;
        }

        $owner = Owner::create($validated);

        return response()->json($owner, 201);
    }

    /**
     * Display one owner profile.
     */
    public function show(Request $request, Owner $owner)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            (int) $owner->user_id !== (int) $user->id
        ) {
            return response()->json([
                'message' => 'You are not authorized to access this owner.',
            ], 403);
        }

        return response()->json($owner);
    }

    /**
     * Update an owner profile.
     */
    public function update(Request $request, Owner $owner)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            (int) $owner->user_id !== (int) $user->id
        ) {
            return response()->json([
                'message' => 'You are not authorized to update this owner.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'phone' => ['sometimes', 'nullable', 'string', 'max:255'],
            'address' => ['sometimes', 'nullable', 'string'],
        ]);

        // user_id is intentionally excluded from the validated fields.
        $owner->update($validated);

        return response()->json($owner->fresh());
    }

    /**
     * Delete an owner profile.
     * Only the administrator can delete owner records.
     */
    public function destroy(Request $request, Owner $owner)
    {
        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Only an administrator can delete owner records.',
            ], 403);
        }

        $owner->delete();

        return response()->json([
            'message' => 'Owner deleted successfully.',
        ]);
    }
}
