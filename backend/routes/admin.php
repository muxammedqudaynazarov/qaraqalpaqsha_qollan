<?php

use App\Http\Controllers\Admin;
use App\Http\Middleware\EnsurePasswordChanged;
use App\Http\Middleware\EnsureStaffIsActive;
use Illuminate\Support\Facades\Route;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

// Prefiks: /api/admin, nom: admin.* (bootstrap/app.php)
Route::middleware(EnsureFrontendRequestsAreStateful::class)->group(function () {
    Route::post('login', [Admin\AuthController::class, 'login'])->middleware('throttle:admin-login')->name('login');
    Route::post('register', [Admin\RegisterController::class, 'store'])->middleware('throttle:register')->name('register');
    Route::get('auth/config', [Admin\RegisterController::class, 'config'])->name('auth.config');

    Route::middleware(['auth:sanctum', EnsureStaffIsActive::class])->group(function () {
        Route::post('logout', [Admin\AuthController::class, 'logout'])->name('logout');
        Route::get('me', [Admin\AuthController::class, 'me'])->name('me');
        Route::put('me/password', [Admin\AuthController::class, 'changePassword'])->name('me.password');
        Route::delete('me/accounts/{provider}', [Admin\AuthController::class, 'unlinkAccount'])
            ->whereIn('provider', Admin\RegisterController::PROVIDERS)->name('me.accounts.unlink');
        Route::get('me/author', [Admin\AuthorController::class, 'me'])->name('me.author');
        Route::put('me/author', [Admin\AuthorController::class, 'updateMe'])->name('me.author.update');

        Route::middleware(EnsurePasswordChanged::class)->group(function () {
            Route::get('dashboard', Admin\DashboardController::class)->name('dashboard');
            Route::get('settings', [Admin\SettingsController::class, 'show'])->name('settings.show');
            Route::put('settings', [Admin\SettingsController::class, 'update'])->name('settings.update');
            Route::get('users', [Admin\UserController::class, 'index'])->name('users.index');
            Route::post('users', [Admin\UserController::class, 'store'])->name('users.store');
            Route::put('users/{id}', [Admin\UserController::class, 'update'])->whereNumber('id')->name('users.update');
            Route::post('users/{id}/reset-password', [Admin\UserController::class, 'resetPassword'])->whereNumber('id')->name('users.reset-password');
            Route::post('users/{id}/merge', [Admin\UserController::class, 'merge'])->whereNumber('id')->name('users.merge');
            Route::post('authors/{id}/merge', [Admin\AuthorController::class, 'merge'])->whereNumber('id')->name('authors.merge');
            Route::put('authors/{id}/user', [Admin\AuthorController::class, 'linkUser'])->whereNumber('id')->name('authors.user');

            Route::apiResource('languages', Admin\LanguageController::class)->parameters(['languages' => 'id']);
            Route::apiResource('courses', Admin\CourseController::class)->parameters(['courses' => 'id']);
            Route::apiResource('reference-groups', Admin\ReferenceGroupController::class)->parameters(['reference-groups' => 'id']);
            Route::apiResource('sql-datasets', Admin\SqlDatasetController::class)->parameters(['sql-datasets' => 'id']);
            Route::apiResource('authors', Admin\AuthorController::class)->parameters(['authors' => 'id']);
            Route::get('media', [Admin\MediaController::class, 'index'])->name('media.index');
            Route::post('media', [Admin\MediaController::class, 'store'])->name('media.store');
            Route::delete('media/{id}', [Admin\MediaController::class, 'destroy'])->whereNumber('id')->name('media.destroy');

            Route::get('suggestions', [Admin\EditSuggestionController::class, 'index'])->name('suggestions.index');
            Route::post('suggestions', [Admin\EditSuggestionController::class, 'store'])->middleware('throttle:30,1')->name('suggestions.store');
            Route::get('suggestions/target/{type}/{id}', [Admin\EditSuggestionController::class, 'target'])->whereNumber('id')->name('suggestions.target');
            Route::get('suggestions/{id}', [Admin\EditSuggestionController::class, 'show'])->whereNumber('id')->name('suggestions.show');
            Route::delete('suggestions/{id}', [Admin\EditSuggestionController::class, 'destroy'])->whereNumber('id')->name('suggestions.destroy');
            Route::post('suggestions/{id}/accept', [Admin\EditSuggestionController::class, 'accept'])->whereNumber('id')->name('suggestions.accept');
            Route::post('suggestions/{id}/reject', [Admin\EditSuggestionController::class, 'reject'])->whereNumber('id')->name('suggestions.reject');

            Route::get('content/{type}', [Admin\ContentController::class, 'index'])->name('content.index');
            Route::post('content/{type}', [Admin\ContentController::class, 'store'])->name('content.store');
            Route::get('content/{type}/{id}', [Admin\ContentController::class, 'show'])->whereNumber('id')->name('content.show');
            Route::put('content/{type}/{id}', [Admin\ContentController::class, 'update'])->whereNumber('id')->name('content.update');
            Route::delete('content/{type}/{id}', [Admin\ContentController::class, 'destroy'])->whereNumber('id')->name('content.destroy');
            Route::post('content/{type}/{id}/{action}', Admin\ContentWorkflowController::class)
                ->whereNumber('id')->whereIn('action', Admin\ContentWorkflowController::actions())->name('content.action');
            Route::get('content/{type}/{id}/revisions', [Admin\RevisionController::class, 'index'])->whereNumber('id')->name('content.revisions');
            Route::post('content/{type}/{id}/revisions/{revision}/restore', [Admin\RevisionController::class, 'restore'])
                ->whereNumber(['id', 'revision'])->name('content.revisions.restore');
        });
    });
});
