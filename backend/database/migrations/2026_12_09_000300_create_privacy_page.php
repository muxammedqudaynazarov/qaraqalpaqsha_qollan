<?php

use App\Enums\ContentStatus;
use App\Models\Page;
use Illuminate\Database\Migrations\Migration;

/**
 * Qupıyalıq siyasatı (/privacy): Google/Yandex/GitHub OAuth ilovalari uchun majburiy havola.
 * Sahifa bo'lmasa yaratiladi; admin tahrirlagan matnga tegilmaydi.
 */
return new class extends Migration
{
    public function up(): void
    {
        if (Page::where('slug', 'privacy')->exists()) {
            return;
        }

        Page::withoutEvents(fn () => Page::create([
            'slug' => 'privacy',
            'title' => 'Qupıyalıq siyasatı',
            'body_html' => self::BODY,
            'status' => ContentStatus::Published,
            'published_at' => now(),
        ]));
    }

    public function down(): void
    {
        // Sahifa admin panelda tahrirlanadi; avtomatik o'chirilmaydi.
    }

    private const BODY = <<<'HTML'
<p>Bul bet QollanUZ (qollan.uz) saytı qanday maǵlıwmatlardı jıynaytuǵının, olardı ne ushın paydalanatuǵının hám qalay saqlaytuǵının túsindiredi.</p>
<h2>Qanday maǵlıwmatlar jıynaladı</h2>
<ul>
<li><p><strong>Hisap maǵlıwmatları.</strong> Dizimnen ótkende atıńız, email mánzilińiz hám parolińiz. Parol ashıq túrde saqlanbaydı, tek shifrlanǵan (xesh) túrinde.</p></li>
<li><p><strong>Google, Yandex yamasa GitHub arqalı kiriw.</strong> Bul xızmetler bizge tek atıńızdı, email mánzilińizdi, profil súwretińizdi hám hisabıńızdıń identifikatorın beredi. Xatlarıńızǵa, fayllarıńızǵa yamasa basqa maǵlıwmatlarıńızǵa kiriw huqıqın soramaymız.</p></li>
<li><p><strong>Siz tayarlaǵan materiallar.</strong> Sabaqlar, qollanba jazıwları, jańalıqlar, ózgertiw usınısları hám olarǵa jazǵan túsindirmelerińiz.</p></li>
<li><p><strong>Texnikalıq maǵlıwmatlar.</strong> Server jurnallarında IP mánzil hám brauzer haqqında maǵlıwmat saqlanadı. Kod iske túsirilgende kodtıń ózi saqlanbaydı, limitler ushın tek IP mánzildiń shifrlanǵan (xesh) kórinisi saqlanadı.</p></li>
</ul>
<h2>Maǵlıwmatlar ne ushın paydalanıladı</h2>
<ul>
<li><p>hisabıńızǵa kiriw hám onı basqarıw ushın;</p></li>
<li><p>siz tayarlaǵan materiallardıń janında avtor sıpatında atıńız hám súwretińizdi kórsetiw ushın;</p></li>
<li><p>saytı spam, botlar hám buzıwshılıqtan qorǵaw ushın.</p></li>
</ul>
<p>Email mánzilińiz saytta kórsetilmeydi. Biz maǵlıwmatlarıńızdı satpaymız, úshinshi táreplerge bermeymiz hám reklama ushın paydalanbaymız.</p>
<h2>Cookie fayllar</h2>
<p>Sayt tek kiriw sessiyasın saqlaw hám formalardı qorǵaw ushın zárúr cookie fayllardı paydalanadı. Reklama yamasa baqlaw (analitika) cookie faylları qollanılmaydı.</p>
<h2>Úshinshi tárep xızmetleri</h2>
<p>Sayt qáwipsizlik hám tezlik ushın Cloudflare arqalı jumıs isleydi. Dizimnen ótiw formasın botlardan qorǵaw ushın Cloudflare Turnstile qollanılıwı múmkin. Google, Yandex hám GitHub arqalı kirgende sol xızmetlerdiń óz qupıyalıq siyasatları da ámel etedi.</p>
<h2>Maǵlıwmatlardı óshiriw</h2>
<p>Hisabıńızdı hám onıń maǵlıwmatların óshiriwdi qálesańız, saytıń tómengi bólimindegi Telegram toparı arqalı biz benen baylanısıń. Saytta jariyalanǵan materiallar ashıq bilim resursınıń bólegi bolǵanlıqtan, olar avtor atı kórsetilmesten qaldırılıwı múmkin.</p>
<h2>Ózgerisler</h2>
<p>Bul siyasat ózgertilse, jańa versiyası usı bette jariyalanadı. Sońǵı jańalanıw: 2026-jıl 9-dekabr.</p>
HTML;
};
