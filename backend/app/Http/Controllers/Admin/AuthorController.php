<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\AuthorResource;
use App\Models\Author;
use App\Services\AccountMerger;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

/**
 * Mualliflar (spec 11): ro'yxat — har qanday xodimga (muallif tanlash uchun); tashqi muallif
 * qo'shish, slug o'zgartirish, o'chirish — muharrir/admin; o'z profili — har kim.
 */
class AuthorController extends Controller
{
    public const LINK_KEYS = ['website', 'github', 'telegram'];

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['q' => ['nullable', 'string', 'max:100']]);

        $authors = Author::query()->with('avatarMedia')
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
        $data = $request->validate($this->rules(creating: true, withSlug: true));

        $author = new Author;
        $this->fill($author, $data);

        return (new AuthorResource($author->fresh('avatarMedia')))->response()->setStatusCode(201);
    }

    public function show(int $id): AuthorResource
    {
        return new AuthorResource(Author::with('avatarMedia')->findOrFail($id));
    }

    public function update(Request $request, int $id): AuthorResource
    {
        $author = Author::findOrFail($id);
        $canManage = Gate::allows('manage-structure');
        abort_unless($canManage || (int) $author->user_id === (int) $request->user()->id, 403);

        $data = $request->validate($this->rules(creating: false, withSlug: $canManage));
        $this->fill($author, $data);

        return new AuthorResource($author->fresh('avatarMedia'));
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

        return new AuthorResource($into->load('avatarMedia'));
    }

    public function me(Request $request): AuthorResource
    {
        return new AuthorResource(Author::forUser($request->user())->load('avatarMedia'));
    }

    public function updateMe(Request $request): AuthorResource
    {
        $author = Author::forUser($request->user());
        $this->fill($author, $request->validate($this->rules(creating: false, withSlug: false)));

        return new AuthorResource($author->fresh('avatarMedia'));
    }

    private function rules(bool $creating, bool $withSlug): array
    {
        return [
            'name' => [$creating ? 'required' : 'sometimes', 'string', 'min:2', 'max:120'],
            'bio' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'avatar_media_id' => ['sometimes', 'nullable', 'integer', 'exists:media,id'],
            'links' => ['sometimes', 'nullable', 'array:'.implode(',', self::LINK_KEYS)],
            'links.*' => ['nullable', 'url:https', 'max:255'],
        ] + ($withSlug ? ['slug' => ['sometimes', 'nullable', 'string', 'max:120', 'regex:/^[a-z0-9]+(?:-[a-z0-9]+)*$/']] : []);
    }

    private function fill(Author $author, array $data): void
    {
        foreach (['name', 'bio', 'avatar_media_id'] as $field) {
            if (array_key_exists($field, $data)) {
                $author->{$field} = $data[$field];
            }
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
