<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\StaffResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Xodimlar hisoblari (faqat admin). Ochiq ro'yxatdan o'tish yo'q (spec 5.3). */
class UserController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('manage-users');

        return response()->json(['data' => StaffResource::collection(User::orderBy('name')->get())]);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', 'unique:users,email'],
            'role' => ['required', Rule::enum(Role::class)],
        ]);

        $password = self::temporaryPassword();
        $user = User::create($data + ['password' => $password, 'must_change_password' => true, 'is_active' => true]);

        return $this->withPassword($user, $password, 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        Gate::authorize('manage-users');
        $user = User::findOrFail($id);
        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:120'],
            'role' => ['sometimes', Rule::enum(Role::class)],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        // Admin o'zini bloklab yoki rolini tushirib, tizimni egasiz qoldirmasin.
        if ($user->is($request->user()) && ((isset($data['is_active']) && ! $data['is_active'])
            || (isset($data['role']) && $data['role'] !== Role::Admin->value))) {
            throw ValidationException::withMessages(['role' => 'Óz hisabıńızdı bloklaw yamasa rolin túsiriw múmkin emes.']);
        }

        $user->update($data);

        return response()->json(['data' => new StaffResource($user->fresh())]);
    }

    public function resetPassword(int $id): JsonResponse
    {
        Gate::authorize('manage-users');
        $user = User::findOrFail($id);
        $password = self::temporaryPassword();
        $user->forceFill(['password' => $password, 'must_change_password' => true])->save();

        return $this->withPassword($user, $password, 200);
    }

    private function withPassword(User $user, string $password, int $status): JsonResponse
    {
        $data = (new StaffResource($user->fresh()))->resolve() + ['temporary_password' => $password];

        return response()->json(['data' => $data], $status);
    }

    private static function temporaryPassword(): string
    {
        return Str::password(16, symbols: false);
    }
}
