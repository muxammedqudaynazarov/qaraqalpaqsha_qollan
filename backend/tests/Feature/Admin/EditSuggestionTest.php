<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Article;
use App\Models\EditSuggestion;
use App\Models\Page;
use App\Models\Revision;
use App\Models\User;

beforeEach(function () {
    $this->reader = User::factory()->create(['role' => Role::Volunteer]);
    $this->editor = User::factory()->create(['role' => Role::Admin]); // takliflarni faqat admin ko'rib chiqadi
    $this->article = Article::factory()->published()->create([
        'title' => 'fetch() tiykarları', 'excerpt' => 'Qısqasha', 'body_html' => '<p>Eski tekst.</p>',
    ]);
    $this->suggest = fn (array $fields, ?string $note = 'Qáte dúzetildi', ?User $as = null) => $this->actingAs($as ?? $this->reader)
        ->postJson('/api/admin/suggestions', ['type' => 'articles', 'id' => $this->article->id, 'fields' => $fields, 'note' => $note]);
});

describe('submitting', function () {
    it('lets any signed-in user propose a change to a published material', function () {
        ($this->suggest)(['title' => 'fetch() tiykarları', 'body_html' => '<p>Jańa tekst.</p><script>alert(1)</script>'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending')
            ->assertJsonPath('data.fields', ['body_html'])
            ->assertJsonPath('data.target.title', 'fetch() tiykarları');

        $s = EditSuggestion::sole();
        expect($s->payload)->toBe(['body_html' => '<p>Jańa tekst.</p>'])
            ->and($s->base)->toBe(['body_html' => '<p>Eski tekst.</p>'])
            ->and($s->user_id)->toBe($this->reader->id)
            ->and($this->article->fresh()->body_html)->toBe('<p>Eski tekst.</p>');
    });

    it('serves the current text of a published material for the suggestion form', function () {
        $this->actingAs($this->reader)->getJson("/api/admin/suggestions/target/articles/{$this->article->id}")
            ->assertOk()
            ->assertJsonPath('data.title', 'fetch() tiykarları')
            ->assertJsonPath('data.fields.excerpt', 'Qısqasha')
            ->assertJsonPath('data.fields.body_html', '<p>Eski tekst.</p>')
            ->assertJsonPath('data.editable', ['title', 'excerpt', 'body_html']);
    });

    it('refuses drafts, pages, unchanged text and a second pending proposal', function () {
        $draft = Article::factory()->create(['status' => ContentStatus::Draft]);
        $this->actingAs($this->reader)->postJson('/api/admin/suggestions', ['type' => 'articles', 'id' => $draft->id, 'fields' => ['title' => 'X']])->assertNotFound();
        $page = Page::factory()->published()->create();
        $this->actingAs($this->reader)->postJson('/api/admin/suggestions', ['type' => 'pages', 'id' => $page->id, 'fields' => ['title' => 'X']])->assertUnprocessable();
        ($this->suggest)(['title' => 'fetch() tiykarları'])->assertUnprocessable()->assertJsonValidationErrors('fields');
        ($this->suggest)(['course_id' => 5])->assertUnprocessable();

        ($this->suggest)(['title' => 'Jańa at'])->assertCreated();
        ($this->suggest)(['title' => 'Jáne bir at'])->assertUnprocessable()->assertJsonValidationErrors('id');
    });

    it('needs a signed-in, active account', function () {
        $this->postJson('/api/admin/suggestions', ['type' => 'articles', 'id' => $this->article->id, 'fields' => ['title' => 'X']])->assertUnauthorized();
        $this->reader->update(['is_active' => false]);
        ($this->suggest)(['title' => 'X'])->assertForbidden();
    });

    it('limits how many proposals a volunteer sends in a day', function () {
        config(['qollan.limits.daily_suggestions' => 1]);
        ($this->suggest)(['title' => 'Birinshi'])->assertCreated();
        EditSuggestion::query()->update(['status' => 'rejected']);
        ($this->suggest)(['title' => 'Ekinshi'])->assertStatus(429);
    });
});

describe('reviewing', function () {
    beforeEach(function () {
        ($this->suggest)(['title' => 'fetch() hám async', 'body_html' => '<p>Jańa tekst.</p>']);
        $this->s = EditSuggestion::sole();
    });

    it('shows reviewers the queue, and volunteers only their own proposals', function () {
        $other = User::factory()->create(['role' => Role::Volunteer]);
        $this->actingAs($this->editor)->getJson('/api/admin/suggestions?status=pending')->assertOk()->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.user.name', $this->reader->name);
        $this->actingAs($other)->getJson('/api/admin/suggestions')->assertOk()->assertJsonCount(0, 'data');
        $this->actingAs($this->reader)->getJson('/api/admin/suggestions')->assertJsonCount(1, 'data');
        $this->actingAs($other)->getJson("/api/admin/suggestions/{$this->s->id}")->assertForbidden();
        $this->actingAs($this->editor)->getJson('/api/admin/dashboard')->assertJsonPath('data.pending_suggestions', 1);
    });

    it('gives the old, proposed and current text for a diff', function () {
        $this->actingAs($this->editor)->getJson("/api/admin/suggestions/{$this->s->id}")->assertOk()
            ->assertJsonPath('data.proposed.title', 'fetch() hám async')
            ->assertJsonPath('data.base.body_html', '<p>Eski tekst.</p>')
            ->assertJsonPath('data.current.body_html', '<p>Eski tekst.</p>')
            ->assertJsonPath('data.stale', false);

        $this->article->update(['body_html' => '<p>Basqa birew ózgertti.</p>']);
        $this->actingAs($this->editor)->getJson("/api/admin/suggestions/{$this->s->id}")->assertJsonPath('data.stale', true);
    });

    it('applies an accepted proposal and records a revision', function () {
        $revisions = Revision::count();
        $this->actingAs($this->editor)->postJson("/api/admin/suggestions/{$this->s->id}/accept", ['review_note' => 'Raxmet!'])
            ->assertOk()->assertJsonPath('data.status', 'accepted')->assertJsonPath('data.review_note', 'Raxmet!');

        $article = $this->article->fresh();
        expect($article->title)->toBe('fetch() hám async')
            ->and($article->body_html)->toBe('<p>Jańa tekst.</p>')
            ->and($article->status)->toBe(ContentStatus::Published)
            ->and(Revision::count())->toBe($revisions + 1)
            ->and($this->s->fresh()->reviewer_id)->toBe($this->editor->id);

        $this->actingAs($this->editor)->postJson("/api/admin/suggestions/{$this->s->id}/reject")->assertConflict();
    });

    it('leaves the material alone when a proposal is rejected', function () {
        $this->actingAs($this->editor)->postJson("/api/admin/suggestions/{$this->s->id}/reject", ['review_note' => 'Derek kerek'])
            ->assertOk()->assertJsonPath('data.status', 'rejected');
        expect($this->article->fresh()->title)->toBe('fetch() tiykarları');
    });

    it('lets only reviewers decide, and the author withdraw while pending', function () {
        $this->actingAs($this->reader)->postJson("/api/admin/suggestions/{$this->s->id}/accept")->assertForbidden();
        $this->actingAs($this->editor)->deleteJson("/api/admin/suggestions/{$this->s->id}")->assertForbidden();
        $this->actingAs($this->reader)->deleteJson("/api/admin/suggestions/{$this->s->id}")->assertNoContent();
        expect(EditSuggestion::count())->toBe(0);
    });

    it('cannot apply a proposal whose material was deleted', function () {
        $this->article->delete();
        $this->actingAs($this->editor)->postJson("/api/admin/suggestions/{$this->s->id}/accept")->assertUnprocessable();
    });
});

it('exposes material ids on the public API for the "propose a change" link', function () {
    $this->getJson("/api/v1/articles/{$this->article->slug}")->assertJsonPath('data.id', $this->article->id);
});
