<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\Search\SearchResult;
use App\Services\Search\SearchService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class SearchController extends Controller
{
    public function __invoke(Request $request, SearchService $search): JsonResponse
    {
        $data = $request->validate([
            'q' => ['required', 'string', 'min:2', 'max:100'],
            'type' => ['nullable', Rule::in(SearchService::TYPES)],
        ]);

        $results = $search->search($data['q'], $data['type'] ?? null);

        return response()->json(['data' => [
            'query' => $data['q'],
            'results' => array_map(fn (SearchResult $r) => $r->toArray(), $results),
        ]]);
    }
}
