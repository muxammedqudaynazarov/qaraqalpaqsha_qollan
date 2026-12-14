<?php

use App\Enums\Role;
use App\Models\ReferenceGroup;
use App\Models\User;

beforeEach(function () {
    $this->editor = User::factory()->create(['role' => Role::Editor]);
    $this->group = ReferenceGroup::factory()->create();
});

function entryWithSupport(array $support)
{
    return test()->actingAs(test()->editor)->postJson('/api/admin/content/reference-entries', [
        'title' => '<b>', 'group_id' => test()->group->id, 'browser_support' => $support,
    ]);
}

it('stores browser versions like htmlbook (1.0+, 12) next to the old levels', function () {
    entryWithSupport(['chrome' => '1.0+', 'edge' => '12', 'firefox' => 'full', 'safari' => 'partial', 'android' => 'none', 'ios' => '3.2+', 'opera' => '9.5', 'samsung' => '1.0+'])
        ->assertCreated()
        ->assertJsonPath('data.fields.browser_support.chrome', '1.0+')
        ->assertJsonPath('data.fields.browser_support.ios', '3.2+');
});

it('adds the plus to a bare lowest version and leaves levels alone', function () {
    entryWithSupport(['opera' => '10.50', 'edge' => '12', 'chrome' => '1.0+', 'firefox' => 'full', 'safari' => 'partial'])
        ->assertCreated()
        ->assertJsonPath('data.fields.browser_support.opera', '10.50+')
        ->assertJsonPath('data.fields.browser_support.edge', '12+')
        ->assertJsonPath('data.fields.browser_support.chrome', '1.0+')
        ->assertJsonPath('data.fields.browser_support.firefox', 'full')
        ->assertJsonPath('data.fields.browser_support.safari', 'partial');
});

it('rejects unknown browsers and anything that is not a version or level', function () {
    entryWithSupport(['chrome' => '<script>'])->assertUnprocessable()->assertJsonValidationErrors('browser_support.chrome');
    entryWithSupport(['netscape' => '1.0+'])->assertUnprocessable()->assertJsonValidationErrors('browser_support');
});
