<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pet;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $query = Pet::query()->latest();

        if ($user->role !== 'admin') {
            $owner = $user->owner;

            if (!$owner) {
                return response()->json([]);
            }

            $query->where('owner_id', $owner->id);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'owner_id' => ['sometimes', 'nullable', 'integer', 'exists:owners,id'],
            'owner_firebase_id' => ['nullable', 'string', 'max:255'],
            'species' => ['required', 'string', 'max:100'],
            'breed' => ['nullable', 'string', 'max:255'],
            'age' => ['nullable', 'numeric', 'min:0', 'max:30'],
            'gender' => ['nullable', Rule::in(['Male', 'Female'])],
            'weight' => ['nullable', 'numeric', 'min:0'],
            'image' => ['nullable', 'string', 'max:2048'],
            'description' => ['nullable', 'string'],
        ]);

        if ($user->role !== 'admin') {
            $owner = $user->owner;

            if (!$owner) {
                return response()->json([
                    'message' => 'Your owner profile has not been set up.',
                ], 403);
            }

            // Ignore any owner_id submitted by the client.
            $validated['owner_id'] = $owner->id;
        }

        $pet = Pet::create($validated);

        return response()->json($pet, 201);
    }

    public function show(Request $request, Pet $pet)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            (!$user->owner || (int) $pet->owner_id !== (int) $user->owner->id)
        ) {
            return response()->json([
                'message' => 'You are not authorized to access this pet.',
            ], 403);
        }

        return response()->json($pet);
    }

    public function update(Request $request, Pet $pet)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            (!$user->owner || (int) $pet->owner_id !== (int) $user->owner->id)
        ) {
            return response()->json([
                'message' => 'You are not authorized to update this pet.',
            ], 403);
        }

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'owner_id' => ['sometimes', 'nullable', 'integer', 'exists:owners,id'],
            'owner_firebase_id' => ['sometimes', 'nullable', 'string', 'max:255'],
            'species' => ['sometimes', 'required', 'string', 'max:100'],
            'breed' => ['sometimes', 'nullable', 'string', 'max:255'],
            'age' => ['sometimes', 'nullable', 'numeric', 'min:0', 'max:30'],
            'gender' => ['sometimes', 'nullable', Rule::in(['Male', 'Female'])],
            'weight' => ['sometimes', 'nullable', 'numeric', 'min:0'],
            'image' => ['sometimes', 'nullable', 'string', 'max:2048'],
            'description' => ['sometimes', 'nullable', 'string'],
        ]);

        if ($user->role !== 'admin') {
            // A regular user cannot transfer a pet to another owner.
            unset($validated['owner_id']);
        }

        $pet->update($validated);

        return response()->json($pet->fresh());
    }

    public function destroy(Request $request, Pet $pet)
    {
        $user = $request->user();

        if (
            $user->role !== 'admin' &&
            (!$user->owner || (int) $pet->owner_id !== (int) $user->owner->id)
        ) {
            return response()->json([
                'message' => 'You are not authorized to delete this pet.',
            ], 403);
        }

        $pet->delete();

        return response()->json([
            'message' => 'Pet deleted successfully.',
        ]);
    }
}
