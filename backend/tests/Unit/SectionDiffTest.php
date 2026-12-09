<?php

use App\Support\SectionDiff;

it('finds the sections whose text changed, by their heading', function () {
    $before = '<p>Kirispe tekst.</p><h2 id="sintaksis">Sintaksis</h2><p>a</p><h2 id="atributlar">Atributlar</h2><p>b</p>';
    $after = '<p>Kirispe tekst.</p><h2 id="sintaksis">Sintaksis</h2><p>a</p><h2 id="atributlar">Atributlar</h2><p>b, c</p><h2 id="misal">Mısal</h2><p>d</p>';

    expect(SectionDiff::changed($before, $after))->toBe([
        ['key' => 'section:atributlar', 'title' => 'Atributlar'],
        ['key' => 'section:misal', 'title' => 'Mısal'],
    ]);
});

it('reports the introduction before the first heading', function () {
    expect(SectionDiff::changed('<p>Eski</p><h2 id="a">A</h2><p>x</p>', '<p>Jańa</p><h2 id="a">A</h2><p>x</p>'))
        ->toBe([['key' => 'intro', 'title' => 'Kirispe']]);
});

it('ignores whitespace-only differences and headings without ids still count', function () {
    expect(SectionDiff::changed("<p>bir   eki</p>\n", '<p>bir eki</p>'))->toBe([])
        ->and(SectionDiff::changed('<h2>Atsız</h2><p>a</p>', '<h2>Atsız</h2><p>b</p>'))->toBe([['key' => 'heading:atsız', 'title' => 'Atsız']]);
});
