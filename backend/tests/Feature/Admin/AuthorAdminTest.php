<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Article;
use App\Models\Author;
use App\Models\User;
use Illuminate\Support\Facades\Http;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer, 'name' => 'Volontyor']);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
});

describe('content authors', function () {
    it('makes the creator the author by default', function () {
        $this->actingAs($this->volunteer)->postJson('/api/admin/content/articles', ['title' => 'Maqala'])
            ->assertCreated()
            ->assertJsonPath('data.authors.0.id', $this->volunteer->author->id)
            ->assertJsonPath('data.authors.0.name', 'Volontyor')
            ->assertJsonCount(1, 'data.authors');
    });

    it('keeps the order of the given authors', function () {
        $guest = Author::factory()->create();
        $mine = $this->volunteer->author;

        $id = $this->actingAs($this->editor)->postJson('/api/admin/content/articles', [
            'title' => 'Birgelikte', 'author_ids' => [$guest->id, $mine->id],
        ])->assertCreated()->json('data.id');

        $this->actingAs($this->editor)->getJson("/api/admin/content/articles/{$id}")
            ->assertJsonPath('data.authors.0.id', $guest->id)
            ->assertJsonPath('data.authors.1.id', $mine->id);

        $this->actingAs($this->editor)->putJson("/api/admin/content/articles/{$id}", ['author_ids' => [$mine->id]])
            ->assertOk()->assertJsonCount(1, 'data.authors');
    });

    it('rejects unknown or duplicate authors', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'X', 'author_ids' => [999999]])
            ->assertUnprocessable()->assertJsonValidationErrors('author_ids.0');
        $a = Author::factory()->create();
        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'X', 'author_ids' => [$a->id, $a->id]])
            ->assertUnprocessable();
    });

    it('does not attach authors to static pages', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/pages', ['title' => 'Haqqında', 'slug' => 'about'])
            ->assertCreated()->assertJsonMissingPath('data.authors');
    });

    it('refreshes the public page when authors of published content change', function () {
        config(['qollan.frontend.revalidate_url' => 'https://qollan.uz/api/revalidate', 'qollan.frontend.revalidate_secret' => 's']);
        $article = Article::factory()->create(['slug' => 'jariyalangan', 'status' => ContentStatus::Published, 'published_at' => now()]);
        $author = Author::factory()->create();
        Http::fake();

        $admin = User::factory()->create(['role' => Role::Admin]); // nashr qilinganni faqat admin o'zgartiradi
        $this->actingAs($admin)->putJson("/api/admin/content/articles/{$article->id}", ['author_ids' => [$author->id]])->assertOk();

        $tags = Http::recorded()->flatMap(fn ($pair) => $pair[0]['tags'] ?? [])->all();
        expect($tags)->toContain('articles:jariyalangan');
    });
});

describe('authors api', function () {
    it('lists and searches authors for any staff member', function () {
        Author::factory()->create(['name' => 'Ibrayım Yusupov']);

        $this->actingAs($this->volunteer)->getJson('/api/admin/authors?q=yusup')->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Ibrayım Yusupov')
            ->assertJsonStructure(['data' => [['id', 'slug', 'name', 'bio', 'avatar_url', 'avatar_media_id', 'links', 'user_id']], 'meta']);
    });

    it('lets editors but not volunteers create external authors', function () {
        $payload = ['name' => 'Tól sırttan avtor', 'bio' => 'Mug\'allim', 'links' => ['github' => 'https://github.com/avtor']];

        $this->actingAs($this->volunteer)->postJson('/api/admin/authors', $payload)->assertForbidden();
        $this->actingAs($this->editor)->postJson('/api/admin/authors', $payload)->assertCreated()
            ->assertJsonPath('data.slug', 'tol-sirttan-avtor')
            ->assertJsonPath('data.user_id', null)
            ->assertJsonPath('data.links.github', 'https://github.com/avtor');
    });

    it('rejects unsafe links', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/authors', ['name' => 'X', 'links' => ['website' => 'javascript:alert(1)']])
            ->assertUnprocessable()->assertJsonValidationErrors('links.website');
        $this->actingAs($this->editor)->postJson('/api/admin/authors', ['name' => 'X', 'links' => ['evil' => 'https://x.test']])
            ->assertUnprocessable();
    });

    it('lets a volunteer edit only their own profile', function () {
        $this->actingAs($this->volunteer)->getJson('/api/admin/me/author')->assertOk()
            ->assertJsonPath('data.id', $this->volunteer->author->id);
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', ['name' => 'Jańa at', 'bio' => 'Programmist', 'slug' => 'hack'])
            ->assertOk()->assertJsonPath('data.name', 'Jańa at')->assertJsonPath('data.bio', 'Programmist')
            ->assertJsonPath('data.slug', $this->volunteer->author->slug);

        $this->actingAs($this->volunteer)->putJson("/api/admin/authors/{$this->editor->author->id}", ['name' => 'X'])->assertForbidden();
        $this->actingAs($this->volunteer)->putJson("/api/admin/authors/{$this->volunteer->author->id}", ['name' => 'Óz profilim'])->assertOk();
    });

    it('lets editors rename slugs and refuses to delete a profile tied to a user', function () {
        $external = Author::factory()->create();

        $this->actingAs($this->editor)->putJson("/api/admin/authors/{$external->id}", ['slug' => 'jana-slug'])
            ->assertOk()->assertJsonPath('data.slug', 'jana-slug');
        $this->actingAs($this->editor)->deleteJson("/api/admin/authors/{$this->volunteer->author->id}")->assertUnprocessable();
        $this->actingAs($this->editor)->deleteJson("/api/admin/authors/{$external->id}")->assertNoContent();
        $this->actingAs($this->volunteer)->deleteJson("/api/admin/authors/{$this->editor->author->id}")->assertForbidden();
    });
});

describe('authors typed by hand', function () {
    it('creates new authors from typed names and keeps the order with existing ones', function () {
        $known = Author::factory()->create(['name' => 'Ibrayım Yusupov']);

        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', [
            'title' => 'Qolda', 'authors' => [['name' => 'Tóreniyaz Qudaybergenov'], ['id' => $known->id]],
        ])->assertCreated()
            ->assertJsonPath('data.authors.0.name', 'Tóreniyaz Qudaybergenov')
            ->assertJsonPath('data.authors.1.id', $known->id);

        $created = Author::where('name', 'Tóreniyaz Qudaybergenov')->firstOrFail();
        expect($created->user_id)->toBeNull()->and($created->slug)->toBe('toreniyaz-qudaybergenov');
    });

    it('reuses an author with the same name instead of making a duplicate', function () {
        $known = Author::factory()->create(['name' => 'Ibrayım Yusupov']);

        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', [
            'title' => 'Qolda', 'authors' => [['name' => '  ibrayım yusupov ']],
        ])->assertCreated()->assertJsonPath('data.authors.0.id', $known->id);

        expect(Author::where('name', 'ILIKE', 'ibrayım yusupov')->count())->toBe(1);
    });

    it('replaces the authors on update and can clear them', function () {
        $id = $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'X'])->json('data.id');

        $this->actingAs($this->editor)->putJson("/api/admin/content/articles/{$id}", ['authors' => [['name' => 'Jańa Avtor']]])
            ->assertOk()->assertJsonCount(1, 'data.authors')->assertJsonPath('data.authors.0.name', 'Jańa Avtor');
        $this->actingAs($this->editor)->putJson("/api/admin/content/articles/{$id}", ['authors' => []])
            ->assertOk()->assertJsonCount(0, 'data.authors');
    });

    it('validates typed names', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'X', 'authors' => [['name' => 'A']]])
            ->assertUnprocessable()->assertJsonValidationErrors('authors.0.name');
        $this->actingAs($this->editor)->postJson('/api/admin/content/articles', ['title' => 'X', 'authors' => [[]]])
            ->assertUnprocessable();
    });
});
