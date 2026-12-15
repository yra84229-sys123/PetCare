<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')
            ->stateless()
            ->redirect();
    }

    public function callback()
    {
        try {
            $googleUser = Socialite::driver('google')
                ->stateless()
                ->user();

            $email = strtolower(trim((string) $googleUser->getEmail()));
            $name = trim((string) $googleUser->getName());
            $googleId = (string) $googleUser->getId();

            if (
                $email === '' ||
                $name === '' ||
                $googleId === '' ||
                !filter_var($email, FILTER_VALIDATE_EMAIL)
            ) {
                return $this->frontendError('google_profile_incomplete');
            }

            // Only accept Google accounts with verified email addresses.
            $googleResponse = $googleUser->user ?? [];

            $emailVerified = filter_var(
                $googleResponse['email_verified'] ?? false,
                FILTER_VALIDATE_BOOLEAN
            );

            if (!$emailVerified) {
                return $this->frontendError('google_email_not_verified');
            }

            // First, look for a user already linked to this Google identity.
            $user = User::where('google_id', $googleId)->first();

            if ($user) {
                // Google login is only allowed for active regular users.
                if (
                    $user->role !== 'user' ||
                    $user->status !== 'Active'
                ) {
                    return $this->frontendError('account_cannot_sign_in');
                }

                // Do not allow a linked Google identity to change its email.
                if (strtolower(trim($user->email)) !== $email) {
                    return $this->frontendError('google_email_mismatch');
                }
            } else {
                // No Google identity is linked yet. Check the email account.
                $existingUser = User::where('email', $email)->first();

                if ($existingUser) {
                    // Never allow Google login to an admin or inactive account.
                    if (
                        $existingUser->role !== 'user' ||
                        $existingUser->status !== 'Active'
                    ) {
                        return $this->frontendError('account_cannot_sign_in');
                    }

                    // Do not replace a different Google identity already linked.
                    if (
                        $existingUser->google_id !== null &&
                        $existingUser->google_id !== '' &&
                        $existingUser->google_id !== $googleId
                    ) {
                        return $this->frontendError(
                            'google_account_already_linked'
                        );
                    }

                    // Link this verified Google identity to the existing user.
                    $existingUser->google_id = $googleId;

                    if (!$existingUser->email_verified_at) {
                        $existingUser->email_verified_at = now();
                    }

                    $existingUser->save();

                    $user = $existingUser;
                } else {
                    // Create a new regular user for a new Google email.
                    $user = User::create([
                        'name' => $name,
                        'email' => $email,
                        'google_id' => $googleId,
                        'password' => Hash::make(Str::random(64)),
                        'phone' => null,
                        'status' => 'Active',
                        'role' => 'user',
                        'email_verified_at' => now(),
                    ]);
                }
            }

            // Generate a short-lived, one-time login exchange code.
            // Never expose the Sanctum token in the redirect URL.
            $code = Str::random(64);

            Cache::put(
                'google_login_code:' . hash('sha256', $code),
                $user->id,
                now()->addMinutes(2)
            );

            $frontendUrl = rtrim(
                config(
                    'services.google.frontend_url',
                    env('FRONTEND_URL', 'http://localhost:5173')
                ),
                '/'
            );

            return redirect()->away(
                $frontendUrl . '/#/google-callback?code=' . urlencode($code)
            );
        } catch (Throwable $e) {
            report($e);

            return $this->frontendError('google_login_failed');
        }
    }

    public function exchange(Request $request)
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'min:32', 'max:128'],
        ]);

        $key = 'google_login_code:' . hash('sha256', $validated['code']);
        $userId = Cache::pull($key);

        if (!$userId) {
            return response()->json([
                'message' => 'This Google login code is invalid or expired.',
            ], 401);
        }

        $user = User::find($userId);

        if (
            !$user ||
            $user->status !== 'Active' ||
            $user->role !== 'user'
        ) {
            return response()->json([
                'message' => 'This account cannot sign in.',
            ], 403);
        }

        $token = $user->createToken('petcare-google-login')->plainTextToken;

        return response()->json([
            'token' => $token,
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'status' => $user->status,
                'role' => $user->role,
            ],
        ]);
    }

    private function frontendError(string $error)
    {
        $frontendUrl = rtrim(
            config(
                'services.google.frontend_url',
                env('FRONTEND_URL', 'http://localhost:5173')
            ),
            '/'
        );

        return redirect()->away(
            $frontendUrl . '/#/login?google_error=' . urlencode($error)
        );
    }
}
