<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Http\Resources\Admin\ContentResource;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

/** Holat o'tishlari: submit, approve, reject, unpublish (spec 5.3). */
class ContentWorkflowController extends Controller
{
    /** amal => [ruxsat, qaysi holatdan, qaysi holatga] */
    private const TRANSITIONS = [
        'submit' => ['submit', ContentStatus::Draft, ContentStatus::InReview],
        'approve' => ['review', ContentStatus::InReview, ContentStatus::Published],
        'reject' => ['review', ContentStatus::InReview, ContentStatus::Draft],
        'unpublish' => ['review', ContentStatus::Published, ContentStatus::Draft],
    ];

    public function __invoke(Request $request, ContentType $type, int $id, string $action): ContentResource
    {
        [$ability, $from, $to] = self::TRANSITIONS[$action];
        $model = ContentController::find($type, $id);
        $this->authorize($ability, $model);

        if ($model->status !== $from) {
            throw ValidationException::withMessages(['status' => "Bul ámel tek '{$from->value}' jaǵdayındaǵı kontentke qollanıladı."]);
        }

        $note = $action === 'reject'
            ? $request->validate(['review_note' => ['required', 'string', 'max:2000']])['review_note']
            : null;

        $model->status = $to;
        $model->review_note = $note;
        if ($ability === 'review') {
            $model->reviewed_by = $request->user()->id;
        }
        if ($action === 'approve') {
            $model->published_at ??= now();
        }
        $model->save();

        return new ContentResource($model->fresh(['author', 'reviewer']));
    }

    public static function actions(): array
    {
        return array_keys(self::TRANSITIONS);
    }
}
