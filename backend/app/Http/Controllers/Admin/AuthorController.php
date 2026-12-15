<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\AuthorResource;
use App\Models\Author;
use App\Models\User;
use App\Services\AccountMerger;
use App\Support\AuthorProfile;
use App\Support\PublicAuthors;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\ValidationException;

/**
 * Mualliflar (spec 11): ro'yxat — har qanday xodimga (muallif tanlash uchun); tashqi (akkauntsiz)
 * muallifni qo'shish/tahrirlash/o'chirish — muharrir/admin; akkauntga bog'langan anketani — admin va
 * egasi; akkauntga bog'lash — faqat admin.
 */
class AuthorController extends Controller
{
    private const WITH = ['avatarMedia', 'coverMedia', 'user'];

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['q' => ['nullable', 'string', 'max:100']]);

        $authors = Author::query()->with(self::WITH)
            ->when($request->string('q')->trim()->value(), fn (Builder $q, string $term) => $q->where(
                'name', 'ILIKE', '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $term).'%'
            ))
            ->orderBy('name')->orderBy('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return AuthorResource::collection($authors);
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('manage-structure');
        $data = $this->validated($request, creating: true, withSlug: true);

        $author = new Author;
        $this->fill($author, $data);

        return (new AuthorResource($author->fresh(self::WITH)))->response()->setStatusCode(201);
    }

    public function show(int $id): AuthorResource
    {
        return $this->detailed(Author::with(self::WITH)->findOrFail($id));
    }

    public function update(Request $request, int $id): AuthorResource
    {
        $author = Author::findOrFail($id);
        // Bog'langan anketa — admin va egasi; tashqi muallif — muharrir/admin.
        $canManage = Gate::allows($author->user_id === null ? 'manage-structure' : 'manage-users');
        $isOwner = $author->user_id !== null && (int) $author->user_id === (int) $request->user()->id;
        abort_unless($canManage || $isOwner, 403);

        $data = $this->validated($request, creating: false, withSlug: $canManage);
        $this->fill($author, $data);

        return $this->detailed($author->fresh(self::WITH));
    }

    public function destroy(int $id): Response
    {
        Gate::authorize('manage-structure');
        $author = Author::findOrFail($id);
        if ($author->user_id !== null) {
            throw ValidationException::withMessages(['author' => 'Paydalanıwshı profilin óshiriw múmkin emes.']);
        }
        $author->delete();

        return response()->noContent();
    }

    /** Admin: shu avtorning barcha materiallarini boshqa avtorga o'tkazib, uni o'chiradi. */
    public function merge(Request $request, int $id, AccountMerger $merger): AuthorResource
    {
        Gate::authorize('manage-users');
        $data = $request->validate(['into' => ['required', 'integer', 'exists:authors,id']]);
        $into = $merger->mergeAuthors(Author::findOrFail($id), Author::findOrFail($data['into']));

        return new AuthorResource($into->load(self::WITH));
    }

    /** Admin: avtorni foydalanuvchi akkauntiga bog'laydi (uning o'z profili shu avtorga qo'shiladi) yoki ajratadi. */
    public function linkUser(Request $request, int $id, AccountMerger $merger): AuthorResource
    {
        Gate::authorize('manage-users');
        $data = $request->validate(['user_id' => ['present', 'nullable', 'integer', 'exists:users,id']]);
        $author = $merger->linkAuthor(Author::findOrFail($id), $data['user_id'] ? User::findOrFail($data['user_id']) : null);

        return $this->detailed($author->fresh(self::WITH));
    }

    /** Bitta avtor javobi — tayyor matn oldindan ko'rinishi uchun ochiq saytdagi faktlar bilan. */
    private function detailed(Author $author): AuthorResource
    {
        $author->setAttribute('public_stats', PublicAuthors::summary($author));

        return new AuthorResource($author);
    }

    public function me(Request $request): AuthorResource
    {
        return $this->detailed(Author::forUser($request->user())->load(self::WITH));
    }

    public function updateMe(Request $request): AuthorResource
    {
        $author = Author::forUser($request->user());
        $this->fill($author, $this->validated($request, creating: false, withSlug: false));

        return $this->detailed($author->fresh(self::WITH));
    }

    /** Avval tozalaydi (`@username`, bo'sh qatorlar), keyin tekshiradi. */
    private function validated(Request $request, bool $creating, bool $withSlug): array
    {
        $input = AuthorProfile::normalize($request->all());
        $rules = [
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'min:2', 'max:120'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:3000'],
            'avatar_media_id' => ['sometimes', 'nullable', 'integer', 'exists:media,id'],
        ] + AuthorProfile::rules($input)
          + ($withSlug ? ['slug' => ['sometimes', 'nullable', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/']] : []);

        return Validator::make($input, $rules)->validate();
    }

    private function fill(Author $author, array $data): void
    {
        foreach (['name', 'bio', 'avatar_media_id', 'cover_media_id', ...AuthorProfile::TEXT_FIELDS] as $field) {
            if (array_key_exists($field, $data)) {
                $author->{$field} = $data[$field];
            }
        }
        if (array_key_exists('education', $data)) {
            $author->education = AuthorProfile::entries($data['education'], ['school', 'field', 'start', 'end']);
        }
        if (array_key_exists('experience', $data)) {
            $author->experience = AuthorProfile::entries($data['experience'], ['org', 'role', 'start', 'end']);
        }
        if (array_key_exists('skills', $data)) {
            $author->skills = $data['skills'] ?: null;
        }
        if (array_key_exists('links', $data)) {
            $author->links = array_filter($data['links'] ?? [], fn ($v) => filled($v)) ?: null;
        }
        if (! empty($data['slug']) && $data['slug'] !== $author->slug) {
            if ($author->isSlugTaken($data['slug'])) {
                throw ValidationException::withMessages(['slug' => 'Bul mánzil (slug) bánt.']);
            }
            $author->slug = $data['slug'];
        }

        $author->save();
    }
}
