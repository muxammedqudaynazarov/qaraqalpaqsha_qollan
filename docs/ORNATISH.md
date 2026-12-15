# qollan.uz — serverga o'rnatish qo'llanmasi

Ubuntu 24.04 / Debian 12–13 server uchun (VPS, kamida 2 GB RAM). Buyruqlar `sudo` bilan yozilgan; `root` bo'lsangiz `sudo` ni tashlab yozing.

**PHP versiyasi:** PHP 8.3 yoki undan yangi. Buyruq qatoridagi `php` va PHP-FPM **bir xil versiyada** bo'lishi shart.
Versiyani `php -v` bilan bilib oling va quyidagi buyruqlarda `8.3` o'rniga shu versiyani yozing (masalan, `php8.5-fpm`).

Tuzilma: **Nginx** → `qollan.uz` (Next.js, `127.0.0.1:3000`) va `api.qollan.uz` (Laravel, PHP-FPM).
Next.js API'ni server ichidagi `127.0.0.1:8081` orqali o'qiydi; Laravel kesh yangilash uchun
`127.0.0.1:3000/api/revalidate` ga murojaat qiladi (bu manzil tashqaridan yopiq).

---

## 0. DNS

Domen panelida (yoki Cloudflare'da) uchta `A` yozuv: `qollan.uz`, `www.qollan.uz`, `api.qollan.uz` → server IP manzili.
Cloudflare ishlatsangiz, sertifikat olinmaguncha proksini (to'q sariq bulut) o'chirib turing — 9-bo'limga qarang.

## 1. Kerakli dasturlarni o'rnatish

```bash
sudo apt update && sudo apt upgrade -y

sudo apt install -y git curl unzip openssl nginx certbot python3-certbot-nginx \
  php8.3-cli php8.3-fpm php8.3-pgsql php8.3-mbstring php8.3-xml php8.3-curl \
  php8.3-intl php8.3-zip postgresql postgresql-contrib composer

# Node.js 22 LTS
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

RAM 2 GB dan kam bo'lsa — swap qo'shing (Next.js build uchun):

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

## 2. Kodni yuklab olish

```bash
sudo mkdir -p /var/www && cd /var/www
sudo git clone https://github.com/muxammedqudaynazarov/qaraqalpaqsha_qollan.git qollan
cd /var/www/qollan
```

Repozitoriy yopiq (private) bo'lsa — GitHub'da *Deploy key* (SSH) yoki *fine-grained token* yarating va shu bilan klonlang.

## 3. Talablarni tekshirish

```bash
bash scripts/check-requirements.sh
```

Har bir qator: `✓` — bor, `✗` — majburiy va yo'q (→ ostida o'rnatish buyrug'i), `!` — ixtiyoriy.
Oxirida "Tayyor" chiqishi kerak.

## 4. Saytni o'rnatish va sozlash

```bash
sudo SITE_URL=https://qollan.uz API_PUBLIC_URL=https://api.qollan.uz \
     ADMIN_EMAIL=admin@qollan.uz ADMIN_PASSWORD='kamida-10-belgili-parol' \
     bash scripts/setup.sh prod
```

Skript nima qiladi:

1. Talablarni tekshiradi.
2. `backend/.env` ni yaratadi/yangilaydi: baza paroli va kesh kaliti tasodifiy yaratiladi, cookie domeni, xavfsizlik sozlamalari.
3. PostgreSQL'da `qollan` foydalanuvchisi va bazasini, `pg_trgm` kengaytmasini yaratadi.
4. `composer install`, migratsiyalar, **birinchi o'rnatishda** boshlang'ich ma'lumotlar va admin
   (admin paroli `.env` ga yozilmaydi), Laravel keshlari.
5. `npm ci` va Next.js build.
6. `deploy/generated/` ga Nginx va systemd fayllarini tayyorlaydi.

Skriptni qayta ishga tushirish xavfsiz: mavjud parollar, kalitlar va tahrirlangan kontent saqlanadi.

## 5. Nginx, frontend servisi va HTTPS

```bash
cd /var/www/qollan
sudo cp deploy/generated/qollan.conf /etc/nginx/sites-available/qollan
sudo ln -sf /etc/nginx/sites-available/qollan /etc/nginx/sites-enabled/qollan
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx

sudo cp deploy/generated/qollan-frontend.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now qollan-frontend

sudo certbot --nginx -d qollan.uz -d www.qollan.uz -d api.qollan.uz --redirect
```

## 6. Firewall

```bash
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

PostgreSQL (5432), Next.js (3000) va ichki API (8081) tashqaridan ochilmasin — ular faqat `127.0.0.1` da ishlaydi.

## 7. Ishlayotganini tekshirish

```bash
curl -I https://qollan.uz                          # 200 va Content-Security-Policy sarlavhasi
curl https://api.qollan.uz/api/v1/health           # {"status":"ok"}
curl -s https://api.qollan.uz/api/v1/languages | head -c 300
# API hujjati brauzerda: https://api.qollan.uz/docs/api

systemctl status qollan-frontend --no-pager
journalctl -u qollan-frontend -f                   # Next.js loglari
tail -f /var/www/qollan/backend/storage/logs/laravel.log
```

## 8. Yangilash (yangi kod chiqqanda)

```bash
cd /var/www/qollan
sudo git pull
sudo bash scripts/setup.sh prod
sudo systemctl restart qollan-frontend
sudo systemctl reload php8.3-fpm   # php -v dagi versiya
```

## 9. Cloudflare (ixtiyoriy)

1. Cloudflare'da **Add a domain** → `qollan.uz` → **Free** reja.
2. Domen ro'yxatdan o'tgan joyda (registrator paneli) NS serverlarni Cloudflare bergan ikkita NS ga almashtiring.
   DNSSEC yoqilgan bo'lsa, avval uni o'chiring.
3. **DNS → Records:** `A @`, `A www`, `A api` → server IP (IPv6 bo'lsa `AAAA` ham). Boshida hammasi **DNS only** (kulrang bulut).
4. Serverda sertifikat oling (5-bo'lim, `certbot`).
5. **SSL/TLS → Overview:** rejim **Full (strict)**. *Flexible* tanlamang — sayt cheksiz qayta yo'naltirishga tushadi.
6. **SSL/TLS → Edge Certificates:** Always Use HTTPS — On, Minimum TLS Version — 1.2.
7. **Speed → Optimization:** **Rocket Loader — Off**. **Scrape Shield:** Email Address Obfuscation — Off.
   Web Analytics avtomatik qo'shilmasin. Bular sahifaga skript qo'shadi va saytning CSP himoyasi ularni to'sadi.
8. Proksini (to'q sariq bulut) yoqish:
   - **Server O'zbekistonda (TAS-IX):** odatda **DNS only** qoldiring; proksini faqat hujum paytida yoqing.
   - **Server chet elda:** `qollan.uz`, `www`, `api` uchun proksini yoqing.
9. Proksi yoqilganda serverda bir marta (keyin oyiga bir marta):

```bash
cd /var/www/qollan && sudo bash scripts/cloudflare-realip.sh
```

Skript Cloudflare'ning joriy IP ro'yxatini yuklab, Nginx'ga haqiqiy mijoz IP'sini ko'rsatadi
(`CF-Connecting-IP`). Shunda limitlar va loglar to'g'ri ishlaydi; `backend/.env` dagi `TRUSTED_PROXIES` bo'sh qoladi.

## 10. Admin panel

- Kirish: **https://qollan.uz/login** (header'dagi "Kiriw"). Birinchi admin — `setup.sh prod` dagi
  `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
- Ro'yxatdan o'tish: **https://qollan.uz/register**. Yangi hisob darhol **volontyor** bo'ladi:
  qoralama yozadi va tekshiruvga yuboradi, nashr qilishni muharrir yoki admin qiladi.
  Volontyorga kuniga 20 ta rasm va 50 ta yangi material limiti bor.
- Spam hisob: **Admin → Paydalanıwshılar → Bloklaw**. Spam ko'payib ketsa:
  **Sazlawlar → "Dizimnen ótiw ashıq"** belgisini olib tashlang (Google/Yandex orqali ham yangi hisob ochilmaydi).
- Rol berish (redaktor, administrator) ham **Paydalanıwshılar** sahifasida.
- Mualliflar: har bir foydalanuvchiga avtomatik muallif profili ochiladi (**Profil** sahifasida rasm,
  qisqacha ma'lumot, havolalar). Sayt xodimi bo'lmagan muallifni **Avtorlar → Jańa qosıw** orqali qo'shing.
  Muallif saytda faqat kamida bitta nashr qilingan materiali bo'lsa ko'rinadi.

- Brauzer ikonkalari (qollanbadagi "Brauzerlerde qollap-quwatlanıwı" jadvali): `frontend/public/browsers/` papkasiga
  `chrome`, `edge`, `firefox`, `safari`, `opera`, `samsung`, `android`, `ios` nomli `.svg` (yoki `.png`, `.webp`) fayllarni qo'ying,
  keyin `sudo bash scripts/setup.sh prod` va `systemctl restart qollan-frontend`. Fayl bo'lmasa brauzer nomining bosh harfi ko'rinadi.

## 11. Google, Yandex, GitHub orqali kirish va Turnstile (ixtiyoriy)

Kalitlar bo'lmasa ham sayt email va parol bilan ishlaydi; tugmalar kalit qo'shilganda o'zi paydo bo'ladi.
Menyu nomlari vaqt o'tishi bilan biroz o'zgarishi mumkin.

**Google:**

1. https://console.cloud.google.com → yangi loyiha (masalan "QollanUZ").
2. **Google Auth Platform** (APIs & Services → OAuth consent screen): ilova nomi "QollanUZ", qo'llab-quvvatlash
   emaili, auditoriya **External**. Keyin **Audience → Publish app** (aks holda faqat test foydalanuvchilar kira oladi).
3. **Clients → Create client** → turi **Web application**.
   **Authorized redirect URIs:** `https://api.qollan.uz/auth/google/callback`
4. Chiqqan **Client ID** va **Client secret** ni saqlang.

**Yandex:**

1. https://oauth.yandex.ru/client/new → ilova nomi "QollanUZ", platforma **Veb-servislar**.
2. **Redirect URI:** `https://api.qollan.uz/auth/yandex/callback`
3. Ruxsatlar: email manziliga kirish, foydalanuvchi rasmi (avatar), login va ism.
4. **ClientID** va **Client secret** ni saqlang.

**GitHub:**

1. https://github.com/settings/developers → **OAuth Apps → New OAuth App** (tashkilot nomidan bo'lsa — tashkilot sozlamalarida).
2. Application name: `QollanUZ`, Homepage URL: `https://qollan.uz`,
   **Authorization callback URL:** `https://api.qollan.uz/auth/github/callback`
3. **Client ID** ni saqlang, **Generate a new client secret** bilan maxfiy kalitni oling.

**Cloudflare Turnstile** (ro'yxatdan o'tish formasini botlardan himoya qiladi; Cloudflare proksisi shart emas):

1. Cloudflare panelida **Turnstile → Add widget**: nomi "QollanUZ", hostname `qollan.uz`, rejim **Managed**.
2. **Site Key** va **Secret Key** ni saqlang.

Kalitlarni serverga yozish (bo'sh qoldirilganlari o'zgarmaydi, keyin ham shu buyruq bilan qo'shish mumkin):

```bash
cd /var/www/qollan
sudo GOOGLE_CLIENT_ID='...' GOOGLE_CLIENT_SECRET='...' \
     YANDEX_CLIENT_ID='...' YANDEX_CLIENT_SECRET='...' \
     GITHUB_CLIENT_ID='...' GITHUB_CLIENT_SECRET='...' \
     TURNSTILE_SITE_KEY='...' TURNSTILE_SECRET_KEY='...' \
     bash scripts/setup.sh prod
sudo systemctl restart qollan-frontend && sudo systemctl reload php8.3-fpm
```

Tugmalardagi logotiplar: xizmatlarning rasmiy logotip fayllarini `frontend/public/auth/` ga
`google.svg`, `yandex.svg`, `github.svg` nomi bilan qo'ying (png/webp ham bo'ladi); fayl bo'lmasa tugma logotipsiz chiqadi.

Yoki `backend/.env` dagi shu qatorlarni qo'lda to'ldirib, `cd backend && sudo -u www-data php artisan optimize` bajaring.
Tekshirish: `curl https://api.qollan.uz/api/admin/auth/config` → `providers` ro'yxatida `google`, `yandex`, `github`.

## 11a. Qidiruv tizimlariga qo'shish (Google, Yandex, Bing)

Sayt qidiruv tizimlari uchun tayyor: `sitemap.xml`, `robots.txt`, har bir sahifada canonical, Open Graph va
schema.org (JSON-LD) ma'lumotlari, muallif sahifalarida `Person`. Lekin yangi domenni qidiruv tizimlari o'zi juda
sekin topadi — saytni ularga **qo'lda qo'shish** kerak:

1. **Google Search Console** — https://search.google.com/search-console
   - **Domain** turini tanlang (`qollan.uz`) → Google bergan **TXT** yozuvini Cloudflare'da
     **DNS → Add record → TXT**, Name: `@` sifatida qo'shing → **Verify**.
     (Yoki **URL prefix** turi → "HTML tag" usuli → `content="…"` ichidagi kodni admin panel →
     **Sazlawlar → Google Search Console kodı** ga yozing.)
   - **Sitemaps** → `https://qollan.uz/sitemap.xml` → **Submit**.
   - **URL Inspection** → bosh sahifa va muhim sahifalar uchun **Request indexing**.
2. **Yandex Webmaster** — https://webmaster.yandex.com → saytni qo'shing → tasdiqlash: **meta-teg** (kodni
   admin → Sazlawlar → **Yandex Webmaster kodı** ga) yoki **DNS** (TXT yozuvi Cloudflare'da) →
   **Indeksatsiya → Sitemap fayllari** → `https://qollan.uz/sitemap.xml`.
3. **Bing Webmaster Tools** — https://www.bing.com/webmasters → **Import from Google Search Console**.

Cloudflare'da **Security → Bots** bo'limida qidiruv robotlari bloklanmaganini tekshiring ("verified bots"
ruxsat etilgan bo'lishi kerak). Indekslash odatda bir necha kundan bir necha haftagacha davom etadi; muallif
ismi bo'yicha natijalar muallif sahifasi (`/authors/...`) indekslangandan keyin chiqadi.

### Kalit so'zlar (gilt sózler)

- **Bosh sahifa:** admin → Sazlawlar → "Bas bettiń atı" (Google/Yandex natijasidagi sarlavha) va "Saytqa tiyisli gilt sózler".
- **Har bir material, til va kurs:** tahrirlash formasining oxirida "Gilt sózler" maydoni (Enter yoki vergul bilan qo'shiladi).
- Kalit so'zlar `<meta name="keywords">` ga (ı→i kabi oddiy klaviatura shakli bilan), JSON-LD'ga va sahifa oxiridagi
  ko'rinadigan "Gilt sózler" blokiga tushadi. Google meta keywords'ni hisobga olmaydi — eng muhimi so'zlarning
  sarlavha, matn va havolalarda bo'lishi hamda boshqa saytlardan havolalar.

### Avtor anketasi va AI uchun tayyor matn

- **Kim to'ldiradi:** avtorning o'zi — admin panel → **Profil**; admin — **Avtorlar** → ✎. Akkauntga bog'langan
  anketani faqat admin va egasi o'zgartiradi; akkauntsiz (tashqi) avtorni muharrir ham o'zgartiradi.
- **Akkauntga bog'lash** (faqat admin): Avtorlar → ✎ → "Hisap" kartasi. Bog'langanda foydalanuvchining o'z
  profili (materiallari bilan) shu avtorga qo'shiladi.
- **Maydonlar:** qisqacha tanishtiruv, statusi (student, o'quvchi, o'qituvchi, dasturchi), o'qish va ish joylari
  (yillari bilan), yashash joyi (faqat shahar/viloyat), bilim sohalari, ochiq e-pochta/telefon, ijtimoiy tarmoqlar
  (`@username` ham bo'ladi — tizim havolaga aylantiradi), rasm va muqova.
- **"Google hám AI ushın tayın tekst":** tizim anketadan faktlarga asoslangan paragraf tuzadi. U avtor sahifasida
  ("Qısqasha maǵlıwmat"), `<meta name="description">` va JSON-LD (`ProfilePage` → `Person`: o'qish/ish joyi,
  yashash joyi, bilim sohalari, tarmoqlar, materiallar soni) ichida bo'ladi. Google AI Overviews uchun alohida
  talab yo'q — sahifa indekslangan bo'lishi yetarli; yangilangan sahifani Search Console'da qayta indekslashni so'rang.
- Ochiq avtor sahifasi faqat kamida bitta materiali e'lon qilingan avtorda ochiladi.

## 12. Zaxira nusxa (backup)

Har kuni 03:30 da bazani saqlash, 14 kundan eskilarini o'chirish:

```bash
sudo mkdir -p /var/backups/qollan && sudo chown postgres /var/backups/qollan
sudo -u postgres crontab -e
# quyidagi qatorni qo'shing:
30 3 * * * pg_dump -Fc qollan > /var/backups/qollan/qollan-$(date +\%F).dump && find /var/backups/qollan -name '*.dump' -mtime +14 -delete
```

Tiklash: `sudo -u postgres pg_restore --clean -d qollan /var/backups/qollan/qollan-YYYY-MM-DD.dump`.
Yuklangan rasmlar: `backend/storage/app/public/media/` papkasini ham zaxiralang.

## 13. Lokal kompyuterda ishga tushirish (dasturchilar uchun)

```bash
bash scripts/check-requirements.sh
bash scripts/setup.sh dev
cd backend && php artisan serve        # 1-terminal: http://localhost:8000
cd frontend && npm run dev             # 2-terminal: http://localhost:3000
```

## 14. Tez-tez uchraydigan muammolar

| Belgi | Sabab va yechim |
|---|---|
| `502 Bad Gateway` (qollan.uz) | Next.js ishlamayapti: `journalctl -u qollan-frontend -n 50`, keyin `sudo systemctl restart qollan-frontend` |
| `502` (api.qollan.uz) | PHP-FPM ishlamayapti: `sudo systemctl restart php8.3-fpm` |
| "Sayt waqıtsha islemey tur" | Next.js API'ga ulana olmayapti: `curl http://127.0.0.1:8081/api/v1/health` |
| `500` (API) | `backend/storage/logs/laravel.log`; ruxsatlar: `sudo chown -R www-data:www-data backend/storage backend/bootstrap/cache` |
| Build xotira yetmadi | swap qo'shing (1-bo'lim) |
| Admin o'zgarishlari saytda ko'rinmayapti | `backend/.env` dagi `FRONTEND_REVALIDATE_SECRET` va `frontend/.env.production.local` dagi `REVALIDATE_SECRET` bir xil bo'lishi kerak |
