# Avtor anketasi (LinkedIn uslubida) — qisqa dizayn

**Maqsad.** Avtorlarni sayt orqali tanitish (reklama): talaba/kasbi, o'qish joyi, yashash joyi,
ijtimoiy tarmoqlar va boshqa ma'lumotlar LinkedIn/Facebook anketasi kabi ko'rinadi. Google (shu
jumladan AI Overviews / AI Mode) va boshqa AI tizimlar avtor haqida shu sahifadan bilib olishi uchun
tizim anketadan tayyor, faktlarga asoslangan matn tuzadi.

**Foydalanuvchi qarorlari (2026-12-15):**
- Egasining o'zgarishlari darhol ko'rinadi (tasdiqsiz). Ochiq sahifa baribir faqat e'lon qilingan
  materiali bor avtorda ochiladi (avvalgidek 404).
- Manzil: shahar/tuman + viloyat (+ davlat). Ko'cha va uy yo'q.
- Ko'rinish: LinkedIn kabi — muqova + rasm, ikki ustun (chapda batafsil, o'ngda qisqa karta).

**Ma'lumot (authors jadvaliga):** headline (140), status (student | pupil | teacher | developer | other),
city, region, country (80), education [{school, field, start, end}] ≤ 6, experience [{org, role, start,
end}] ≤ 6, skills [string ≤ 40] ≤ 20, email, phone (ochiq aloqa, ixtiyoriy), cover_media_id; bio 3000 gacha.
links: website, telegram, instagram, facebook, linkedin, github, youtube, x — `@username` ham qabul
qilinadi (URL ga aylanadi), to'liq URL shu tarmoq domenida bo'lishi shart.

**Huquqlar:** akkauntga bog'langan avtor anketasini — admin va egasi; akkauntsiz (tashqi) avtorni —
muharrir va admin (avvalgidek). Avtorni akkauntga bog'lash/ajratish — faqat admin
(`PUT /api/admin/authors/{id}/user`); bog'lashda foydalanuvchining avtomatik profili (materiallari bilan)
shu avtorga birlashtiriladi.

**AI uchun matn:** `authorSummary()` faqat to'ldirilgan faktlardan qoraqalpoqcha paragraf tuzadi
(kim, qayerda o'qiydi/ishlaydi, qayerda yashaydi, saytda nechta va qaysi mavzuda material yozgan,
bilim sohalari, tarmoqlar). U sahifada ko'rinadi ("Qısqasha maǵlıwmat"), meta description va JSON-LD
`description` ga ketadi; panelda oldindan ko'rinadi va nusxa olinadi. JSON-LD: ProfilePage
(dateCreated, dateModified) → Person (jobTitle, alumniOf, affiliation, worksFor, homeLocation,
knowsAbout, sameAs, email, telephone, agentInteractionStatistic WriteAction).

**Mening qarorlarim:** kurs raqami saqlanmaydi, joriy o'qish boshlangan yildan hisoblanadi (1–6
oralig'ida bo'lsa ko'rsatiladi); ijtimoiy tarmoqlar logotipsiz, matnli tugmalar; muqova ixtiyoriy,
bo'lmasa sokin rang; muharrir endi bog'langan (birovning) anketasini tahrirlamaydi.
