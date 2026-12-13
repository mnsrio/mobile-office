# Mobil Office — Mərhələ 1: skelet + əmək haqqı kalkulyatoru

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** İşləyən PWA veb app: az/ru dillərində, sadə və ətraflı rejimli, mənbəli və tarixli qaydalarla hesablayan əmək haqqı kalkulyatoru (gross ↔ net), tarixçə, PDF/xlsx ixracı ilə.

**Architecture:** pnpm monorepo. `packages/core` saf TypeScript-dir (brauzer/React asılılığı yoxdur): pul (qəpik, tam ədəd), tarixli qayda seçimi, pilləli dərəcə hesabı, əmək haqqı hesabı; qanun məlumatı `packages/core/data/*.json`-dadır. `apps/web` Vite + React-dir və yalnız `core`-un ixrac etdiyi funksiyaları çağırır.

**Tech Stack:** Node 22, pnpm 10, TypeScript (strict), Vitest, zod (data sxemi), Vite + React, Tailwind + shadcn/ui, i18next + react-i18next, vite-plugin-pwa, pdfmake (PDF, kiril/latın şrift dəstəyi), SheetJS `xlsx` (CDN tarball deyil, npm), GitHub Actions + GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-12-mobil-office-v1-design.md`

## Global Constraints

- Qanun rəqəmləri koda yazılmır — yalnız `packages/core/data/` JSON-larında; hər qaydada `effectiveFrom` və `source` (qanun adı, maddə/bənd, rəsmi URL, əlavə edilmə tarixi).
- Rəqəmlər yalnız rəsmi mənbələrdən: e-qanun.az, taxes.gov.az, dsmf.gov.az, cbar.az. Yer tutucu rəqəm yazılmır; mənbə tapılmırsa iş dayanır və istifadəçiyə deyilir.
- Pul hər yerdə tam ədəd qəpikdir (`number`, `Number.isInteger`); üzən nöqtəli manat yalnız UI daxiletmə/çıxış sərhədində.
- `core` heç bir brauzer API-si, React və ya DOM import etmir.
- Qanun mətni ilə rəsmi kalkulyator fərqli nəticə versə, qanun mətni əsasdır; fərq testdə şərhlə qeyd olunur.
- Yüklənmiş ən köhnə qaydadan əvvəlki tarix üçün hesablama aparılmır, xəta qaytarılır.
- Dillər: az və ru; bütün UI mətni tərcümə fayllarındadır.
- İstifadəçi məlumatı brauzerdən kənara getmir.
- Hər səhifədə: "məlumat xarakterlidir, rəsmi məsləhət deyil" (az) / ru qarşılığı.
- Sektorlar: `state` (dövlət), `oil` (neft-qaz), `private` (qeyri-neft-qaz özəl).

## Review Focus

1. **Boş, sıfır, mənfi, qeyri-rəqəm daxiletmə** — hesablama çağırılmır, xananın yanında aydın xəta; `core` mənfi/ondalıq qəpiyi `RangeError` ilə rədd edir (Task 2 və 7-də testlər).
2. **Pillə sərhədlərində və tavanlardan yüksək maaşlar** (məs. sığorta/vergi pilləsinin düz sərhədi, çox böyük məbləğ) — hər pillə yalnız öz hissəsinə tətbiq olunur (Task 2 testi).
3. **Ən köhnə qaydadan əvvəlki tarix** — `RuleNotInForceError`, UI-da izah (Task 2 və 7).
4. **Net → gross dəqiq tapılmayan hədəf** (yuvarlaqlaşdırma üzündən heç bir gross düz həmin net-i vermir) — net-i hədəfdən kiçik olmayan ən kiçik gross qaytarılır, fərq göstərilir (Task 5 testi).
5. **Vergüllü/boşluqlu yazılış** ("1 500,50", "1500.5") hər iki dildə düzgün oxunur; rejim dəyişəndə daxiletmə itmir (Task 7 testi).

---

### Task 1: Monorepo skeleti və CI

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.github/workflows/ci.yml`
- Create: `packages/core/package.json`, `packages/core/tsconfig.json`, `packages/core/src/index.ts`, `packages/core/test/smoke.test.ts`
- Create: `apps/web/` (Vite React TS şablonu + Tailwind + shadcn/ui init)

**Interfaces:**
- Produces: workspace paketi `@mobil-office/core` (`apps/web` onu `workspace:*` ilə import edir); kök skriptlər `pnpm test`, `pnpm typecheck`, `pnpm build`.

- [ ] **Step 1:** Kök `package.json` (`"private": true`, `packageManager: "pnpm@10.28.0"`, skriptlər `test`/`typecheck`/`build` → `pnpm -r ...`), `pnpm-workspace.yaml` (`packages/*`, `apps/*`), strict `tsconfig.base.json`.
- [ ] **Step 2:** `packages/core`: Vitest, `src/index.ts` boş ixrac, `test/smoke.test.ts` — `expect(true).toBe(true)`. `tsconfig.json`-da `lib: ["ES2022"]` (DOM yox — bu, "core brauzer API-si istifadə etmir" qaydasını kompilyatorla məcburi edir).
- [ ] **Step 3:** `apps/web`: `pnpm create vite apps/web --template react-ts`, Tailwind, `shadcn init`; `@mobil-office/core` asılılığı; `App.tsx` core-dan bir ixracı import edib render edir.
- [ ] **Step 4:** `.github/workflows/ci.yml`: push/PR-da `pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build`.
- [ ] **Step 5:** Yoxla: `pnpm install && pnpm typecheck && pnpm test && pnpm build` — hamısı 0 kodla bitir.
- [ ] **Step 6:** Commit: `chore: monorepo skeleton with core and web`.

### Task 2: Pul, tarixli qayda seçimi, pilləli hesab

**Files:**
- Create: `packages/core/src/money.ts`, `packages/core/src/rules/types.ts`, `packages/core/src/rules/select.ts`, `packages/core/src/rules/brackets.ts`
- Test: `packages/core/test/money.test.ts`, `packages/core/test/rules.test.ts`

**Interfaces:**
- Produces:
  - `type Qepik = number` (tam ədəd)
  - `toQepik(manat: string): Qepik` — "1 500,50" / "1500.5" / "1500" qəbul edir; boş, mənfi, 2-dən çox onluq, qeyri-rəqəm → `RangeError`
  - `formatManat(q: Qepik, locale: 'az' | 'ru'): string`
  - `roundHalfUp(numerator: number, denominator: number): Qepik` — tam bölmə, yarımda yuxarı
  - `interface Source { law: string; article: string; url: string; addedOn: string /* YYYY-MM-DD */ }`
  - `interface RuleVersion<T> { effectiveFrom: string; effectiveTo?: string; value: T; source: Source }`
  - `interface Rule<T> { id: string; versions: RuleVersion<T>[] }`
  - `class RuleNotInForceError extends Error { ruleId: string; date: string }`
  - `selectVersion<T>(rule: Rule<T>, date: string): RuleVersion<T>` — `effectiveFrom <= date` olan ən son versiya, `effectiveTo` varsa `date <= effectiveTo`; yoxdursa `RuleNotInForceError`
  - `interface Bracket { upTo: Qepik | null; ratePermille: number }` — `ratePermille`: dərəcə ‰-lə tam ədəd ki, üzən nöqtə olmasın (3% = 30, 0.5% = 5)
  - `applyBrackets(base: Qepik, brackets: Bracket[]): { amount: Qepik; parts: { from: Qepik; to: Qepik; ratePermille: number; amount: Qepik }[] }` — marjinal (hər pillə öz hissəsinə); hər hissə `roundHalfUp(portion * ratePermille, 1000)`

  Qeyd: ‰ dəqiqliyi yetməzsə (məs. 0.25%), Task 3-də mənbə bunu göstərəndə `ratePermille` → `rateBasisPoints`-ə (‱) keçilir; bu qərar Task 3-ün sonunda verilir, sonrakı tasklar adı Task 3-ün çıxışından götürür.

- [ ] **Step 1: Failing testlər yaz**

```ts
// money.test.ts
expect(toQepik('1 500,50')).toBe(150050)
expect(toQepik('1500.5')).toBe(150050)
expect(toQepik('0')).toBe(0)
for (const bad of ['', '-1', '1,234', 'abc', '1.555']) expect(() => toQepik(bad)).toThrow(RangeError)
// '1,234' vergül onluq ayırıcıdır → 3 onluq rəqəm → rədd
expect(roundHalfUp(5, 10)).toBe(1)   // 0.5 → 1
expect(roundHalfUp(4, 10)).toBe(0)

// rules.test.ts (uydurma qaydalar — mexanizm testi, qanun rəqəmi deyil)
const r: Rule<number> = { id: 'x', versions: [
  { effectiveFrom: '2025-01-01', value: 1, source: S },
  { effectiveFrom: '2026-01-01', value: 2, source: S } ] }
expect(selectVersion(r, '2025-06-30').value).toBe(1)
expect(selectVersion(r, '2026-01-01').value).toBe(2)
expect(() => selectVersion(r, '2024-12-31')).toThrow(RuleNotInForceError)
const b = [{ upTo: 20000, ratePermille: 30 }, { upTo: null, ratePermille: 100 }]
expect(applyBrackets(20000, b).amount).toBe(600)          // düz sərhəd
expect(applyBrackets(30000, b).amount).toBe(600 + 1000)
expect(applyBrackets(0, b).amount).toBe(0)
expect(applyBrackets(10_000_000_00, b).parts).toHaveLength(2)
```

- [ ] **Step 2:** `pnpm --filter @mobil-office/core test` → FAIL (funksiyalar yoxdur).
- [ ] **Step 3:** Yuxarıdakı imzaları göstərilən fayllarda yaz; `index.ts`-dən ixrac et.
- [ ] **Step 4:** Testlər → PASS.
- [ ] **Step 5:** Commit: `feat(core): money, dated rule selection, brackets`.

### Task 3: Əmək haqqı qaydalarını və istehsalat təqvimini rəsmi mənbədən doldur

Bu task kod deyil, mənbə işidir; nəticəsi data faylları və onların validasiya testidir.

**Files:**
- Create: `packages/core/src/rules/schema.ts` (zod)
- Create: `packages/core/data/payroll/income-tax.json`, `dsmf.json`, `unemployment.json`, `health.json`, `exemptions.json`, `overtime.json`
- Create: `packages/core/data/calendar/<il>.json`
- Create: `packages/core/test/golden/payroll.json`
- Test: `packages/core/test/data.test.ts`

**Interfaces:**
- Consumes: `Rule`, `RuleVersion`, `Source`, `Bracket` (Task 2)
- Produces (sonrakı tasklar bu formaları istifadə edir):
  - Tutulma faylları (`income-tax`, `dsmf`, `unemployment`, `health`): `Rule<DeductionValue>`, burada
    `type DeductionValue = Record<Sector, { employee: Bracket[]; employer: Bracket[] }>`, `type Sector = 'state' | 'oil' | 'private'`. Bir tutulmanın tərəfi yoxdursa (məs. gəlir vergisini işəgötürən ödəmir) — `[]`.
  - `exemptions.json`: `Rule<{ code: string; monthlyReduction: Qepik; label: { az: string; ru: string } }[]>` — vergi tutulan gəlirdən aylıq çıxılan məbləğ.
  - `overtime.json`: `Rule<{ minMultiplierPermille: number }>` — iş vaxtından artıq iş üçün minimum əmsal.
  - `calendar/<il>.json`: `{ year: number; months: { month: number; workDays: number; normHours: number }[]; holidays: { date: string; name: { az: string; ru: string } }[]; source: Source }`
  - `golden/payroll.json`: `{ input: PayrollInput; expected: { net: Qepik; lines: Record<string, Qepik> }; source: Source; note?: string }[]`
  - `loadPayrollRules(): PayrollRules` (`src/rules/payroll-data.ts`) — JSON-ları import edib zod ilə yoxlayır.

- [ ] **Step 1: Validasiya testini yaz** (`data.test.ts`): hər data faylı zod sxemindən keçir; hər `source.url` hostu `e-qanun.az | taxes.gov.az | dsmf.gov.az | cbar.az` (www. ilə və ya onsuz); hər `effectiveFrom` ISO tarixdir; bir qaydanın versiyaları üst-üstə düşmür; hər dərəcə tam ədəddir; `golden/payroll.json` ən azı 6 nümunə saxlayır və hər üç sektoru əhatə edir.
- [ ] **Step 2:** Test FAIL (fayllar yoxdur).
- [ ] **Step 3: Mənbələri topla.** Vergi Məcəlləsi (gəlir vergisi dərəcələri və güzəştlər, md. 101–102), "Sosial sığorta haqqında" Qanun (DSMF), "İşsizlikdən sığorta haqqında" Qanun, "Tibbi sığorta haqqında" Qanun, Əmək Məcəlləsi (iş vaxtından artıq iş), istehsalat təqvimi (Nazirlər Kabinetinin qərarı / rəsmi elan). Mətnləri e-qanun.az və taxes.gov.az-dan oxu. Hər qayda üçün: hazırda qüvvədə olan versiya + son 12 ayda dəyişibsə, əvvəlki versiya. Yuvarlaqlaşdırma qaydasını da mənbədən yoxla; half-up deyilsə dayan və istifadəçiyə de.
- [ ] **Step 4: Qızıl nümunələri topla.** taxes.gov.az-dakı rəsmi əmək haqqı kalkulyatorunun nəticələri və ya rəsmi izahlı nümunələr: hər sektor üçün ən azı 2, o cümlədən pillə sərhədindən yuxarı bir maaş, bir güzəştli hal. Rəsmi kalkulyator qanun mətnindən fərqlənirsə — qanuna görə `expected`, fərq `note`-da.
- [ ] **Step 5: İstifadəçiyə yoxlat.** Cədvəl şəklində (qayda, dəyər, maddə, link) istifadəçiyə göstər və təsdiq al. Təsdiqsiz Task 4-ə keçmə.
- [ ] **Step 6:** `data.test.ts` → PASS.
- [ ] **Step 7:** Commit: `data: payroll rules and calendar from official sources`.

### Task 4: Əmək haqqı hesabı (gross → net)

**Files:**
- Create: `packages/core/src/hr/payroll.ts`
- Test: `packages/core/test/payroll.test.ts`

**Interfaces:**
- Consumes: `selectVersion`, `applyBrackets`, `roundHalfUp`, `loadPayrollRules`, `Sector`
- Produces:
  ```ts
  interface PayrollInput {
    date: string               // hesablama tarixi, YYYY-MM-DD
    sector: Sector
    baseSalary: Qepik          // tam ay üçün aylıq vəzifə maaşı
    workedDays?: number        // verilməzsə tam ay
    normDays?: number          // verilməzsə həmin ayın calendar.workDays
    bonus?: Qepik
    overtimeHours?: number
    overtimeMultiplierPermille?: number   // verilməzsə overtime.minMultiplierPermille
    exemptionCode?: string
  }
  interface PayrollLine { id: 'income_tax' | 'dsmf' | 'unemployment' | 'health'; party: 'employee' | 'employer'; amount: Qepik; ruleId: string; source: Source; parts: ReturnType<typeof applyBrackets>['parts'] }
  interface PayrollResult { gross: Qepik; grossParts: { salary: Qepik; overtime: Qepik; bonus: Qepik }; taxableIncome: Qepik; lines: PayrollLine[]; net: Qepik; employerCost: Qepik }
  calculatePayroll(input: PayrollInput, rules?: PayrollRules): PayrollResult
  ```
  Hesab: `salary = roundHalfUp(baseSalary * workedDays, normDays)`; saatlıq = `baseSalary / (calendar.normHours ayın)`; `overtime = roundHalfUp(baseSalary * overtimeHours * multiplierPermille, normHours * 1000)`; `gross = salary + overtime + bonus`; işçi sığorta tutulmaları gross-a pillələrlə; gəlir vergisi bazası Task 3-də mənbədən təsdiqlənən qaydaya görə (sığorta haqları çıxılır, yoxsa yox — mənbə nə deyirsə; bu, `payroll.ts`-də bir şərhlə maddəyə istinad edir); güzəşt vergi bazasından çıxılır (0-dan aşağı düşmür); `net = gross − işçi tutulmaları`; `employerCost = gross + işəgötürən tutulmaları`.

- [ ] **Step 1: Failing testlər.** (a) `golden/payroll.json`-dakı hər nümunə üçün `calculatePayroll(input).net` və hər `lines` məbləği `expected`-ə bərabərdir (parametrləşdirilmiş `it.each`). (b) Uydurma qaydalarla mexanizm testləri: `workedDays: 11, normDays: 22` → `grossParts.salary === baseSalary/2`; `exemptionCode` vergi bazası güzəştdən kiçikdirsə gəlir vergisi 0, mənfi deyil; tanınmayan `exemptionCode` → `RangeError`; `workedDays > normDays` → `RangeError`; `overtimeMultiplierPermille` minimumdan kiçik → `RangeError`; `date` qaydadan əvvəl → `RuleNotInForceError`; hər `line.source.url` boş deyil.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** `calculatePayroll`-u yaz.
- [ ] **Step 4:** PASS.
- [ ] **Step 5:** Commit: `feat(core): payroll gross to net`.

### Task 5: Net → gross

**Files:**
- Modify: `packages/core/src/hr/payroll.ts`
- Test: `packages/core/test/payroll-inverse.test.ts`

**Interfaces:**
- Produces: `grossFromNet(targetNet: Qepik, input: Omit<PayrollInput, 'baseSalary'>, rules?): { baseSalary: Qepik; result: PayrollResult; diff: Qepik }` — net-i `>= targetNet` olan ən kiçik `baseSalary` (net gross-a görə monoton artandır, qəpiklər üzrə ikili axtarış); `diff = result.net − targetNet`.

- [ ] **Step 1: Failing testlər.** Hər golden nümunə üçün `grossFromNet(expected.net, ...).baseSalary === input.baseSalary` (və ya `diff === 0` olan daha kiçik bir dəyər); ixtiyari 200 təsadüfi gross üçün `grossFromNet(calculatePayroll(g).net).result.net === calculatePayroll(g).net`; `diff >= 0` həmişə; `targetNet = 0` → `baseSalary = 0`.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz. **Step 4:** PASS.
- [ ] **Step 5:** Commit: `feat(core): net to gross`.

### Task 6: Veb qabığı — i18n, rejim, hüquqi qeyd

**Files:**
- Create: `apps/web/src/i18n/index.ts`, `apps/web/src/i18n/az.json`, `apps/web/src/i18n/ru.json`, `apps/web/src/components/Layout.tsx`, `apps/web/src/state/prefs.ts`
- Test: `apps/web/src/i18n/i18n.test.ts`, `apps/web/src/state/prefs.test.ts`

**Interfaces:**
- Produces: `useT()` (react-i18next `useTranslation`), `usePrefs(): { lang: 'az'|'ru'; mode: 'simple'|'detailed'; setLang; setMode }` (localStorage-də `mo.prefs`), `<Layout>` — başlıq, dil seçimi, rejim keçidi, hər səhifənin altında hüquqi qeyd.

- [ ] **Step 1: Failing testlər** (Vitest + jsdom + Testing Library): `az.json` və `ru.json` açar dəstləri eynidir; `<Layout>` render olanda `disclaimer` mətni görünür; `setMode('detailed')` → yenidən yükləmədən sonra `mode === 'detailed'`.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz; default dil `az`. Rusca hüquqi terminlər qanunun rəsmi rus mətnindən götürülür. **Step 4:** PASS.
- [ ] **Step 5:** Commit: `feat(web): i18n az/ru, mode toggle, disclaimer`.

### Task 7: Əmək haqqı səhifəsi (sadə + ətraflı)

**Files:**
- Create: `apps/web/src/pages/Payroll.tsx`, `apps/web/src/pages/payroll/SimpleForm.tsx`, `DetailedForm.tsx`, `ResultView.tsx`, `apps/web/src/pages/payroll/state.ts`
- Test: `apps/web/src/pages/payroll/Payroll.test.tsx`

**Interfaces:**
- Consumes: `calculatePayroll`, `grossFromNet`, `toQepik`, `formatManat`, `RuleNotInForceError`, `usePrefs`, `useT`
- Produces: `usePayrollForm()` — hər iki formun paylaşdığı tək state (rejim dəyişəndə itmir); `ResultView` props: `{ result: PayrollResult; mode }`.

Sadə rejim: istiqamət (gross→net / net→gross), məbləğ, sektor ("Harada işləyirsiniz?"). Nəticə: böyük rəqəm + tutulmaların sadə dildə siyahısı. Ətraflı rejim: əlavə olaraq tarix, işlənmiş/norma günləri, mükafat, iş vaxtından artıq saatlar və əmsal, güzəşt; nəticədə hər sətir pillə hissələri, işəgötürən payları, `employerCost` və mənbə linki ilə.

- [ ] **Step 1: Failing testlər:** "1 500,50" daxil et → nəticə görünür; boş/mənfi/"abc" → xananın yanında `t('errors.amount')`, nəticə yoxdur; sadədə məbləğ yaz → ətraflıya keç → məbləğ və sektor yerindədir; ətraflıda tarix qaydadan əvvəl → `t('errors.ruleNotInForce')`; ətraflı nəticədə hər sətirdə `href` rəsmi mənbə URL-i olan link var; net→gross `diff > 0` olanda fərq mətni görünür.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz (shadcn `Input`, `Select`, `Tabs`, `Card`). **Step 4:** PASS.
- [ ] **Step 5:** `pnpm --filter web dev` ilə brauzerdə hər iki dildə əl ilə yoxla, ekran görüntüsü.
- [ ] **Step 6:** Commit: `feat(web): payroll page simple and detailed`.

### Task 8: Tarixçə və ixrac

**Files:**
- Create: `apps/web/src/history/store.ts`, `apps/web/src/history/HistoryList.tsx`, `apps/web/src/export/pdf.ts`, `apps/web/src/export/xlsx.ts`
- Test: `apps/web/src/history/store.test.ts`, `apps/web/src/export/export.test.ts`

**Interfaces:**
- Consumes: `PayrollInput`, `PayrollResult`
- Produces: `addEntry(e: { tool: 'payroll'; input: PayrollInput; result: PayrollResult; at: string })`, `listEntries()`, `clearAll()` — localStorage `mo.history`, ən çox 50 qeyd (köhnəsi silinir), korlanmış JSON → boş siyahı (xəta yox); `exportPayrollPdf(entry, lang): Blob`, `exportPayrollXlsx(entry, lang): Blob`.

- [ ] **Step 1: Failing testlər:** 51 qeyd → `listEntries().length === 50`, ən köhnəsi yoxdur; `clearAll()` → boş; `localStorage['mo.history'] = '{bad'` → `listEntries()` `[]`; PDF Blob-u boş deyil və `application/pdf`; xlsx faylını SheetJS ilə geri oxuyanda net xanası `result.net / 100`-ə bərabərdir və mənbə URL-i olan sütun var.
- [ ] **Step 2:** FAIL. **Step 3:** Yaz; PDF-ə tarix, daxiletmə, hər sətir + maddə + link, hüquqi qeyd. PDF hər iki rejimdə, xlsx düyməsi yalnız ətraflıda. Tarixçəni silmə düyməsi təsdiq dialoqu ilə. **Step 4:** PASS.
- [ ] **Step 5:** Commit: `feat(web): history and pdf/xlsx export`.

### Task 9: PWA və GitHub Pages

**Files:**
- Modify: `apps/web/vite.config.ts`
- Create: `.github/workflows/deploy.yml`, `apps/web/public/` ikonlar

**Interfaces:**
- Produces: yayımlanmış URL `https://mnsrio.github.io/mobile-office/`.

- [ ] **Step 1:** `vite-plugin-pwa` (`registerType: 'autoUpdate'`, manifest adı "Mobil Office", `base: '/mobile-office/'`).
- [ ] **Step 2:** `deploy.yml`: `main`-ə push → test + build → `actions/deploy-pages`.
- [ ] **Step 3: Yoxla:** `pnpm --filter web build && pnpm --filter web preview`; Playwright ilə: səhifə açılır, service worker qeydiyyatdan keçir, şəbəkə kəsiləndə (`context.setOffline(true)`) yenidən yükləmə kalkulyatoru açır və hesablayır.
- [ ] **Step 4:** Commit: `feat(web): PWA and Pages deploy`. (Pages-in repo ayarlarında aktivləşdirilməsi istifadəçinin işidir — ona de.)
