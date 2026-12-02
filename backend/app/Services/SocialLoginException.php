<?php

namespace App\Services;

use RuntimeException;

/** OAuth orqali kirish to'xtatildi; `reason` frontend `/login?error=` ga uzatiladi. */
class SocialLoginException extends RuntimeException
{
    public function __construct(public readonly string $reason)
    {
        parent::__construct($reason);
    }
}
