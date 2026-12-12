# Mobil Office v1 — Dizayn sənədi

Tarix: 2026-12-12
Status: Təsdiq gözləyir (açıq suallar həll olunub)
Əsas: `2026-12-13-mobil-office-handoff.md` (açıq suallar burada həll olunub)

## 1. Məqsəd və niyə

İnsanlar HR və maliyyə hesablamalarını (əmək haqqı, məzuniyyət, ƏDV, penya və s.)
indi əl ilə, Excel-də və ya etibarsız saytlarda edir. Mobil Office bu
hesablamaları Azərbaycan qanunvericiliyinə əsaslanan, hər nəticənin mənbəyini
göstərən etibarlı bir alətdə toplayır. Əvvəl veb app (PWA), sonra mobil tətbiq.

**Uğur:** istifadəçi nəticəni gördükdə onun hansı qanun maddəsinə əsaslandığını
görür və rəsmi kalkulyator/mühasibat nümunələri ilə eyni rəqəmi alır.

## 2. Hədəf istifadəçi (qərar)

Hər ikisi — bir hesablama nüvəsi, iki görünüş:

- **Sadə rejim (default):** adi işçi üçün ("maaşım düzgün hesablanıb?").
  Minimal xanalar, nəticə böyük rəqəmlə, altda tutulmaların sadə dildə izahı.
- **Ətraflı rejim:** HR/mühasib üçün. Bütün parametrlər açıq, hər tutulma
  ayrıca sətirdə qanun maddəsi və linki ilə, Excel ixracı.

Rejim dəyişəndə daxil edilmiş məlumat qorunur. Seçilmiş rejim yadda saxlanılır.

## 3. Əhatə

### Məqsədlər (v1)

**HR modulu**
1. Əmək haqqı kalkulyatoru: gross ↔ net, bütün tutulmalar ayrıca
   (gəlir vergisi, DSMF, işsizlikdən sığorta, icbari tibbi sığorta — işçi və
   işəgötürən payları). **Sektor seçimi** məcburidir: dövlət / neft-qaz /
   qeyri-neft-qaz özəl (qaydalar sektora görə fərqlənir).
   - Ödəniş növləri v1: tam aylıq maaş, natamam ay (istehsalat təqvimi
     ilə işlənmiş günlərə görə), mükafat və iş vaxtından artıq iş
     (Əmək Məcəlləsi üzrə artırılmış ödəniş).
   - Vergi güzəştləri (Vergi Məcəlləsi üzrə şəxsi güzəştlər: veteranlar,
     əlilliyi olanlar və s.) v1-dədir; ətraflı rejimdə seçilir.
2. Məzuniyyət haqqı
3. Xəstəlik vərəqəsi (müavinət)
4. İşdən çıxma kompensasiyası
5. İş stajı kalkulyatoru
6. İstehsalat təqvimi (iş günləri, bayramlar, iş saatı norması)
7. Əmr və müqavilə şablonları (doldurulan forma → PDF). v1 siyahısı
   *(Claude-un qərarı)*: əmək müqaviləsi; işə qəbul, məzuniyyət və işdən
   çıxma əmrləri.

**Maliyyə modulu**
1. ƏDV (daxil/xaric)
2. Sadələşdirilmiş vergi
3. Gecikmə faizi (penya) — v1-də yalnız Vergi Məcəlləsi üzrə vergi penyası
   *(Claude-un qərarı)*
4. Mərkəzi Bank məzənnəsi və valyuta çevirici
5. Faktura/qaimə generatoru — yalnız çap üçün PDF *(Claude-un qərarı)*;
   rəsmi e-qaimə inteqrasiyası v1-də yoxdur (server və portal tələb edir)
6. Məbləği sözlə yazmaq (az və ru)

**Ümumi**
- Dillər: **az və ru**. Bütün mətnlər tərcümə fayllarında (en sonra əlavə
  oluna bilər, kod dəyişmədən).
- Hesablama tarixçəsi: yalnız brauzerdə (localStorage/IndexedDB), bir düymə
  ilə silinir, heç yerə göndərilmir.
- İxrac: PDF (hər iki rejim; tarix və istifadə olunan qaydalar/maddələr ilə),
  Excel/xlsx (ətraflı rejim).
- PWA: telefonda "ana ekrana əlavə et", oflayn işləyir (məzənnə istisna).
- Hər səhifədə: "məlumat xarakterlidir, rəsmi məsləhət deyil".

### Qeyri-məqsədlər (v1-də yoxdur)

- Satınalma modulu (qiymət axtarışı, kommersiya təklifləri OCR, tenderlər) —
  ayrıca dizayn mərhələsi kimi sonra.
- Toplu hesablama (bir neçə işçi birdən) — sonra.
- Server, hesab/giriş, cihazlar arası sinxronizasiya.
- Mobil tətbiq (Expo) — v1-dən sonra; amma struktur buna hazır olmalıdır.
- İngilis dili.

### Anti-məqsədlər (texniki işləsə də uğursuzluq sayılır)

- Mənbəsiz və ya yaddaşdan yazılmış rəqəm. Bir qaydanın rəsmi mənbəyi
  tapılmırsa, həmin alət buraxılmır.
- Köhnə tarix üçün hesablamanın yeni qaydalarla aparılması.
- İstifadəçi məlumatının brauzerdən kənara getməsi (məzənnə sorğusu istisna —
  o, istifadəçi məlumatı daşımır).
- Sadə rejimin mühasib terminləri ilə dolması.

## 4. Məhdudiyyətlər və qaydalar

1. **Qanun məlumatı koddan ayrıdır.** Dərəcələr, limitlər, bayramlar
   `packages/core/data/` altında JSON-dadır. Hər qayda:
   - `value` (dəyər və ya pilləli cədvəl)
   - `effectiveFrom` (və lazım olsa `effectiveTo`)
   - `source`: qanunun adı, maddə/bənd, rəsmi link, əlavə edilmə tarixi
   - lazım olduqda `appliesTo` (məs. sektor)
2. **Hesablama tarixlidir.** Hər `core` funksiyası hesablama tarixini
   parametr kimi alır və həmin tarixdə qüvvədə olan qaydanı seçir. Default:
   bu gün. Tarix seçimi ətraflı rejimdə görünür.
   *(Claude-un qərarı)* Tarixçə dərinliyi: hazırda qüvvədə olan qaydalar +
   son 12 ayda dəyişmiş qaydaların əvvəlki versiyası. Yüklənmiş ən köhnə
   qaydadan əvvəlki tarix üçün alət hesablamır və səbəbini izah edir.
3. **Rəqəmlər yalnız rəsmi mənbələrdən:** Vergi Məcəlləsi, Əmək Məcəlləsi,
   e-qanun.az, taxes.gov.az, DSMF, CBAR. Rus dilindəki terminlər də rəsmi rus
   mətnlərindən götürülür.
4. **Hər nəticə izlənə biləndir:** `core` nəticəsi hər sətir üçün hansı
   qaydanın (id + mənbə) istifadə olunduğunu qaytarır; UI bunu göstərir.
5. **Testlər real nümunələrlə:** hər kalkulyator üçün ən azı bir neçə nümunə
   rəsmi kalkulyatorların və ya mühasibat nümunələrinin nəticəsi ilə
   müqayisə edilir; nümunənin mənbəyi testdə qeyd olunur. İlkin mənbə:
   taxes.gov.az-dakı rəsmi kalkulyator(lar) və rəsmi izahlı nümunələr.
   *(Claude-un qərarı)* Qanun mətni ilə rəsmi kalkulyator fərqli nəticə
   versə, qanun mətni əsasdır; fərq testdə və bu sənəddə qeyd olunur.
6. **Pul hesablaması:** üzən nöqtə xətası olmamalıdır (qəpiklə tam ədəd və ya
   decimal kitabxana); yuvarlaqlaşdırma qaydası qanuna uyğun və bir yerdə.
7. **Mənbələrə çıxış:** "mobile-office" bulud mühitində e-qanun.az,
   taxes.gov.az, dsmf.gov.az və cbar.az icazəlidir (yoxlanıb). Mənbəsi
   tapılmayan qayda üçün yer tutucu rəqəm yazılmır.

## 5. Yanaşmalar (qərar: A)

**A. Monorepo, pnpm workspaces — SEÇİLDİ**
`packages/core` (saf TS: hesablamalar, qanun JSON-ları, testlər) +
`apps/web`; sonra `apps/mobile` (Expo) eyni `core`-u istifadə edir.
UI asılılıqlarının `core`-a sızmasını strukturun özü əngəlləyir; mobil gələndə
heç nə köçürülmür. Bədəli: birdəfəlik workspace konfiqurasiyası.

**B. Tək Vite app, `src/core` qovluğu.** Ən sürətli başlanğıc, amma mobil
gələndə çıxarış lazım olur və sərhəd yalnız intizamla qorunur. Rədd edildi.

**C. Ayrı repolar, `core` npm paketi.** Hər dəyişiklikdə versiya buraxmaq —
tək developer üçün artıq yük. Rədd edildi.

## 6. Qərarlaşdırılmış "necə"

- **Struktur:**
  ```
  packages/core/       saf TypeScript, UI/brauzer asılılığı yoxdur
    src/hr/ src/finance/ src/rules/ (qayda seçimi, tarix məntiqi)
    data/              mənbəli, tarixli JSON-lar
    test/
  apps/web/            Vite + React + TS, Tailwind + shadcn/ui, PWA
  ```
- **Veb stack:** Vite + React + TypeScript, Tailwind + shadcn/ui, PWA
  (pdfile ilə eyni stack).
- **Mobil (sonra):** React Native (Expo), `core`-u import edir.
- **Server yoxdur.** Hesablamalar brauzerdə.
- **Məzənnə:** CBAR-ın açıq məlumatı, GitHub Actions ilə gündəlik JSON-a
  çevrilib statik fayl kimi verilir (CORS və oflayn üçün); son uğurlu
  tarix UI-da göstərilir.
- **İcra sırası:** monorepo skeleti → `core` qayda mexanizmi → əmək haqqı
  kalkulyatoru (core + testlər) → əmək haqqı UI (sadə + ətraflı) → qalan HR
  alətləri → Maliyyə alətləri. Tarixçə, ixrac, i18n əmək haqqı ilə birlikdə
  qurulur ki, sonrakı alətlər hazır infrastrukturdan istifadə etsin.
- **Buraxılış** *(Claude-un qərarı)*: hər alət hazır və testləri keçəndə
  ayrıca yayımlanır. Rəsmi mənbəyi tapılmayan alət buraxılışı saxlamır —
  sadəcə siyahıdan çıxarılır və bu sənəddə qeyd olunur.

## 7. Builder-ə buraxılanlar

- JSON sxeminin dəqiq forması və onun yoxlanması (məs. zod sxemi + CI-də
  data validasiyası).
- Test framework (Vitest təbii seçimdir), i18n kitabxanası, PDF/xlsx
  generasiya kitabxanaları.
- Hosting (məs. GitHub Pages).
- Şablonların (əmr/müqavilə) mətnləri — rəsmi nümunələrdən, mənbəli.
- Vizual dizayn detalları (shadcn/ui çərçivəsində).
