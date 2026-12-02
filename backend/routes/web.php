<?php

use App\Http\Controllers\Auth\OAuthController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

// Google/Yandex orqali kirish (spec 11). Provayder kalitlari bo'lmasa 404.
Route::middleware('throttle:30,1')->prefix('auth/{provider}')->whereIn('provider', ['google', 'yandex'])->group(function () {
    Route::get('redirect', [OAuthController::class, 'redirect'])->name('oauth.redirect');
    Route::get('callback', [OAuthController::class, 'callback'])->name('oauth.callback');
});
