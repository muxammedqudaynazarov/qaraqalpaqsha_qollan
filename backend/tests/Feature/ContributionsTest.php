<?php

use App\Enums\Role;
use App\Models\Article;
use App\Models\Author;
use App\Models\EditSuggestion;
use App\Models\User;

beforeEach(function () {
    $this->admin = User::factory()->create(['role' => Role::Admin]);
    $this->gulnar = User::factory()->create(['name' => 'Gúlnar Volontyor']);
    $this->ali = User::factory()->create(['name' => 'Ali Oqıwshı']);
    $this->article = Article::factory()->published()->create([
        'slug' => 'fetch', 'title' => 'fetch() tiykarları',
        'body_html' => '<p>Kirispe.</p><h2 id="sintaksis">Sintaksis</h2><p>a</p><h2 id="qateler">Qáteler</h2><p>b</p>',
    ]);
    $this->propose = function (User $who, array $fields) {
        $this->actingAs($who)->postJson('/api/admin/suggestions', ['type' => 'articles', 'id' => $this->article->id, 'fields' => $fields])->assertCreated();

        return EditSuggestion::latest('id')->first();
    };
    $this->accept = fn (EditSuggestion $s) => $this->actingAs($this->admin)->postJson("/api/admin/suggestions/{$s->id}/accept")->assertOk();
});

it('records who changed which part when a proposal is accepted', function () {
    $s = ($this->propose)($this->gulnar, [
        'title' => 'fetch() hám async',
        'body_html' => '<p>Kirispe.</p><h2 id="sintaksis">Sintaksis</h2><p>a</p><h2 id="qateler">Qáteler</h2><p>b, c</p>',
    ]);
    ($this->accept)($s);

    $this->getJson('/api/v1/articles/fetch')->assertOk()
        ->assertJsonPath('data.contributors.0.n', 1)
        ->assertJsonPath('data.contributors.0.name', 'Gúlnar Volontyor')
        ->assertJsonPath('data.contributors.0.parts', [
            ['key' => 'title', 'title' => 'Atı'],
            ['key' => 'section:qateler', 'title' => 'Qáteler'],
        ]);
});

it('numbers people in the order they first contributed and joins repeat contributions', function () {
    ($this->accept)(($this->propose)($this->gulnar, ['excerpt' => 'Jańa qısqasha']));
    ($this->accept)(($this->propose)($this->ali, ['body_html' => '<p>Jańa kirispe.</p><h2 id="sintaksis">Sintaksis</h2><p>a</p><h2 id="qateler">Qáteler</h2><p>b</p>']));
    ($this->accept)(($this->propose)($this->gulnar, ['title' => 'Jańa at']));

    $contributors = $this->getJson('/api/v1/articles/fetch')->json('data.contributors');
    expect(array_column($contributors, 'name'))->toBe(['Gúlnar Volontyor', 'Ali Oqıwshı'])
        ->and(array_column($contributors[0]['parts'], 'key'))->toBe(['excerpt', 'title'])
        ->and(array_column($contributors[1]['parts'], 'key'))->toBe(['intro']);
});

it('ignores rejected proposals and keeps contributions when accounts are merged', function () {
    $rejected = ($this->propose)($this->ali, ['title' => 'Basqa at']);
    $this->actingAs($this->admin)->postJson("/api/admin/suggestions/{$rejected->id}/reject")->assertOk();
    ($this->accept)(($this->propose)($this->gulnar, ['title' => 'Jańa at']));

    $main = User::factory()->create(['name' => 'Gúlnar (tiykarǵı)']);
    Author::forUser($main);
    $this->actingAs($this->admin)->postJson("/api/admin/users/{$this->gulnar->id}/merge", ['into' => $main->id])->assertOk();

    $this->getJson('/api/v1/articles/fetch')->assertJsonCount(1, 'data.contributors')
        ->assertJsonPath('data.contributors.0.name', 'Gúlnar (tiykarǵı)');
});

it('lists no contributors when nobody proposed changes', function () {
    $this->getJson('/api/v1/articles/fetch')->assertJsonPath('data.contributors', []);
});
