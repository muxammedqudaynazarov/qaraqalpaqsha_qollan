<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Article;
use App\Models\Author;
use App\Models\EditSuggestion;
use App\Models\Revision;
use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => Role::Admin]);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer]);
    $this->url = fn (Article $a, string $tail = '') => "/api/admin/content/articles/{$a->id}{$tail}";
});

describe('only the admin approves', function () {
    it('publishes the admin\'s own material at once, without review', function () {
        $article = Article::factory()->create(['author_id' => $this->admin->id]);

        $this->actingAs($this->admin)->postJson(($this->url)($article, '/submit'))->assertOk()
            ->assertJsonPath('data.status', 'published')
            ->assertJsonPath('data.reviewer.id', $this->admin->id);
        expect($article->fresh()->published_at)->not->toBeNull();
    });

    it('sends an editor\'s material to the admin like everyone else\'s', function () {
        $article = Article::factory()->create(['author_id' => $this->editor->id]);

        $this->actingAs($this->editor)->postJson(($this->url)($article, '/submit'))->assertOk()->assertJsonPath('data.status', 'in_review');
        $this->actingAs($this->editor)->postJson(($this->url)($article, '/approve'))->assertForbidden();
        $this->actingAs($this->editor)->postJson(($this->url)($article, '/reject'), ['review_note' => 'X'])->assertForbidden();
        $this->actingAs($this->admin)->postJson(($this->url)($article, '/approve'))->assertOk()->assertJsonPath('data.status', 'published');
        $this->actingAs($this->editor)->postJson(($this->url)($article, '/unpublish'))->assertForbidden();
    });

    it('does not let editors change published material directly', function () {
        $published = Article::factory()->published()->create(['author_id' => $this->volunteer->id]);
        $inReview = Article::factory()->create(['author_id' => $this->volunteer->id, 'status' => ContentStatus::InReview]);

        $this->actingAs($this->editor)->putJson(($this->url)($published), ['title' => 'Jańa'])->assertForbidden();
        $this->actingAs($this->editor)->deleteJson(($this->url)($published))->assertForbidden();
        $this->actingAs($this->editor)->putJson(($this->url)($inReview), ['title' => 'Dúzetildi'])->assertOk();
        $this->actingAs($this->admin)->putJson(($this->url)($published), ['title' => 'Admin dúzetti'])->assertOk();

        $revision = Revision::where('revisionable_type', 'articles')->where('revisionable_id', $published->id)->firstOrFail();
        $this->actingAs($this->editor)->postJson(($this->url)($published, "/revisions/{$revision->id}/restore"))->assertForbidden();
    });

    it('leaves edit suggestions to the admin', function () {
        $article = Article::factory()->published()->create(['title' => 'Eski at']);
        $this->actingAs($this->volunteer)->postJson('/api/admin/suggestions', ['type' => 'articles', 'id' => $article->id, 'fields' => ['title' => 'Jańa at']])->assertCreated();
        $id = EditSuggestion::sole()->id;

        $this->actingAs($this->editor)->getJson('/api/admin/suggestions')->assertJsonCount(0, 'data');
        $this->actingAs($this->editor)->postJson("/api/admin/suggestions/{$id}/accept")->assertForbidden();
        $this->actingAs($this->admin)->getJson('/api/admin/suggestions')->assertJsonCount(1, 'data');
        $this->actingAs($this->admin)->postJson("/api/admin/suggestions/{$id}/accept")->assertOk();
    });
});

describe('volunteers and authorship', function () {
    it('makes the volunteer the author and does not let them name authors', function () {
        $this->actingAs($this->volunteer)->postJson('/api/admin/content/articles', ['title' => 'Meniń maqalam'])
            ->assertCreated()->assertJsonPath('data.authors.0.id', Author::forUser($this->volunteer)->id)
            ->assertJsonCount(1, 'data.authors');

        $this->actingAs($this->volunteer)->postJson('/api/admin/content/articles', ['title' => 'Basqa', 'authors' => [['name' => 'Jat Avtor']]])
            ->assertUnprocessable()->assertJsonValidationErrors('authors');
        $own = Article::where('title', 'Meniń maqalam')->sole();
        $this->actingAs($this->volunteer)->putJson(($this->url)($own), ['author_ids' => [Author::factory()->create()->id]])
            ->assertUnprocessable()->assertJsonValidationErrors('authors');
        expect(Author::where('name', 'Jat Avtor')->exists())->toBeFalse();
    });

    it('still lets editors and the admin choose authors', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'Birgelikte', 'authors' => [['name' => 'Ekinshi Avtor']]])
            ->assertCreated()->assertJsonPath('data.authors.0.name', 'Ekinshi Avtor');
    });
});

it('tells the panel who can approve', function () {
    $this->actingAs($this->admin)->getJson('/api/admin/me')->assertJsonPath('data.can_approve', true);
    $this->actingAs($this->editor)->getJson('/api/admin/me')->assertJsonPath('data.can_approve', false);
});
