<?php

namespace App\Jobs;

use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/** Next.js'ga qaysi kesh tag'larini yangilashni aytadi (spec 5.1). Xato saytni to'xtatmaydi. */
class RevalidateFrontend
{
    use Dispatchable;

    /** @param list<string> $tags */
    public function __construct(public array $tags) {}

    public function handle(): void
    {
        $url = config('qollan.frontend.revalidate_url');
        if (blank($url) || $this->tags === []) {
            return;
        }

        try {
            Http::timeout(5)
                ->withHeaders(['X-Revalidate-Secret' => (string) config('qollan.frontend.revalidate_secret')])
                ->post($url, ['tags' => $this->tags])
                ->throw();
        } catch (Throwable $e) {
            Log::warning('Frontend revalidation failed', ['tags' => $this->tags, 'error' => $e->getMessage()]);
        }
    }
}
