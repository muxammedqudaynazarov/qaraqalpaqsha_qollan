<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\Course;
use App\Models\Language;
use App\Models\Lesson;
use App\Models\Page;
use App\Models\ReferenceEntry;
use App\Models\ReferenceGroup;
use Illuminate\Database\Seeder;

/**
 * Dizayndagi namuna kontent: C++ kursi (4-dars to'liq), HTML <a> yozuvi, bitta maqola,
 * statik sahifalar qoralamasi. Kontent bloklari: data-runnable kod, data-type="output|tip|note|task".
 */
class SampleContentSeeder extends Seeder
{
    private const CPP_LESSONS = [
        'Kirispe',
        'Birinshi programma',
        'Kirgiziw hám shıǵarıw',
        'Ózgeriwshiler hám maǵlıwmat túrleri',
        'Operatorlar',
        'Shártler: if hám switch',
        'Cikller',
        'Funkciyalar',
        'Massivler',
        'Kórsetkishler',
    ];

    public function run(): void
    {
        $this->cppCourse();
        $this->htmlReference();
        $this->article();
        $this->pages();
    }

    private function cppCourse(): void
    {
        $cpp = Language::where('slug', 'cpp')->firstOrFail();
        $course = Course::updateOrCreate(['slug' => 'cpp-sabaqligi'], [
            'language_id' => $cpp->id,
            'title' => 'C++ sabaqlıǵı',
            'description' => 'Baslawshılar ushın C++ tiliniń tiykarları: ózgeriwshiler, shártler, cikller, funkciyalar.',
            'level' => 'baslawshi',
            'is_published' => true,
        ]);

        foreach (self::CPP_LESSONS as $i => $title) {
            $position = $i + 1;
            $isSample = $position === 4;

            Lesson::updateOrCreate(['course_id' => $course->id, 'position' => $position], [
                'title' => $title,
                'summary' => $isSample ? 'Ózgeriwshi degen ne, onı qalay daǵazalaw kerek hám C++ tilindegi tiykarǵı maǵlıwmat túrleri.' : null,
                'body_html' => $isSample ? self::variablesLesson() : '',
                'status' => $isSample ? ContentStatus::Published : ContentStatus::Draft,
                'published_at' => $isSample ? now()->subDay() : null,
            ]);
        }
    }

    private function htmlReference(): void
    {
        $html = Language::where('slug', 'html')->firstOrFail();
        $group = ReferenceGroup::updateOrCreate(
            ['language_id' => $html->id, 'slug' => 'html-tegleri'],
            ['title' => 'HTML tegleri', 'sort_order' => 1],
        );

        $anchor = ReferenceEntry::updateOrCreate(['language_id' => $html->id, 'parent_id' => null, 'slug' => 'a'], [
            'group_id' => $group->id,
            'title' => '<a>',
            'summary' => 'Silteme',
            'syntax' => '<a href="mánzil">silteme teksti</a>',
            'body_html' => self::anchorEntry(),
            'browser_support' => ['chrome' => '1.0+', 'edge' => '12+', 'firefox' => '1.0+', 'safari' => '1.0+', 'opera' => '2.0+', 'samsung' => '1.0+', 'android' => '1.0+', 'ios' => '1.0+'],
            'sort_order' => 2,
            'status' => ContentStatus::Published,
            'published_at' => now()->subDay(),
        ]);

        // Teg atributlari — alohida sahifalar (htmlbook.ru kabi): /reference/html/a/href …
        $attributes = [
            ['href', 'Silteme alıp baratuǵın mánzil (URL).', '<a href="https://qollan.uz">QollanUZ</a>'],
            ['target', 'Siltemeniń qay jerde ashılatuǵının belgileydi. Mısalı, _blank — jańa aynada.', '<a href="..." target="_blank">…</a>'],
            ['download', 'Bettiń ornına fayldı júklep aladı.', '<a href="fayl.pdf" download>Júklep alıw</a>'],
            ['rel', 'Házirgi bet penen siltelgen hújjet arasındaǵı baylanıstı kórsetedi.', '<a href="..." rel="noopener">…</a>'],
            ['hreflang', 'Siltelgen hújjettiń tilin kórsetedi.', '<a href="..." hreflang="en">…</a>'],
            ['title', 'Kursor ústine kelgende kórinetuǵın qosımsha tekst.', '<a href="..." title="Qosımsha tekst">…</a>'],
        ];
        foreach ($attributes as $i => [$name, $summary, $syntax]) {
            ReferenceEntry::updateOrCreate(['parent_id' => $anchor->id, 'slug' => $name], [
                'title' => $name,
                'summary' => $summary,
                'syntax' => $syntax,
                'body_html' => '<p>'.e($summary).'</p>',
                'sort_order' => $i + 1,
                'status' => ContentStatus::Published,
                'published_at' => now()->subDay(),
            ]);
        }
    }

    private function article(): void
    {
        $article = Article::updateOrCreate(['slug' => 'fetch-menen-serverden-magliwmat-aliw'], [
            'title' => 'fetch() menen serverden maǵlıwmat alıw',
            'excerpt' => 'Async/await, qátelerdi uslaw hám JSON menen islewdi qádemme-qádem kórip shıǵamız.',
            'body_html' => '<p><code>fetch()</code> — brauzerde serverge soraw jiberiwdiń zamanagóy usılı.</p>'
                .'<pre><code class="language-javascript">const juwap = await fetch("/api/v1/languages");'."\n"
                .'const maglıwmat = await juwap.json();'."\n".'console.log(maglıwmat);</code></pre>',
            'status' => ContentStatus::Published,
            'published_at' => now()->subDays(2),
        ]);

        $article->languages()->syncWithoutDetaching(Language::where('slug', 'javascript')->pluck('id'));
    }

    private function pages(): void
    {
        $pages = [
            'about' => 'Biz haqqımızda',
            'help' => 'Járdem',
            'terms' => 'Materiallardı paydalanıw',
        ];

        foreach ($pages as $slug => $title) {
            Page::firstOrCreate(['slug' => $slug], ['title' => $title, 'body_html' => '', 'status' => ContentStatus::Draft]);
        }
    }

    private static function variablesLesson(): string
    {
        return <<<'HTML'
<p>Ózgeriwshi — bul programma islep turǵan waqıtta maǵlıwmattı saqlaytuǵın atalǵan orın. C++ tilinde hár bir ózgeriwshiniń anıq túri boladı: ol qanday mánisti saqlay alatuǵının hám yadta qansha orın iyeleytuǵının belgileydi.</p>
<h2 id="dagazalaw">Ózgeriwshini daǵazalaw</h2>
<p>Ózgeriwshi jaratıw ushın aldı menen onıń túrin, keyin atın jazamız. Teńlik belgisinen keyin baslanǵısh mánis beriledi.</p>
<pre><code class="language-cpp">túr atı = mánis;      // mısalı: int jas = 17;</code></pre>
<h2 id="misal">Mısal</h2>
<pre><code class="language-cpp" data-runnable="true">#include &lt;iostream&gt;
#include &lt;string&gt;
using namespace std;

int main() {
    int jas = 17;            // pútin san
    double boy = 1.75;       // bólshek san
    char belgi = 'A';        // bir belgi
    string ati = "Aydana";   // tekst
    bool student = true;     // logikalıq mánis

    cout &lt;&lt; ati &lt;&lt; ", " &lt;&lt; jas &lt;&lt; " jasta" &lt;&lt; endl;
    return 0;
}</code></pre>
<div data-type="output"><pre>Aydana, 17 jasta</pre></div>
<h2 id="turler">Tiykarǵı maǵlıwmat túrleri</h2>
<table>
<thead><tr><th>Túr</th><th>Ólshemi (ádette)</th><th>Mısal</th><th>Táriypi</th></tr></thead>
<tbody>
<tr><td><code>int</code></td><td>4 bayt</td><td><code>42</code></td><td>Pútin san</td></tr>
<tr><td><code>double</code></td><td>8 bayt</td><td><code>3.14</code></td><td>Bólshek san</td></tr>
<tr><td><code>char</code></td><td>1 bayt</td><td><code>'A'</code></td><td>Bir belgi</td></tr>
<tr><td><code>bool</code></td><td>1 bayt</td><td><code>true</code></td><td>Logikalıq mánis: true yamasa false</td></tr>
<tr><td><code>string</code></td><td>Tekstke baylanıslı</td><td><code>"Sálem"</code></td><td>Tekst — belgiler qatarı</td></tr>
</tbody>
</table>
<div data-type="tip"><p>Ózgeriwshilerge mánisin túsindiretuǵın atlar beriń: <code>x</code> yamasa <code>a</code> emes, al <code>jas</code>, <code>baha</code>, <code>sanaq</code>.</p></div>
<div data-type="task">
<p>Óz atıńız hám tuwılǵan jılıńızdı saqlaytuǵın eki ózgeriwshi jaratıń hám olardı ekranǵa shıǵarıń.</p>
<details><summary>Sheshimin kóriw</summary>
<pre><code class="language-cpp" data-runnable="true">#include &lt;iostream&gt;
#include &lt;string&gt;
using namespace std;

int main() {
    string ati = "Aydana";
    int tuwilgan_jil = 2008;
    cout &lt;&lt; ati &lt;&lt; " " &lt;&lt; tuwilgan_jil &lt;&lt; "-jılı tuwılǵan" &lt;&lt; endl;
    return 0;
}</code></pre>
</details>
</div>
HTML;
    }

    private static function anchorEntry(): string
    {
        return <<<'HTML'
<p><code>&lt;a&gt;</code> tegi silteme jaratıw ushın qollanıladı. Silteme basqa betke, faylǵa, elektron pochta mánziline yamasa usı bettiń belgili bir bólimine alıp barıwı múmkin.</p>
<p>Siltemeniń mánzili <code>href</code> atributında jazıladı, al tegler arasındaǵı tekst betde basıwǵa bolatuǵın silteme bolıp kórinedi.</p>
<h2 id="misal">Mısal</h2>
<pre><code class="language-html" data-runnable="true">&lt;!DOCTYPE html&gt;
&lt;html lang="kaa"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;title&gt;Siltemeler&lt;/title&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;p&gt;&lt;a href="https://example.com"&gt;Basqa saytqa ótiw&lt;/a&gt;&lt;/p&gt;
  &lt;p&gt;&lt;a href="baylanis.html" target="_blank"&gt;Baylanıs beti&lt;/a&gt;&lt;/p&gt;
  &lt;p&gt;&lt;a href="mailto:info@example.com"&gt;Bizge xat jazıń&lt;/a&gt;&lt;/p&gt;
  &lt;p&gt;&lt;a href="#joqari"&gt;Joqarıǵa qaytıw&lt;/a&gt;&lt;/p&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
<div data-type="note"><p><code>href</code> atributı joq <code>&lt;a&gt;</code> tegi silteme emes — ol tek ǵana orın belgisi bolıp esaplanadı hám klaviatura menen tańlanbaydı.</p></div>
HTML;
    }
}
