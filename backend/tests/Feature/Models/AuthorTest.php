<?php

use App\Enums\ContentType;
use App\Models\Article;
use App\Models\Author;
use App\Models\Media;
use App\Models\User;
use Illuminate\Support\Facades\DB;

it('creates an author profile for every new user, slugged from the name', function () {
    $user = User::factory()->create(['name' => 'Ájiniyaz Qosıbay']);

    $author = $user->author;
    expect($author)->not->toBeNull()
        ->and($author->name)->toBe('Ájiniyaz Qosıbay')
        ->and($author->slug)->toBe('ajiniyaz-qosibay');
});

it('does not create a second profile when forUser is called again', function () {
    $user = User::factory()->create();

    $again = Author::forUser($user);

    expect($again->is($user->author))->toBeTrue()
        ->and(Author::where('user_id', $user->id)->count())->toBe(1);
});

it('keeps the given author order when syncing', function () {
    $article = Article::factory()->create();
    [$a, $b, $c] = Author::factory()->count(3)->create();

    $article->syncAuthors([$c->id, $a->id, $b->id]);

    expect($article->authors()->pluck('authors.id')->all())->toBe([$c->id, $a->id, $b->id]);

    $article->syncAuthors([$b->id]);
    expect($article->authors()->pluck('authors.id')->all())->toBe([$b->id]);
});

it('lists the content an author is attached to', function () {
    $author = Author::factory()->create();
    $article = Article::factory()->create();
    $article->syncAuthors([$author->id]);

    expect($author->articles()->pluck('articles.id')->all())->toBe([$article->id]);
});

it('prefers an uploaded avatar over the OAuth avatar url', function () {
    $author = Author::factory()->create(['avatar_url' => 'https://lh3.googleusercontent.com/a/x']);
    expect($author->avatarUrl())->toBe('https://lh3.googleusercontent.com/a/x');

    $media = Media::create([
        'path' => 'media/avatar.png', 'original_name' => 'a.png', 'mime' => 'image/png', 'size' => 10,
    ]);
    $author->update(['avatar_media_id' => $media->id]);

    expect($author->fresh()->avatarUrl())->toBe($media->url());
});

it('backfills profiles for users that have none', function () {
    $user = User::factory()->create();
    DB::table('authors')->where('user_id', $user->id)->delete();

    Author::backfill();

    expect(Author::where('user_id', $user->id)->count())->toBe(1);
});

it('marks which content types take authors', function () {
    expect(ContentType::Pages->hasAuthors())->toBeFalse()
        ->and(ContentType::Articles->hasAuthors())->toBeTrue()
        ->and(ContentType::Lessons->hasAuthors())->toBeTrue();
});

it('allows users without a password (OAuth accounts)', function () {
    $user = User::factory()->create(['password' => null]);

    expect($user->fresh()->password)->toBeNull();
});
