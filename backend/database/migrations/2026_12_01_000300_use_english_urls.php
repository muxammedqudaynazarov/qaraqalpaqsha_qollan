<?php

use App\Models\Page;
use App\Models\Setting;
use Illuminate\Database\Migrations\Migration;

/** Sayt manzillari inglizchaga o'tdi: mavjud sozlamalar va statik sahifa slug'larini yangilaydi. */
return new class extends Migration
{
    private const PREFIXES = [
        '/sabaqliqlar' => '/tutorials',
        '/aniqlamaliqlar' => '/reference',
        '/maqalalar' => '/articles',
        '/retseptler' => '/recipes',
        '/amaliyat' => '/practice',
        '/izlew' => '/search',
        '/tiller' => '/languages',
    ];

    private const PAGES = ['haqqinda' => 'about', 'jardem' => 'help', 'materiallardi-paydalaniw' => 'terms'];

    public function up(): void
    {
        $searches = Setting::get('popular_searches');
        if (is_array($searches)) {
            Setting::put('popular_searches', array_map(fn (array $item) => [
                'label' => $item['label'],
                'path' => $this->translate($item['path']),
            ], $searches));
        }

        foreach (self::PAGES as $old => $new) {
            if (! Page::where('slug', $new)->exists()) {
                Page::where('slug', $old)->update(['slug' => $new]);
            }
        }
    }

    private function translate(string $path): string
    {
        foreach (self::PREFIXES as $old => $new) {
            if ($path === $old || str_starts_with($path, $old.'/') || str_starts_with($path, $old.'?')) {
                return $new.substr($path, strlen($old));
            }
        }

        return $path;
    }
};
