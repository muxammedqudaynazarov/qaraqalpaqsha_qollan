<?php

// Ochiq API (spec 5.1): istalgan origin, cookie'siz. Admin API'ning CORS'i AdminCors middleware'ida.
return [
    'paths' => ['api/v1/*'],
    'allowed_methods' => ['GET', 'POST', 'OPTIONS'],
    'allowed_origins' => ['*'],
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 600,
    'supports_credentials' => false,
];
