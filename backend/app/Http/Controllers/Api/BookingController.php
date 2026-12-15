<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class BookingController extends Controller
{
    private function authorizeBooking(Request $request, Booking $booking)
    {
        $user = $request->user();

        if ($user->role === 'admin') {
            return null;
        }

        $owner = $user->owner;

        if (!$owner || (int) $booking->owner_id !== (int) $owner->id) {
            return response()->json([
                'message' => 'You are not authorized to access this booking.',
            ], 403);
        }

        return null;
    }

    public function index(Request $request)
    {
        $user = $request->user();

        $query = Booking::with(['owner', 'pet'])->latest();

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
            'owner_id' => [
                'sometimes',
                'integer',
                'exists:owners,id',
            ],
            'pet_id' => [
                'nullable',
                'integer',
                'exists:pets,id',
            ],
            'service' => ['required', 'string', 'max:255'],
            'date' => ['required', 'date'],
            'time' => ['required', 'date_format:H:i'],
            'status' => [
                'sometimes',
                Rule::in([
                    'Pending',
                    'Confirmed',
                    'Completed',
                    'Cancelled',
                ]),
            ],
            'notes' => ['nullable', 'string', 'max:5000'],
        ]);

        if ($user->role !== 'admin') {
            $owner = $user->owner;

            if (!$owner) {
                return response()->json([
                    'message' => 'Your owner profile has not been set up.',
                ], 403);
            }

            // Users can book only for themselves.
            $validated['owner_id'] = $owner->id;

            // Users cannot choose or forge an administrative status.
            $validated['status'] = 'Pending';
        } else {
            if (empty($validated['owner_id'])) {
                return response()->json([
                    'message' => 'An owner is required for this booking.',
                ], 422);
            }

            $validated['status'] = $validated['status'] ?? 'Pending';
        }

        if (!empty($validated['pet_id'])) {
            $pet = \App\Models\Pet::find($validated['pet_id']);

            if (
                !$pet ||
                (int) $pet->owner_id !== (int) $validated['owner_id']
            ) {
                return response()->json([
                    'message' => 'The selected pet does not belong to this owner.',
                ], 422);
            }
        }

        $booking = Booking::create($validated);

        return response()->json(
            $booking->load(['owner', 'pet']),
            201
        );
    }

    public function show(Request $request, string $id)
    {
        $booking = Booking::with(['owner', 'pet'])->findOrFail($id);

        $denied = $this->authorizeBooking($request, $booking);

        if ($denied) {
            return $denied;
        }

        return response()->json($booking);
    }

    public function update(Request $request, string $id)
    {
        $booking = Booking::findOrFail($id);

        $denied = $this->authorizeBooking($request, $booking);

        if ($denied) {
            return $denied;
        }

        $user = $request->user();

        if ($user->role !== 'admin') {
            // Regular users may cancel their own booking only.
            $validated = $request->validate([
                'status' => [
                    'required',
                    Rule::in(['Cancelled']),
                ],
            ]);

            $booking->update(['status' => 'Cancelled']);

            return response()->json(
                $booking->fresh()->load(['owner', 'pet'])
            );
        }

        $validated = $request->validate([
            'owner_id' => [
                'sometimes',
                'required',
                'integer',
                'exists:owners,id',
            ],
            'pet_id' => [
                'sometimes',
                'nullable',
                'integer',
                'exists:pets,id',
            ],
            'service' => ['sometimes', 'required', 'string', 'max:255'],
            'date' => ['sometimes', 'required', 'date'],
            'time' => ['sometimes', 'required', 'date_format:H:i'],
            'status' => [
                'sometimes',
                'required',
                Rule::in([
                    'Pending',
                    'Confirmed',
                    'Completed',
                    'Cancelled',
                ]),
            ],
            'notes' => ['sometimes', 'nullable', 'string', 'max:5000'],
        ]);

        $ownerId = $validated['owner_id'] ?? $booking->owner_id;
        $petId = $validated['pet_id'] ?? $booking->pet_id;

        if ($petId !== null) {
            $pet = \App\Models\Pet::find($petId);

            if (!$pet || (int) $pet->owner_id !== (int) $ownerId) {
                return response()->json([
                    'message' => 'The selected pet does not belong to this owner.',
                ], 422);
            }
        }

        $booking->update($validated);

        return response()->json(
            $booking->fresh()->load(['owner', 'pet'])
        );
    }

    public function destroy(Request $request, string $id)
    {
        $booking = Booking::findOrFail($id);

        if ($request->user()->role !== 'admin') {
            return response()->json([
                'message' => 'Only an administrator can delete bookings.',
            ], 403);
        }

        $booking->delete();

        return response()->json([
            'message' => 'Booking deleted successfully.',
        ]);
    }
}
