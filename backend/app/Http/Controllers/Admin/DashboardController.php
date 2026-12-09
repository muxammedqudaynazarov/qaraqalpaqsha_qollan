<?php

namespace App\Http\Controllers\Admin;

use App\Enums\ContentStatus;
use App\Enums\ContentType;
use App\Http\Controllers\Controller;
use App\Models\EditSuggestion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $count = fn (ContentStatus $status) => collect(ContentType::cases())->mapWithKeys(
            fn (ContentType $t) => [$t->value => $t->modelClass()::where('status', $status->value)->count()]
        );

        $myDrafts = collect(ContentType::cases())->sum(
            fn (ContentType $t) => $t->modelClass()::where('status', ContentStatus::Draft->value)
                ->where('author_id', $request->user()->id)->count()
        );

        return response()->json(['data' => [
            'in_review' => $count(ContentStatus::InReview),
            'published' => $count(ContentStatus::Published),
            'my_drafts' => $myDrafts,
            'pending_suggestions' => EditSuggestion::pending()
                ->when(! $request->user()->canApprove(), fn ($q) => $q->where('user_id', $request->user()->id))->count(),
        ]]);
    }
}
