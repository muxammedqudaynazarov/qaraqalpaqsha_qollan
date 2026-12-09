<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ContentResource;
use App\Models\Author;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use App\Support\ContentSanitizer;
use App\Support\DailyLimits;
use App\Support\PublicContent;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Barcha kontent turlari uchun yagona CRUD (spec 5.4 admin, reja Task 4). */
class ContentController extends Controller
{
    public function index(Request $request, ContentType $type): AnonymousResourceCollection
    {
        $class = $type->modelClass();
        $this->authorize('viewAny', $class);
        $request->validate(['status' => ['nullable', Rule::enum(ContentStatus::class)]]);

        $user = $request->user();
        $items = $class::query()->with($type->adminRelations())
            ->when(! $user->canReview() || $request->boolean('mine'), fn (Builder $q) => $q->where('author_id', $user->id))
            ->when($request->string('status')->value(), fn (Builder $q, string $s) => $q->where('status', $s))
            ->when($request->string('language')->value(), fn (Builder $q, string $slug) => $type->filterByLanguage($q, $slug))
            ->when($type === ContentType::ReferenceEntries && $request->boolean('top_level'), fn (Builder $q) => $q->whereNull('parent_id'))
            ->when($request->string('q')->value(), fn (Builder $q, string $term) => $q->where(
                'title', 'ILIKE', '%'.str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $term).'%'
            ))
            ->orderByDesc('updated_at')->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return ContentResource::collection($items);
    }

    public function store(Request $request, ContentType $type): JsonResponse
    {
        $class = $type->modelClass();
        $this->authorize('create', $class);
        DailyLimits::ensureContent($request->user());
        $data = $request->validate($type->rules(creating: true));
        $this->guardAuthorship($request, $data);

        $model = new $class;
        $model->author_id = $request->user()->id;
        $model->status = ContentStatus::Draft;

        return (new ContentResource($this->persist($request, $type, $model, $data)))
            ->response()->setStatusCode(201);
    }

    public function show(ContentType $type, int $id): ContentResource
    {
        $model = $this->find($type, $id);
        $this->authorize('view', $model);

        return new ContentResource($model);
    }

    public function update(Request $request, ContentType $type, int $id): ContentResource
    {
        $model = $this->find($type, $id);
        $this->authorize('update', $model);
        $data = $request->validate($type->rules(creating: false));
        $this->guardAuthorship($request, $data);

        if (! $request->user()->canReview()) {
            unset($data['slug']); // mavjud manzilni faqat muharrir o'zgartiradi
        }

        return new ContentResource($this->persist($request, $type, $model, $data));
    }

    public function destroy(ContentType $type, int $id): Response
    {
        $model = $this->find($type, $id);
        $this->authorize('delete', $model);
        if ($model instanceof ReferenceEntry && $model->children()->exists()) {
            throw ValidationException::withMessages(['parent_id' => 'Aldın usı tegtiń atributların óshiriń.']);
        }
        $model->delete();

        return response()->noContent();
    }

    public static function find(ContentType $type, int $id): Model
    {
        return $type->modelClass()::with($type->adminRelations())->findOrFail($id);
    }

    /** Maydonlarni to'ldiradi, HTML'ni tozalaydi, slug va bog'lanishlarni tekshirib saqlaydi. */
    private function persist(Request $request, ContentType $type, Model $model, array $data): Model
    {
        // Bo'sh qoldirilgan tartib raqamlari — 0 (ustunlar NOT NULL, standart 0).
        foreach (['sort_order', 'position'] as $order) {
            if (array_key_exists($order, $data) && $data[$order] === null) {
                $data[$order] = 0;
            }
        }

        foreach (['title', ...$type->fields()] as $field) {
            if (array_key_exists($field, $data)) {
                $model->{$field} = in_array($field, $type->htmlFields(), true)
                    ? ContentSanitizer::clean($data[$field])
                    : $data[$field];
            }
        }

        if ($model instanceof ReferenceEntry) {
            $this->guardParent($model);
            if ($model->isDirty('group_id')) {
                $model->language_id = ReferenceGroup::whereKey($model->group_id)->value('language_id');
            }
        }

        if (! empty($data['slug']) && $data['slug'] !== $model->slug) {
            if ($model->isSlugTaken($data['slug'])) {
                throw ValidationException::withMessages(['slug' => 'Bul mánzil (slug) bánt.']);
            }
            $model->slug = $data['slug'];
        }

        $this->guardRelatedEntries($model, $data);

        $creating = ! $model->exists;
        DB::transaction(function () use ($request, $type, $model, $data, $creating) {
            $model->save();
            foreach ($type->syncFields() as $input => $relation) {
                if (array_key_exists($input, $data)) {
                    $model->{$relation}()->sync($data[$input] ?? []);
                }
            }
            if ($type->hasAuthors()) {
                $this->syncAuthors($request, $model, $data, $creating);
            }
        });

        return $model->fresh($type->adminRelations());
    }

    /** Volontyor avtor belgilay olmaydi: o'zi avtomatik avtor bo'ladi (foydalanuvchi qarori, 2026-12-09). */
    private function guardAuthorship(Request $request, array $data): void
    {
        if (! $request->user()->canReview() && (array_key_exists('authors', $data) || array_key_exists('author_ids', $data))) {
            throw ValidationException::withMessages(['authors' => 'Avtorlardı tek redaktor yamasa admin belgileydi.']);
        }
    }

    /** Yaratishda mualliflar berilmasa — yaratuvchining o'zi (spec 11). */
    private function syncAuthors(Request $request, Model $model, array $data, bool $creating): void
    {
        if (array_key_exists('authors', $data)) {
            $data['author_ids'] = array_map(fn (array $item) => self::resolveAuthor($item), $data['authors'] ?? []);
        }

        $ids = $data['author_ids'] ?? null;
        if ($creating && empty($ids)) {
            $ids = [Author::forUser($request->user())->id];
        }
        if ($ids === null && ! array_key_exists('author_ids', $data)) {
            return;
        }

        $model->syncAuthors(array_map('intval', $ids ?? []));
    }

    /** Bir daraja: teg → atribut. Atributga atribut yoki atributli tegni boshqa tegga qo'yib bo'lmaydi. */
    private function guardParent(ReferenceEntry $entry): void
    {
        if ($entry->parent_id === null) {
            if ($entry->group_id === null) {
                throw ValidationException::withMessages(['group_id' => 'Topardı saylań.']);
            }

            return;
        }

        $parent = ReferenceEntry::find($entry->parent_id);
        $invalid = match (true) {
            $parent === null => 'Ata teg tabılmadı.',
            $entry->exists && $parent->id === $entry->id => 'Teg óziniń atributı bola almaydı.',
            $parent->parent_id !== null => 'Atributqa atribut qosıw múmkin emes — ata teg saylań.',
            $entry->exists && $entry->children()->exists() => 'Atributları bar tegti basqa tegke kirgiziw múmkin emes.',
            default => null,
        };
        if ($invalid !== null) {
            throw ValidationException::withMessages(['parent_id' => $invalid]);
        }

        $entry->group_id = $parent->group_id;
        $entry->language_id = $parent->language_id;
    }

    /** `{id}` — mavjud muallif; `{name}` — shu nomdagi muallif (katta-kichik harfsiz) yoki yangi tashqi muallif. */
    private static function resolveAuthor(array $item): int
    {
        if (! empty($item['id'])) {
            return (int) $item['id'];
        }

        $name = preg_replace('/\s+/u', ' ', trim((string) $item['name']));

        return Author::whereRaw('lower(name) = ?', [mb_strtolower($name)])->orderBy('id')->value('id')
            ?? Author::create(['name' => $name])->id;
    }

    private function guardRelatedEntries(Model $model, array $data): void
    {
        if (! $model instanceof ReferenceEntry || empty($data['related_ids'])) {
            return;
        }

        $foreign = ReferenceEntry::whereIn('id', $data['related_ids'])
            ->where('language_id', '!=', $model->language_id)->exists();

        if ($foreign) {
            throw ValidationException::withMessages(['related_ids' => 'Baylanıslı jazıwlar tek usı tilden bolıwı kerek.']);
        }
    }
}
