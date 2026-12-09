<?php

use App\Enums\Role;
use App\Models\Article;
use App\Models\Author;
use App\Models\EditSuggestion;
use App\Models\Lesson;
use App\Models\SocialAccount;
use App\Models\User;
use Illuminate\Support\Facades\DB;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => Role::Admin]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

describe('merging authors', function () {
    it('moves every material of a typed-in author to a real profile at once', function () {
        $user = User::factory()->create(['name' => 'Abilkasımov Qudaybergen']);
        $profile = Author::forUser($user);
        $typed = Author::factory()->create(['name' => 'ABILKASÍMOV QUDAYBERGEN ABILKASÍM ULÍ', 'bio' => 'Professor']);
        [$a, $b, $shared] = Article::factory()->count(3)->create();
        $a->syncAuthors([$typed->id]);
        $b->syncAuthors([Author::factory()->create()->id, $typed->id]);
        $shared->syncAuthors([$typed->id, $profile->id]);

        $this->actingAs($this->admin)->postJson("/api/admin/authors/{$typed->id}/merge", ['into' => $profile->id])
            ->assertOk()->assertJsonPath('data.id', $profile->id);

        expect(Author::find($typed->id))->toBeNull()
            ->and($a->fresh()->authors->pluck('id')->all())->toBe([$profile->id])
            ->and($b->fresh()->authors->pluck('id')->last())->toBe($profile->id)
            ->and($shared->fresh()->authors->pluck('id')->all())->toBe([$profile->id])
            ->and($profile->fresh()->bio)->toBe('Professor');
    });

    it('gives a user profile to a typed-in author when merged that way round', function () {
        $user = User::factory()->create();
        $profile = Author::forUser($user);
        $typed = Author::factory()->create(['name' => 'Jumamuratova Altınay']);

        $this->actingAs($this->admin)->postJson("/api/admin/authors/{$profile->id}/merge", ['into' => $typed->id])->assertOk();

        expect($typed->fresh()->user_id)->toBe($user->id)->and(Author::find($profile->id))->toBeNull();
    });

    it('refuses to merge two account profiles, an author into itself, and non-admins', function () {
        $one = Author::forUser(User::factory()->create());
        $two = Author::forUser(User::factory()->create());

        $this->actingAs($this->admin)->postJson("/api/admin/authors/{$one->id}/merge", ['into' => $two->id])
            ->assertUnprocessable()->assertJsonValidationErrors('into');
        $this->actingAs($this->admin)->postJson("/api/admin/authors/{$one->id}/merge", ['into' => $one->id])->assertUnprocessable();
        $this->actingAs($this->editor)->postJson("/api/admin/authors/{$one->id}/merge", ['into' => Author::factory()->create()->id])->assertForbidden();
    });
});

describe('merging accounts', function () {
    it('moves sign-ins, materials, proposals and authorship to one account', function () {
        $main = User::factory()->create(['email' => 'gulnar@qollan.uz']);
        $main->socialAccounts()->create(['provider' => 'google', 'provider_user_id' => 'g-1']);
        $dupe = User::factory()->create(['email' => 'gulnar.basqa@mail.com']);
        $dupe->socialAccounts()->create(['provider' => 'github', 'provider_user_id' => 'gh-1']);
        $dupe->socialAccounts()->create(['provider' => 'google', 'provider_user_id' => 'g-2']);
        $lesson = Lesson::factory()->create(['author_id' => $dupe->id]);
        $lesson->syncAuthors([Author::forUser($dupe)->id]);
        $article = Article::factory()->published()->create();
        $suggestion = EditSuggestion::create(['suggestable_type' => 'articles', 'suggestable_id' => $article->id, 'user_id' => $dupe->id,
            'payload' => ['title' => 'X'], 'base' => ['title' => $article->title], 'status' => 'pending']);
        DB::table('sessions')->insert(['id' => 'sess-dupe', 'user_id' => $dupe->id, 'payload' => '', 'last_activity' => time()]);

        $this->actingAs($this->admin)->postJson("/api/admin/users/{$dupe->id}/merge", ['into' => $main->id])
            ->assertOk()->assertJsonPath('data.id', $main->id);

        $mainAuthor = Author::forUser($main);
        expect(User::find($dupe->id))->toBeNull()
            ->and(SocialAccount::where('provider_user_id', 'gh-1')->value('user_id'))->toBe($main->id)
            ->and(SocialAccount::where('provider', 'google')->where('user_id', $main->id)->value('provider_user_id'))->toBe('g-1')
            ->and($lesson->fresh()->author_id)->toBe($main->id)
            ->and($lesson->fresh()->authors->pluck('id')->all())->toBe([$mainAuthor->id])
            ->and($suggestion->fresh()->user_id)->toBe($main->id)
            ->and(DB::table('sessions')->where('id', 'sess-dupe')->exists())->toBeFalse();
    });

    it('does not merge the admin\'s own account away, an account into itself, or for non-admins', function () {
        $other = User::factory()->create();

        $this->actingAs($this->admin)->postJson("/api/admin/users/{$this->admin->id}/merge", ['into' => $other->id])->assertUnprocessable();
        $this->actingAs($this->admin)->postJson("/api/admin/users/{$other->id}/merge", ['into' => $other->id])->assertUnprocessable();
        $this->actingAs($this->editor)->postJson("/api/admin/users/{$other->id}/merge", ['into' => $this->editor->id])->assertForbidden();
    });
});
