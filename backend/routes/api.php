<?php

use App\Http\Controllers\Api\V1;
use App\Http\Middleware\PublicCacheHeaders;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('v1.')->middleware(['throttle:public-api', PublicCacheHeaders::class])->group(function () {
    Route::get('health', fn () => response()->json(['status' => 'ok']))->name('health');

    Route::get('home', V1\HomeController::class)->name('home');
    Route::get('settings', V1\SettingsController::class)->name('settings');
    Route::get('search', V1\SearchController::class)->name('search');

    Route::get('languages', [V1\LanguageController::class, 'index'])->name('languages.index');
    Route::get('languages/{language}', [V1\LanguageController::class, 'show'])->name('languages.show');
    Route::get('languages/{language}/reference', [V1\ReferenceController::class, 'index'])->name('reference.index');
    Route::get('languages/{language}/reference/{entry}', [V1\ReferenceController::class, 'show'])->name('reference.show');
    Route::get('languages/{language}/reference/{entry}/{attribute}', [V1\ReferenceController::class, 'attribute'])->name('reference.attribute');

    Route::get('courses', [V1\CourseController::class, 'index'])->name('courses.index');
    Route::get('courses/{course}', [V1\CourseController::class, 'show'])->name('courses.show');
    Route::get('courses/{course}/lessons/{lesson}', [V1\LessonController::class, 'show'])->name('lessons.show');

    Route::get('articles', [V1\ArticleController::class, 'index'])->name('articles.index');
    Route::get('articles/{slug}', [V1\ArticleController::class, 'show'])->name('articles.show');
    Route::get('recipes', [V1\RecipeController::class, 'index'])->name('recipes.index');
    Route::get('recipes/{slug}', [V1\RecipeController::class, 'show'])->name('recipes.show');
    Route::get('tasks', [V1\TaskController::class, 'index'])->name('tasks.index');
    Route::get('tasks/{slug}', [V1\TaskController::class, 'show'])->name('tasks.show');
    Route::get('authors', [V1\AuthorController::class, 'index'])->name('authors.index');
    Route::get('authors/{slug}', [V1\AuthorController::class, 'show'])->name('authors.show');
    Route::get('pages/{slug}', [V1\PageController::class, 'show'])->name('pages.show');
});
