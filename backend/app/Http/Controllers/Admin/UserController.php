<?php

namespace App\Http\Controllers\Admin;

use App\Enums\Role;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\StaffResource;
use App\Models\User;
use App\Services\AccountMerger;
use App\Support\Emails;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Foydalanuvchilar (faqat admin): qidiruv, rol, bloklash (spec 5.3, 11). */
class UserController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        Gate::authorize('manage-users');
        $request->validate([
            'role' => ['nullable', Rule::enum(Role::class)],
            'active' => ['nullable', 'boolean'],
            'q' => ['nullable', 'string', 'max:100'],
        ]);

        $users = User::query()->with(['author', 'socialAccounts'])
            ->when($request->string('q')->trim()->value(), function (Builder $q, string $term) {
                $like = '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $term).'%';
                $q->where(fn (Builder $w) => $w->where('name', 'ILIKE', $like)->orWhere('email', 'ILIKE', $like));
            })
            ->when($request->string('role')->value(), fn (Builder $q, string $role) => $q->where('role', $role))
            ->when($request->filled('active'), fn (Builder $q) => $q->where('is_active', $request->boolean('active')))
            ->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return StaffResource::collection($users);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-users');
        $request->merge(['email' => Emails::normalize($request->input('email'))]);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', Emails::uniqueRule()],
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

    /** Admin: takrorlangan hisobni asosiysiga birlashtiradi (kirish usullari, materiallar, avtorlik ko'chadi). */
    public function merge(Request $request, int $id, AccountMerger $merger): StaffResource
    {
        Gate::authorize('manage-users');
        $data = $request->validate(['into' => ['required', 'integer', 'exists:users,id']]);
        $into = $merger->mergeUsers(User::findOrFail($id), User::findOrFail($data['into']), $request->user());

        return new StaffResource($into->load(['author', 'socialAccounts']));
    }
}
