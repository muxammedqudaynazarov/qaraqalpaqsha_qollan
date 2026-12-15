<?php

use App\Enums\ContentStatus;
use App\Enums\Role;
use App\Models\Article;
use App\Models\Author;
use App\Models\Language;
use App\Models\ReferenceEntry;
use App\Models\User;

beforeEach(function () {
    $this->volunteer = User::factory()->create(['role' => Role::Volunteer, 'name' => 'Kuanish']);
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->admin = User::factory()->create(['role' => Role::Admin]);
});

function fullProfile(array $overrides = []): array
{
    return array_replace([
        'headline' => '  Frontend programmist,  HTML muǵallimi ',
        'status' => 'student',
        'city' => 'Nókis qalası',
        'region' => 'Qaraqalpaqstan Respublikası',
        'country' => 'Ózbekstan',
        'bio' => 'Men HTML hám CSS úyreniwdi jaqsı kóremen.',
        'education' => [
            ['school' => 'Qaraqalpaq mámleketlik universiteti', 'field' => 'Informatika', 'start' => 2023, 'end' => null],
            ['school' => '  ', 'field' => '', 'start' => null, 'end' => null],
        ],
        'experience' => [['org' => 'IT Park Nókis', 'role' => 'Stajyor', 'start' => 2025, 'end' => null]],
        'skills' => ['HTML', ' CSS ', 'html', 'JavaScript'],
        'email' => 'kuanish@example.com',
        'phone' => '+998 90 123 45 67',
        'links' => [
            'telegram' => '@kuanish_dev',
            'instagram' => 'https://www.instagram.com/kuanish',
            'github' => 'kuanish',
            'linkedin' => 'https://www.linkedin.com/in/kuanish',
            'website' => 'https://kuanish.uz',
        ],
    ], $overrides);
}

describe('profile fields', function () {
    it('saves a full profile for the owner and tidies it up', function () {
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', fullProfile())
            ->assertOk()
            ->assertJsonPath('data.headline', 'Frontend programmist, HTML muǵallimi')
            ->assertJsonPath('data.status', 'student')
            ->assertJsonPath('data.city', 'Nókis qalası')
            ->assertJsonPath('data.education', [['school' => 'Qaraqalpaq mámleketlik universiteti', 'field' => 'Informatika', 'start' => 2023, 'end' => null]])
            ->assertJsonPath('data.experience.0.org', 'IT Park Nókis')
            ->assertJsonPath('data.skills', ['HTML', 'CSS', 'JavaScript'])
            ->assertJsonPath('data.links.telegram', 'https://t.me/kuanish_dev')
            ->assertJsonPath('data.links.github', 'https://github.com/kuanish')
            ->assertJsonPath('data.links.instagram', 'https://www.instagram.com/kuanish')
            ->assertJsonPath('data.phone', '+998 90 123 45 67');
    });

    it('refuses a network link that points to another site', function () {
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', ['links' => ['instagram' => 'https://evil.example/kuanish']])
            ->assertUnprocessable()->assertJsonValidationErrors('links.instagram');
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', ['links' => ['facebook' => 'https://instagram.com/kuanish']])
            ->assertUnprocessable()->assertJsonValidationErrors('links.facebook');
    });

    it('refuses an unknown status, a far-off year and a street-level address field', function () {
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', [
            'status' => 'king',
            'education' => [['school' => 'Mektep', 'start' => 1800]],
            'phone' => 'call me',
        ])->assertUnprocessable()->assertJsonValidationErrors(['status', 'education.0.start', 'phone']);

        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', ['street' => 'Doslıq kóshesi 5'])->assertOk();
        expect(Author::firstWhere('user_id', $this->volunteer->id)->getAttributes())->not->toHaveKey('street');
    });

    it('lets an end year come before the start only as an error', function () {
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', ['experience' => [['org' => 'X', 'start' => 2025, 'end' => 2020]]])
            ->assertUnprocessable()->assertJsonValidationErrors('experience.0.end');
    });
});

describe('who can edit', function () {
    it('lets the admin and the owner edit a linked profile, but not an editor', function () {
        $id = $this->volunteer->author->id;

        $this->actingAs($this->editor)->putJson("/api/admin/authors/{$id}", ['headline' => 'X'])->assertForbidden();
        $this->actingAs($this->admin)->putJson("/api/admin/authors/{$id}", ['headline' => 'Admin jazdı'])->assertOk()->assertJsonPath('data.headline', 'Admin jazdı');
        $this->actingAs($this->volunteer)->putJson("/api/admin/authors/{$id}", ['headline' => 'Óz profilim'])->assertOk();
    });

    it('still lets an editor edit an external author', function () {
        $external = Author::factory()->create();
        $this->actingAs($this->editor)->putJson("/api/admin/authors/{$external->id}", fullProfile())->assertOk()
            ->assertJsonPath('data.status', 'student');
    });

    it('shows the linked account only to the admin', function () {
        $id = $this->volunteer->author->id;
        $this->actingAs($this->admin)->getJson("/api/admin/authors/{$id}")
            ->assertJsonPath('data.user.email', $this->volunteer->email);
        $this->actingAs($this->editor)->getJson("/api/admin/authors/{$id}")->assertJsonMissingPath('data.user');
    });
});

describe('linking an author to an account', function () {
    it('lets only the admin link an external author to a user, merging the user\'s own profile into it', function () {
        $external = Author::factory()->create(['name' => 'Barlıqbaev Kuanish']);
        $own = $this->volunteer->author;
        $own->update(['headline' => 'Óz profilimdegi', 'city' => 'Nókis']);
        $article = Article::factory()->create(['status' => ContentStatus::Published, 'published_at' => now()]);
        $article->authors()->attach($own->id, ['position' => 0]);

        $this->actingAs($this->editor)->putJson("/api/admin/authors/{$external->id}/user", ['user_id' => $this->volunteer->id])->assertForbidden();

        $this->actingAs($this->admin)->putJson("/api/admin/authors/{$external->id}/user", ['user_id' => $this->volunteer->id])
            ->assertOk()
            ->assertJsonPath('data.user_id', $this->volunteer->id)
            ->assertJsonPath('data.headline', 'Óz profilimdegi')
            ->assertJsonPath('data.city', 'Nókis');

        expect(Author::find($own->id))->toBeNull()
            ->and($article->authors()->pluck('authors.id')->all())->toBe([$external->id])
            ->and($this->volunteer->fresh()->author->id)->toBe($external->id);
    });

    it('refuses to take over an author already linked to someone else, and can unlink', function () {
        $other = User::factory()->create(['role' => Role::Volunteer]);
        $linked = $other->author;

        $this->actingAs($this->admin)->putJson("/api/admin/authors/{$linked->id}/user", ['user_id' => $this->volunteer->id])
            ->assertUnprocessable()->assertJsonValidationErrors('user_id');

        $this->actingAs($this->admin)->putJson("/api/admin/authors/{$linked->id}/user", ['user_id' => null])
            ->assertOk()->assertJsonPath('data.user_id', null);
        expect($linked->fresh()->user_id)->toBeNull();
    });
});

describe('public profile', function () {
    it('publishes the profile fields and dates on the author page', function () {
        $author = $this->volunteer->author;
        $this->actingAs($this->volunteer)->putJson('/api/admin/me/author', fullProfile())->assertOk();
        $article = Article::factory()->create(['status' => ContentStatus::Published, 'published_at' => now()]);
        $article->authors()->attach($author->id, ['position' => 0]);

        $this->getJson("/api/v1/authors/{$author->slug}")
            ->assertOk()
            ->assertJsonPath('data.headline', 'Frontend programmist, HTML muǵallimi')
            ->assertJsonPath('data.status', 'student')
            ->assertJsonPath('data.region', 'Qaraqalpaqstan Respublikası')
            ->assertJsonPath('data.education.0.start', 2023)
            ->assertJsonPath('data.skills.0', 'HTML')
            ->assertJsonPath('data.links.telegram', 'https://t.me/kuanish_dev')
            ->assertJsonPath('data.email', 'kuanish@example.com')
            ->assertJsonPath('data.cover_url', null)
            ->assertJsonStructure(['data' => ['created_at', 'updated_at']]);

        $this->getJson('/api/v1/authors')->assertJsonPath('data.0.headline', 'Frontend programmist, HTML muǵallimi');
    });

    it('gives the facts for the ready-made summary: count, topics and a few titles', function () {
        $author = $this->volunteer->author;
        $html = Language::factory()->create(['name' => 'HTML']);
        foreach (['<table>', '<tr>', '<td>', '<th>'] as $i => $title) {
            $entry = ReferenceEntry::factory()->create(['language_id' => $html->id, 'title' => $title, 'status' => ContentStatus::Published, 'published_at' => now()->subMinutes(10 - $i)]);
            $entry->authors()->attach($author->id, ['position' => 0]);
        }

        $this->getJson("/api/v1/authors/{$author->slug}")
            ->assertJsonPath('data.topics', ['HTML'])
            ->assertJsonCount(3, 'data.sample');
        $this->actingAs($this->volunteer)->getJson('/api/admin/me/author')
            ->assertJsonPath('data.public_stats.published_count', 4)
            ->assertJsonPath('data.public_stats.topics', ['HTML'])
            ->assertJsonCount(3, 'data.public_stats.sample');
    });
});
