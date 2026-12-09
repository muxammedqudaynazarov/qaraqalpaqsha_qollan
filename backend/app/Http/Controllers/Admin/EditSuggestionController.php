<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\EditSuggestionResource;
use App\Models\EditSuggestion;
use App\Support\ContentSanitizer;
use App\Support\Contributors;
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

/**
 * O'zgartirish takliflari (Wikipedia kabi): har qanday faol foydalanuvchi nashr qilingan materialga
 * taklif yuboradi, muharrir/admin farqni ko'rib qabul qiladi yoki rad etadi.
 */
class EditSuggestionController extends Controller
{
    /** Taklif formasi uchun materialning joriy matni. */
    public function target(ContentType $type, int $id): JsonResponse
    {
        $model = $this->visibleTarget($type, $id);

        return response()->json(['data' => [
            'type' => $type->value,
            'id' => $model->id,
            'title' => $model->title,
            'editable' => $type->suggestableFields(),
            'fields' => EditSuggestion::valuesOf($model, $type->suggestableFields()),
        ]]);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['status' => ['nullable', Rule::in(EditSuggestion::STATUSES)]]);
        $user = $request->user();

        $items = EditSuggestion::with(['suggestable', 'user', 'reviewer'])
            ->when(! $user->canApprove() || $request->boolean('mine'), fn (Builder $q) => $q->where('user_id', $user->id))
            ->when($request->string('status')->value(), fn (Builder $q, string $s) => $q->where('status', $s))
            ->orderByDesc('id')
            ->paginate(PublicContent::perPage($request))
            ->withQueryString();

        return EditSuggestionResource::collection($items);
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'type' => ['required', Rule::enum(ContentType::class)],
            'id' => ['required', 'integer'],
            'fields' => ['required', 'array'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
        $type = ContentType::from($request->input('type'));
        $editable = $type->suggestableFields();
        if ($editable === []) {
            throw ValidationException::withMessages(['type' => 'Bul túrdegi materialǵa usınıs jiberip bolmaydı.']);
        }

        $model = $this->visibleTarget($type, $request->integer('id'));
        $rules = collect($type->rules(creating: false))->only($editable)->mapWithKeys(fn ($r, $f) => ["fields.{$f}" => $r]);
        $request->validate(['fields' => ['array:'.implode(',', $editable)], ...$rules]);

        $user = $request->user();
        DailyLimits::ensureSuggestion($user);
        if (EditSuggestion::pending()->where('user_id', $user->id)->whereMorphedTo('suggestable', $model)->exists()) {
            throw ValidationException::withMessages(['id' => 'Bul material boyınsha usınısıńız tekseriwde turıptı.']);
        }

        $proposed = [];
        foreach ($request->input('fields') as $field => $value) {
            $value = in_array($field, $type->htmlFields(), true) && $value !== null ? ContentSanitizer::clean($value) : $value;
            if ($value !== $model->{$field}) {
                $proposed[$field] = $value;
            }
        }
        if ($proposed === []) {
            throw ValidationException::withMessages(['fields' => 'Hesh nárse ózgermedi.']);
        }

        $suggestion = EditSuggestion::create([
            'suggestable_type' => $model->getMorphClass(),
            'suggestable_id' => $model->getKey(),
            'user_id' => $user->id,
            'payload' => $proposed,
            'base' => EditSuggestion::valuesOf($model, array_keys($proposed)),
            'note' => $request->input('note'),
            'status' => EditSuggestion::PENDING,
        ]);

        return (new EditSuggestionResource($suggestion->load(['suggestable', 'user'])))->response()->setStatusCode(201);
    }

    public function show(Request $request, int $id): EditSuggestionResource
    {
        $suggestion = $this->find($id);
        abort_unless($request->user()->canApprove() || $suggestion->user_id === $request->user()->id, 403);

        return (new EditSuggestionResource($suggestion))->detailed();
    }

    /** Taklifni materialga qo'llaydi; RevisionObserver tarixga yozadi, RevalidateObserver saytni yangilaydi. */
    public function accept(Request $request, int $id): EditSuggestionResource
    {
        $suggestion = $this->decidable($request, $id);
        $target = $suggestion->suggestable;
        if (! $target) {
            throw ValidationException::withMessages(['id' => 'Material óshirilgen.']);
        }
        $type = ContentType::fromModel($target);

        DB::transaction(function () use ($request, $suggestion, $target, $type) {
            // Kim, qaysi qismni o'zgartirdi — sahifada [1], [2] bo'lib ko'rinadi.
            $target->contributions()->create([
                'user_id' => $suggestion->user_id,
                'name' => $suggestion->user?->author?->name ?? $suggestion->user?->name ?? '—',
                'edit_suggestion_id' => $suggestion->id,
                'parts' => Contributors::parts($target, $suggestion->payload),
            ]);
            foreach ($suggestion->payload as $field => $value) {
                $target->{$field} = in_array($field, $type->htmlFields(), true) && $value !== null ? ContentSanitizer::clean($value) : $value;
            }
            $target->save();
            $this->decide($request, $suggestion, EditSuggestion::ACCEPTED);
        });

        return (new EditSuggestionResource($suggestion->fresh(['suggestable', 'user', 'reviewer'])))->detailed();
    }

    public function reject(Request $request, int $id): EditSuggestionResource
    {
        $suggestion = $this->decidable($request, $id);
        $this->decide($request, $suggestion, EditSuggestion::REJECTED);

        return (new EditSuggestionResource($suggestion->fresh(['suggestable', 'user', 'reviewer'])))->detailed();
    }

    /** Muallif o'z taklifini tekshiruvdan oldin qaytarib oladi. */
    public function destroy(Request $request, int $id): Response
    {
        $suggestion = $this->find($id);
        abort_unless($suggestion->user_id === $request->user()->id, 403);
        abort_unless($suggestion->isPending(), 409, 'Usınıs tekserilip bolǵan.');
        $suggestion->delete();

        return response()->noContent();
    }

    private function find(int $id): EditSuggestion
    {
        return EditSuggestion::with(['suggestable', 'user', 'reviewer'])->findOrFail($id);
    }

    private function decidable(Request $request, int $id): EditSuggestion
    {
        abort_unless($request->user()->canApprove(), 403);
        $request->validate(['review_note' => ['nullable', 'string', 'max:1000']]);
        $suggestion = $this->find($id);
        abort_unless($suggestion->isPending(), 409, 'Usınıs tekserilip bolǵan.');

        return $suggestion;
    }

    private function decide(Request $request, EditSuggestion $suggestion, string $status): void
    {
        $suggestion->update([
            'status' => $status,
            'reviewer_id' => $request->user()->id,
            'review_note' => $request->input('review_note'),
            'reviewed_at' => now(),
        ]);
    }

    /** Faqat saytda ko'rinadigan (nashr qilingan) material. */
    private function visibleTarget(ContentType $type, int $id): Model
    {
        return $type->publicQuery()->whereKey($id)->firstOrFail();
    }
}
