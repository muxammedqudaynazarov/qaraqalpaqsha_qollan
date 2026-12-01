<?php

namespace App\Support;

use App\Jobs\RevalidateFrontend;

/**
 * Bitta so'rov davomidagi tag'larni yig'ib, javobdan keyin bitta so'rov bilan yuboradi
 * (navbat ishchisi talab qilinmaydi).
 */
class FrontendRevalidator
{
    /** @var array<string, true> */
    private array $tags = [];

    private bool $scheduled = false;

    public function add(string ...$tags): void
    {
        foreach ($tags as $tag) {
            $this->tags[$tag] = true;
        }

        if (! $this->scheduled) {
            $this->scheduled = true;
            app()->terminating(fn () => $this->flush());
        }
    }

    public function flush(): void
    {
        $tags = array_keys($this->tags);
        $this->tags = [];
        $this->scheduled = false;

        if ($tags !== []) {
            RevalidateFrontend::dispatchSync($tags);
        }
    }
}
