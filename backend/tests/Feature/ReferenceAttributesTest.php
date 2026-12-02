<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Course;
use App\Models\Language;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use App\Models\User;
use App\Services\Search\SearchService;

beforeEach(function () {
    $this->html = Language::factory()->create(['slug' => 'html']);
    $this->tags = ReferenceGroup::factory()->for($this->html)->create(['slug' => 'tegler', 'sort_order' => 1]);
    $this->a = ReferenceEntry::factory()->for($this->tags, 'group')->published()->create(['slug' => 'a', 'title' => '<a>', 'sort_order' => 1]);
    $this->link = ReferenceEntry::factory()->for($this->tags, 'group')->published()->create(['slug' => 'link', 'title' => '<link>', 'sort_order' => 2]);
});

function attribute(ReferenceEntry $parent, array $attrs = []): ReferenceEntry
{
    return ReferenceEntry::factory()->published()->create(array_merge(['parent_id' => $parent->id, 'group_id' => null], $attrs));
}

describe('model', function () {
    it('takes group and language from the parent tag', function () {
        $href = attribute($this->a, ['title' => 'href']);

        expect($href->group_id)->toBe($this->tags->id)
            ->and($href->language_id)->toBe($this->html->id)
            ->and($href->parent->is($this->a))->toBeTrue()
            ->and($this->a->children()->pluck('id')->all())->toBe([$href->id]);
    });

    it('keeps slugs unique per parent, so href can exist under several tags', function () {
        $first = attribute($this->a, ['title' => 'href']);
        $other = attribute($this->link, ['title' => 'href']);
        $dupe = attribute($this->a, ['title' => 'href']);

        expect($first->slug)->toBe('href')
            ->and($other->slug)->toBe('href')
            ->and($dupe->slug)->toBe('href-2');
    });
});

describe('admin', function () {
    beforeEach(fn () => $this->editor = User::factory()->create(['role' => Role::Editor]));

    it('creates an attribute with only a parent tag', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/reference-entries', [
            'title' => 'href', 'parent_id' => $this->a->id, 'summary' => 'Silteme mánzili',
        ])->assertCreated()
            ->assertJsonPath('data.slug', 'href')
            ->assertJsonPath('data.fields.parent_id', $this->a->id)
            ->assertJsonPath('data.fields.group_id', $this->tags->id)
            ->assertJsonPath('data.parent.title', '<a>');
    });

    it('still needs a group for a top-level tag', function () {
        $this->actingAs($this->editor)->postJson('/api/admin/content/reference-entries', ['title' => '<p>'])
            ->assertUnprocessable()->assertJsonValidationErrors('group_id');
    });

    it('allows only one level: no attribute of an attribute, no tag with attributes under another tag', function () {
        $href = attribute($this->a, ['title' => 'href']);

        $this->actingAs($this->editor)->postJson('/api/admin/content/reference-entries', ['title' => 'x', 'parent_id' => $href->id])
            ->assertUnprocessable()->assertJsonValidationErrors('parent_id');
        $this->actingAs($this->editor)->putJson("/api/admin/content/reference-entries/{$this->a->id}", ['parent_id' => $this->link->id])
            ->assertUnprocessable()->assertJsonValidationErrors('parent_id');
        $this->actingAs($this->editor)->putJson("/api/admin/content/reference-entries/{$this->a->id}", ['parent_id' => $this->a->id])
            ->assertUnprocessable()->assertJsonValidationErrors('parent_id');
    });

    it('refuses to delete a tag that still has attributes', function () {
        attribute($this->a, ['title' => 'href']);

        $this->actingAs($this->editor)->deleteJson("/api/admin/content/reference-entries/{$this->a->id}")
            ->assertUnprocessable();
    });

    it('lists only top-level tags when asked (for the parent picker)', function () {
        attribute($this->a, ['title' => 'href']);

        $this->actingAs($this->editor)->getJson('/api/admin/content/reference-entries?top_level=1')
            ->assertJsonCount(2, 'data');
    });
});

describe('public api', function () {
    it('nests published attributes under their tag in the index', function () {
        attribute($this->a, ['title' => 'href', 'summary' => 'Mánzil', 'sort_order' => 2]);
        attribute($this->a, ['title' => 'download', 'sort_order' => 1]);
        attribute($this->a, ['title' => 'qaralama', 'status' => ContentStatus::Draft, 'published_at' => null]);

        $this->getJson('/api/v1/languages/html/reference')->assertOk()
            ->assertJsonCount(2, 'data.groups.0.entries')
            ->assertJsonPath('data.groups.0.entries.0.slug', 'a')
            ->assertJsonPath('data.groups.0.entries.0.children.0.slug', 'download')
            ->assertJsonPath('data.groups.0.entries.0.children.1.slug', 'href')
            ->assertJsonPath('data.groups.0.entries.0.children.1.summary', 'Mánzil')
            ->assertJsonCount(2, 'data.groups.0.entries.0.children')
            ->assertJsonPath('data.groups.0.entries.1.children', []);
    });

    it('lists attributes on the tag page', function () {
        attribute($this->a, ['title' => 'href']);

        $this->getJson('/api/v1/languages/html/reference/a')->assertOk()
            ->assertJsonPath('data.parent', null)
            ->assertJsonPath('data.attributes.0.slug', 'href')
            ->assertJsonPath('data.next.slug', 'link');
    });

    it('serves an attribute page with its parent and sibling navigation', function () {
        attribute($this->a, ['title' => 'download', 'sort_order' => 1]);
        attribute($this->a, ['title' => 'href', 'sort_order' => 2]);

        $this->getJson('/api/v1/languages/html/reference/a/href')->assertOk()
            ->assertJsonPath('data.title', 'href')
            ->assertJsonPath('data.parent.slug', 'a')
            ->assertJsonPath('data.parent.title', '<a>')
            ->assertJsonPath('data.prev.slug', 'download')
            ->assertJsonPath('data.next', null)
            ->assertJsonPath('data.attributes', []);
    });

    it('does not serve an attribute as a tag, or under the wrong tag', function () {
        attribute($this->a, ['title' => 'href']);

        $this->getJson('/api/v1/languages/html/reference/href')->assertNotFound();
        $this->getJson('/api/v1/languages/html/reference/link/href')->assertNotFound();
    });

    it('hides attributes of an unpublished tag', function () {
        $draft = ReferenceEntry::factory()->for($this->tags, 'group')->create(['slug' => 'img', 'status' => ContentStatus::Draft]);
        attribute($draft, ['title' => 'src']);

        $this->getJson('/api/v1/languages/html/reference/img/src')->assertNotFound();
        expect(collect(app(SearchService::class)->search('src'))->pluck('path')->all())->not->toContain('/reference/html/img/src');
    });

    it('links attributes in search results under their tag', function () {
        attribute($this->a, ['title' => 'hreflang', 'summary' => 'Tildi kórsetedi']);

        expect(collect(app(SearchService::class)->search('hreflang'))->pluck('path')->all())->toContain('/reference/html/a/hreflang');
    });
});

it('counts only tags, not attributes, on the language page', function () {
    attribute($this->a, ['title' => 'href']);

    $this->getJson('/api/v1/languages/html')->assertOk()->assertJsonPath('data.reference_groups.0.entries_count', 2);
});

it('treats an empty sort order or lesson position from the admin form as 0', function () {
    $editor = User::factory()->create(['role' => Role::Editor]);

    $this->actingAs($editor)->postJson('/api/admin/content/reference-entries', [
        'title' => 'alt', 'parent_id' => $this->a->id, 'browser_support' => null, 'syntax' => null,
    ])->assertCreated();

    $course = Course::factory()->create();
    $this->actingAs($editor)->postJson('/api/admin/content/lessons', [
        'title' => 'Kirispe', 'course_id' => $course->id, 'position' => null, 'summary' => null,
    ])->assertCreated()->assertJsonPath('data.fields.position', 0);
});

it('lists tags and attributes in English alphabetical order, whatever their sort order', function () {
    ReferenceEntry::factory()->for($this->tags, 'group')->published()->create(['slug' => 'blockquote', 'title' => '<blockquote>', 'sort_order' => 0]);
    attribute($this->a, ['title' => 'target', 'sort_order' => 1]);
    attribute($this->a, ['title' => 'download', 'sort_order' => 9]);

    $this->getJson('/api/v1/languages/html/reference')
        ->assertJsonPath('data.groups.0.entries.*.slug', ['a', 'blockquote', 'link'])
        ->assertJsonPath('data.groups.0.entries.0.children.*.slug', ['download', 'target']);
    $this->getJson('/api/v1/languages/html/reference/a')->assertJsonPath('data.attributes.*.slug', ['download', 'target']);
});
