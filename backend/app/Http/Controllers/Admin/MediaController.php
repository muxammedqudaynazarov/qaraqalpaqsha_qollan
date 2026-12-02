<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Support\DailyLimits;
use App\Support\PublicContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/** Rasm yuklash: jpg/png/webp/gif, ≤ 5 MB, SVG yo'q; tasodifiy nom bilan (spec 5.1). */
class MediaController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $page = Media::latest('id')->paginate(PublicContent::perPage($request));

        return response()->json([
            'data' => $page->getCollection()->map(fn (Media $m) => $this->present($m)),
            'meta' => ['current_page' => $page->currentPage(), 'last_page' => $page->lastPage(), 'total' => $page->total()],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        DailyLimits::ensureMedia($request->user());
        $file = $request->validate([
            'file' => ['required', 'file', 'image', 'mimes:jpg,jpeg,png,webp,gif', 'max:5120'],
        ])['file'];

        $path = $file->storeAs('media', Str::random(40).'.'.$file->extension(), 'public');
        [$width, $height] = @getimagesize($file->getRealPath()) ?: [null, null];

        $media = Media::create([
            'path' => $path,
            'original_name' => mb_substr($file->getClientOriginalName(), 0, 255),
            'mime' => $file->getMimeType(),
            'size' => $file->getSize(),
            'width' => $width,
            'height' => $height,
            'uploaded_by' => $request->user()->id,
        ]);

        return response()->json(['data' => $this->present($media)], 201);
    }

    public function destroy(Request $request, int $id): Response
    {
        $media = Media::findOrFail($id);
        abort_unless($request->user()->canReview() || (int) $media->uploaded_by === (int) $request->user()->id, 403);

        Storage::disk('public')->delete($media->path);
        $media->delete();

        return response()->noContent();
    }

    private function present(Media $m): array
    {
        return [
            'id' => $m->id,
            'url' => $m->url(),
            'original_name' => $m->original_name,
            'mime' => $m->mime,
            'size' => (int) $m->size,
            'width' => $m->width,
            'height' => $m->height,
            'created_at' => $m->created_at?->toIso8601String(),
        ];
    }
}
