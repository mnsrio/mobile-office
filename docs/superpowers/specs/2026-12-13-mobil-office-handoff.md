# Mobil Office — Handoff / ilkin dizayn

Tarix: 2026-12-13
Status: İlkin fikir. Claude Code-da brainstorming ilə tamamlanmalı, istifadəçi
təsdiq etməzdən əvvəl kod yazılmamalıdır.

## 1. Nədir və niyə

Azərbaycan qanunvericiliyinə əsaslanan ofis alətləri toplusu: HR, maliyyə və
satınalma hesablamaları bir yerdə. İnsanlar bu hesablamaları indi əl ilə,
Excel-də və ya etibarsız saytlarda edir.

İstifadəçinin istəyi:
- Ad: **Mobil Office**
- Əvvəl **veb app**, sonra **mobil tətbiq** (Android əvvəl, sonra iOS).
- Bir tətbiq, içində modullar: HR → Maliyyə → Satınalma.
- Hesablamalar qanunvericiliyə bağlı olmalıdır.

## 2. Modullar

**HR (birinci mərhələ, ilk alət: əmək haqqı kalkulyatoru)**
- Əmək haqqı: gross ↔ net, bütün tutulmalar ayrıca göstərilir
- Məzuniyyət haqqı, xəstəlik vərəqəsi, işdən çıxma kompensasiyası
- İş stajı kalkulyatoru
- İstehsalat təqvimi (iş günləri, bayramlar, iş saatı norması)
- Əmr və müqavilə şablonları

**Maliyyə (ikinci mərhələ)**
- ƏDV (daxil/xaric), sadələşdirilmiş vergi
- Gecikmə faizi (penya)
- Mərkəzi Bank məzənnəsi və valyuta çevirici
- Faktura/qaimə generatoru, məbləği sözlə yazmaq

**Satınalma (üçüncü mərhələ, ən çətini)**
- Məhsul adı və ya barkodla müxtəlif mağazalarda qiymət axtarışı
- Kommersiya təkliflərini (PDF) müqayisə cədvəli — OCR ilə
  (mnsrio/pdfile layihəsindəki OCR ilə əlaqə)
- Dövlət tenderlərini açar sözə görə izləmək, bildiriş

## 3. Əsas qərarlar və təkliflər

Claude-un təklifləridir, istifadəçi ilə təsdiqlənməlidir:

1. **Qanun məlumatları koddan ayrıdır.** Dərəcələr, limitlər, bayramlar
   versiyalanan JSON fayllarında saxlanılır. Hər qaydada: qiymət, qüvvəyə
   minmə tarixi, mənbə (qanun maddəsi və linki). Qanun dəyişəndə yalnız
   məlumat faylı yenilənir. Köhnə tarixlər üçün hesablama köhnə qaydalarla
   aparıla bilməlidir.
2. **Rəqəmlər rəsmi mənbələrdən götürülür** (Vergi Məcəlləsi, Əmək Məcəlləsi,
   e-qanun.az, taxes.gov.az, DSMF). Yaddaşdan və ya qeyri-rəsmi saytlardan
   rəqəm yazılmır. Hər nəticənin yanında hansı qaydaya əsaslandığı göstərilir.
3. **Hesablama məntiqi ayrıca saf TypeScript paketindədir** (`core`):
   UI-dan asılı deyil, testlərlə örtülür, sonra mobil tətbiqdə də eyni kod
   işlədilir.
4. **Veb app:** Vite + React + TypeScript, Tailwind + shadcn/ui, PWA
   (telefonda "ana ekrana əlavə et"). pdfile ilə eyni stack.
5. **Mobil (sonra):** React Native (Expo), `core` paketini təkrar istifadə
   edir.
6. **v1-də server yoxdur:** HR və maliyyə hesablamaları brauzerdə gedir,
   məlumat göndərilmir. Məzənnə üçün CBAR-ın açıq məlumatı birbaşa və ya
   GitHub Actions ilə gündəlik JSON-a çevrilərək götürülə bilər.
   Satınalma modulu server tələb edəcək — ona sonra baxılacaq.
7. **Hüquqi qeyd:** hər səhifədə "məlumat xarakterlidir, rəsmi məsləhət
   deyil" qeydi.
8. Əmək haqqı testləri real nümunələrlə (rəsmi kalkulyatorların və ya
   mühasibat nümunələrinin nəticələri) yoxlanılmalıdır.

## 4. Açıq suallar (istifadəçiyə)

- Hədəf istifadəçi kimdir: HR/mühasib işçiləri, yoxsa adi işçilər
  ("maaşım düzgün hesablanıb?")? Bu, interfeysin sadəlik səviyyəsini dəyişir.
- İnterfeys dilləri: yalnız az, yoxsa az/en/ru (pdfile kimi)?
- Dövlət və özəl sektor üçün fərqli qaydalar (məs. vergi güzəştləri) v1-də
  olsunmu?
- Hesablama tarixçəsi saxlanılsın, PDF/Excel ixrac olsun?
- Satınalmada qiymət mənbələri: hansı saytlar, icazə/API məsələsi.

## 5. Növbəti addım

Claude Code-da: bu sənədi oxu → açıq sualları istifadəçi ilə həll et →
tam dizayn sənədi (`docs/superpowers/specs/`) → təsdiq → icra planı →
əvvəl `core` paketi və əmək haqqı kalkulyatoru.
