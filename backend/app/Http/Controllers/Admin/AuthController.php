<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\StaffResource;
use App\Support\Emails;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    public function login(Request $request): StaffResource
    {
        // Sessiya faqat frontend (SANCTUM_STATEFUL_DOMAINS) so'rovlarida ochiladi; boshqalarga parol tekshirilmaydi.
        abort_unless($request->hasSession(), 403, 'Admin panelge tek sayt arqalı kiriń.');

        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = Emails::normalize($credentials['email']);
        $found = Auth::guard('web')->attempt([
            'email' => fn ($query) => $query->whereRaw('lower(email) = ?', [$email]),
            'password' => $credentials['password'],
        ]);
        if (! $found) {
            throw ValidationException::withMessages(['email' => 'Email yamasa parol qáte.']);
        }

        $user = Auth::guard('web')->user();
        if (! $user->is_active) {
            Auth::guard('web')->logout();
            abort(403, 'Hisap bloklanǵan.');
        }

        $request->session()->regenerate();

        return new StaffResource($user);
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->noContent();
    }

    public function me(Request $request): JsonResponse
    {
        return (new StaffResource($request->user()))->response()->setStatusCode(200);
    }

    public function changePassword(Request $request): Response
    {
        // Google/Yandex orqali kelgan (parolsiz) foydalanuvchi parolni birinchi marta o'rnatadi.
        $data = $request->validate([
            'current_password' => [$request->user()->password === null ? 'nullable' : 'required', 'current_password:web'],
            'password' => ['required', 'string', 'min:10', 'confirmed'],
        ]);

        $request->user()->forceFill([
            'password' => $data['password'],
            'must_change_password' => false,
        ])->save();

        return response()->noContent();
    }

    /** Ulangan xizmat hisobini uzish; kamida bitta kirish usuli (parol yoki boshqa xizmat) qolishi shart. */
    public function unlinkAccount(Request $request, string $provider): Response
    {
        $user = $request->user();
        $account = $user->socialAccounts()->where('provider', $provider)->firstOrFail();
        $others = $user->socialAccounts()->where('provider', '!=', $provider)->count();
        if ($user->password === null && $others === 0) {
            throw ValidationException::withMessages(['provider' => 'Keminde bir kiriw usılı qalıwı kerek: aldın parol ornatıń yamasa basqa xızmetti ulań.']);
        }
        $account->delete();

        return response()->noContent();
    }
}
