# 🏗️ Projekto Architektūra ir Techninė Dokumentacija (`bosas.eu`)

Šis dokumentas aprašo realią `bosas.eu` repozitorijos struktūrą, bendrąją `/shared/` infrastruktūrą, visus `localStorage` duomenų raktus bei ES modulių cache-busting (`?v=`) taisykles.

---

## 1. Katalogų ir failų struktūra

```text
bosas.eu/
├── index.html                  # Pagrindinis portalo pradžios puslapis (5 žaidimų kortelės, dienos laiko / skolos rodmenys)
├── style.css                   # Portalo „Glassmorphism“ dizainas ir adaptyvus 5 kortelių tinklelis
├── CNAME                       # Domeno susiejimas GitHub Pages tarnyboje (bosas.eu)
├── .gitignore                  # Ignoruoja lokalius AGENTS.md, .env, secrets.*, node_modules/
├── README.md                   # Projekto apžvalga ir greitas startas
├── RESTORE.md                  # Atkūrimo (Disaster Recovery) ir DNS/GitHub Pages instrukcija
├── docs/
│   ├── ARCHITECTURE.md         # Šis architektūros ir API žinynas
│   └── MANUAL.md               # Išsamus žaidimų, bosų, paslapčių ir klausimynų žinynas tėčiui
├── admin/                      # SLAPTAS TĖČIO VALDYMO PULTELIS (nėra nuorodų iš portalo)
│   ├── index.html              # Pirmo karto slaptažodžio sukūrimas, 7 skilčių pultelis (noindex)
│   ├── style.css               # Tamsus „Glassmorphism“ dizainas
│   └── admin.js                # SHA-256 auth, gyva statistika, 1–4 kl. tikrintuvas, JSON kopijos ir 1:1 Pinbolo brėžinių eksportuotojas
├── shared/                     # BENDROJI PORTALO INFRASTRUKTŪRA (visiems 5+ žaidimams)
│   ├── playtime-timer.js       # 20 min. bendras dienos taimeris, Grace Period, pauzės ir tėvų pratęsimas
│   ├── profile-config.js       # Profilių klasių (1–4 kl.) konfigūracija (`bosas_profile_grades_v1`)
│   ├── edu-stats.js            # Lokali statistika ir paskutinių 80 klaidų žurnalas (`bosas_edu_stats_v1`)
│   ├── edu-bank.js             # 1–4 kl. užduočių varikliukas (120 kl. atmintis, 0 dubliavimosi, 16 SVG vizualizatorių)
│   ├── edu-g1.js               # 1 klasės (Linas) 25 procedūrinių ir banko kategorijų moduliai
│   ├── edu-g3.js               # 3 klasės (Lukas) 25 procedūrinių ir banko kategorijų moduliai
│   ├── edu-gate.js             # Neapeinami uždavinių vartai (5 formatai, skirtingos kategorijos), +2/+1 baudos
│   └── edu-gate.css            # Edukacinių vartų modalinio lango stiliai (su dalykų temomis)
└── games/
    ├── math-rpg/               # 1. Skaičių Karalystė (2D platforminis RPG)
    │   ├── index.html
    │   ├── style.css
    │   ├── manifest.json
    │   ├── sw.js
    │   └── js/
    │       ├── main.js
    │       ├── levelGenerator.js
    │       ├── mathEngine.js
    │       ├── player.js
    │       ├── shop.js
    │       ├── saveSystem.js
    │       ├── particles.js
    │       └── audio.js
    ├── lenktynes/              # 2. Bulių Kautynių Lenktynės
    │   ├── index.html
    │   ├── style.css
    │   ├── game.js
    │   ├── garage.js
    │   └── math.js
    ├── logika/                 # 3. Proto Laboratorija (12 logikos zonų × 20 lygių = 240 lygių)
    │   ├── index.html
    │   ├── style.css
    │   ├── game.js
    │   ├── pinpull.js, sokoban.js, lasers.js, circuits.js
    │   ├── balance.js, matrix.js, algo.js, gears.js
    │   ├── gravity.js, mathcross.js, bridges.js, flasks.js
    │   ├── inventions.js       # 24 išradimų lentyna (12 sidabrinių + 12 auksinių)
    │   ├── hints.js, robot.js, confetti.js, sound.js
    ├── gynyba/                 # 4. Bubių Tvirtovė (Bokštelių gynyba)
    │   ├── index.html
    │   ├── style.css
    │   └── js/
    │       ├── main.js
    │       ├── engine.js
    │       ├── balance.js
    │       ├── towers.js       # 6 bokšteliai ir 12 Tier-4 evoliucijų
    │       ├── enemies.js      # 12 priešų tipų ir 8+1 bosai
    │       ├── maps.js         # 8 zonos ir 30 kampanijos lygių
    │       ├── renderer.js
    │       ├── sprites.js
    │       ├── edu_tasks.js
    │       └── audio.js
    └── pinbolas/               # 5. Antigravitacijos Pinbolas (Stern / Demon's Tilt stiliaus 2D pinbolas)
        ├── index.html
        ├── style.css
        ├── assets/             # Vektoriniai SVG ir optimizuoti rastriniai playfield_<id>.webp (< 600 KB) bei 800×1050 secret_<roomId>.webp (< 400 KB) fonai
        │   ├── playfield_station.webp
        │   ├── playfield_workshop.webp
        │   ├── playfield_volcano.webp
        │   ├── secret_asteroid_shooter.webp
        │   ├── secret_coral_cave.webp
        │   ├── secret_gear_vault.webp
        │   ├── secret_lava_minecarts.webp
        │   ├── secret_train_tunnel.webp
        │   ├── secret_zero_g_reactor.webp
        │   ├── table_station.svg
        │   ├── table_workshop.svg
        │   └── table_volcano.svg
        └── js/
            ├── main.js         # Žaidimo ciklas, valdymas, 2× DPR 2D drobė, TOP 5, kolekcija (0/2–2/2), apvalkalai, pabaigos suvestinė
            ├── physics.js      # 12× sub-step + swept CCD fizikos variklis su sandariais kabinos/kišenių kontūrais, boostPads, 3 smūgių slingshot kilpos apsauga ir movingToys
            ├── camera.js       # Sklandžiai 3 aukštus sekanti top-down 2D kamera su mini-žemėlapiu
            ├── art.js          # Didelio kontrasto stalo lentos menas, playfield_<id>.webp/.png ir secret_<roomId>.webp/.png (`zero_g_reactor`, `asteroid_shooter`, `gear_vault`, `train_tunnel`, `coral_cave`, `lava_minecarts`) kroviklis
            ├── renderer.js     # Pagrindinis aukšto kontrasto 2D Canvas rendereris (Stern stiliaus mentelės, boostPads srovė, skaidrios akrilo rampos, chromuotas kamuoliukas)
            ├── missions.js     # 4 misijų grandinė + Wizard Mode + Bosai
            ├── secret-rooms.js # 6 unikalūs slapti kambariai (po 2 kiekviename stale: 1-asis per 3-iąją misiją ir žalią portalą, 2-asis 3× pataikius į movingToys)
            ├── powers.js       # 5 kamuoliuko galios + 4 kamuoliuko apvalkalai
            ├── power-quiz.js   # 5–10 klausimų „Galių Viktorina“ su įrašomais atsakymais
            ├── audio.js        # Web Audio API mechaniniai garsai + garvežio švilpukas, NSO ir patranka
            ├── dmd.js          # LED taškinė švieslentė (Dot-Matrix Display)
            └── tables/         # Modulinis stalų katalogas
                ├── registry.js # Stalų registras
                ├── station.js  # 1 stalas: Kosminė Stotis (su centriniu Turbo Plazmos boostPad)
                ├── workshop.js # 2 stalas: Bubių Išradėjo Dirbtuvės
                └── volcano.js  # 3 stalas: Ugnikalnio Lobių Sala
```

> **Pastaba apie lokalius failus:** Failas `AGENTS.md` (išsaugotas tik lokaliame kompiuteryje) sąmoningai yra `.gitignore` sąraše ir į Git repozitoriją nekeliamas.

---

## 2. Bendroji `/shared/` infrastruktūra

### 2.1. `shared/playtime-timer.js` — Dienos laiko limitas ir tėvų kontrolė

Valdo bendrą **20 minučių (`DEFAULT_DAILY_TIME_LIMIT_SECONDS = 1200`)** dienos limitą kiekvienam vaikui atskirai (`linas` ir `lukas`) visuose žaidimuose vienu metu.

**Pagrindiniai eksportai:**
- `GLOBAL_TIME_KEYS` (`{ linas: 'bosas_global_time_linas', lukas: 'bosas_global_time_lukas' }`), `DAILY_PLAYTIME_KEY_PREFIX` (`'bosas_playtime_'`), `DEFAULT_DAILY_TIME_LIMIT_SECONDS` (`1200`), `PARENT_PASSWORD` (tėvų pratęsimo slaptažodžio konstanta faile).
- **Pauzės valdymas sprendžiant užduotis:**
  - `setTaskPaused(isPaused, reason)` / `pauseForTask(reason)` / `resumeFromTask(reason)` / `isTaskPaused()` / `clearTaskPauses()` — naudoja priežasčių registrą (`Set`), todėl kelios persidengiančios užduotys nepanaikina viena kitos pauzės.
- **Laiko skaitymas / įrašymas:**
  - `loadGlobalPlaytime(idOrGrade)` / `saveGlobalPlaytime(idOrGrade, timeData)`
  - `getRemainingPlaytimeSeconds(idOrGrade)` / `setRemainingPlaytimeSeconds(idOrGrade, remainingSeconds)`
- **Valdiklio inicializavimas `initPlaytimeTimer(options)`:**
  - Grąžina kontrolerį su metodais:
    - `setActiveChild(idOrGrade)` / `clearActiveChild()` / `getActiveChild()`
    - `isLocked()`
    - `setTaskPaused(isPaused, reason)` / `pauseForTask(reason)` / `resumeFromTask(reason)` / `isTaskPaused()` / `clearTaskPauses()`
    - `setActiveGameplay(isActive)` / `isInActiveGameplay()` / `isGracePeriodActive()` — įjungus `setActiveGameplay(true)` viduryje kovos ar kamuoliuko ir pasibaigus 20 min., pasirodo ramaus užbaigimo juosta (*Grace Period*), o žaidimas užrakinamas tik iškvietus `setActiveGameplay(false)`.
    - `checkNow()`, `refreshUI()`, `openModal()`, `destroy()`.

### 2.2. `shared/edu-bank.js` — 1–4 klasių užduočių generatorius, antikartojimosi varikliukas ir SVG vizualizatorius

**Pagrindiniai eksportai:**
- `PROFILES` (`linas`, `lukas`), `SUBJECTS` (`math`, `economics`, `lithuanian`, `science`, `logic`), `INPUT_TYPES` (`choice`, `number`, `compare`, `truefalse`, `letter`), `INPUT_TYPE_LABELS` (100 % lietuviškos etiketės), `GRADES` (`[1, 2, 3, 4]`), `EDU_CATALOG`, `CATEGORIES`.
- `generateQuestionSet(profileOrGrade, count, options)` / `generateTask(profileOrGrade, options)` / `generateTaskBatch(...)` – generuoja rinkinius be pasikartojančių kategorijų tame pačiame rinkinyje (`3`/`5`/`8`/`10` kl.), praleidžia paskutinius **`120`** užduotų klausimų (`bosas_edu_history_v1`) ir gerbia `/admin/` profilio nustatymus (`bosas_edu_config_v1`: `difficulty` `'standard' | 'hard'`, `disabledCategories`).
- `getCategorySummary(grade, profileForConfig)`, `getEduConfig` / `setProfileDifficulty` / `toggleCategoryDisabled`, `getEduHistoryCount` / `clearEduHistory`.
- `normalizeProfile(profileOrGrade)`, `resolveGrade(profileOrGrade)`, `getCategories(profileOrGrade)`, `resetTaskHistory()`.
- `generateTask(profileOrGrade = 'linas', options)` – sugeneruoja vieną uždavinį:
  `{ id, templateId, profile, grade, domain, subject, category, topicLabel, inputType, prompt, visualSpec, options, correctIndex, correctValue, acceptedValues, explanation }`.
  Automatiškai paima vaiko klasę iš `profile-config.js` ir užtikrina nesikartojimo taisyklę (paskutinių 30 `id` ir niekada >2 to paties `inputType` ar `subject` iš eilės).
- `generateTaskBatch(profileOrGrade = 'linas', count = 10, options)` – sugeneruoja uždavinių rinkinį be dublikatų.
- `buildTaskVisualSVG(visualSpec)` / `renderTaskVisual(containerEl, visualSpec)` – generuoja 11 tipų aukšto kontrasto SVG iliustracijas: `clock`, `money`, `price_compare`, `bar_chart`, `number_line`, `shapes_count`, `shape_single`, `scale`, `rectangle`, `fraction`, `compass`.
- `BosasEduBank` – globalus objektas (`window.BosasEduBank`).

### 2.3. `shared/profile-config.js` — Vaikų klasių (1–4 kl.) konfigūracija

Saugo realią kiekvieno vaiko klasę (`1`–`4`) `localStorage` rakte `bosas_profile_grades_v1` (numatyta: `{ linas: 1, lukas: 3 }`).
- **Eksportai:** `PROFILE_GRADES_KEY`, `DEFAULT_PROFILE_GRADES`, `normalizeProfileId`, `clampGrade`, `getGrade(profileId)`, `setGrade(profileId, grade)`, `getAllGrades()`, `resetGrades()`, `BosasProfileConfig`.

### 2.4. `shared/edu-stats.js` — Mokymosi statistika ir klaidų žurnalas

Saugo kiekvieno atsakymo statistiką ir iki **80 naujausių klaidų** `localStorage` rakte `bosas_edu_stats_v1` (dieninė suvestinė saugoma iki 60 dienų).
- **Eksportai:** `STATS_STORAGE_KEY`, `detectCurrentGameId()`, `recordAnswer(...)`, `getStats(profileId)`, `getWeakestTopics(profileId, limit)`, `clearStats(profileId)`, `exportStats()`, `importStats(data)`, `BosasEduStats`.

### 2.5. `shared/edu-gate.js` + `shared/edu-gate.css` — Neapeinami 5 formatų žinių vartai

Užtikrina, kad vaikas negalėtų praleisti privalomų uždavinių perkraudamas puslapį ar pereidamas į kitą žaidimą. Palaiko visus 5 interaktyvius formatus (`choice`, `number` su ekranine ir fizine klaviatūra, `compare`, `truefalse`, `letter` su griežta lietuviškų raidžių patikra) ir kiekvieną atsakymą įrašo į `BosasEduStats`.

**Konstantos ir taisyklės:**
- `DEBT_STORAGE_KEY = 'bosas_edu_debt_v1'`
- `MISTAKE_PENALTY = 2` – kiekviena klaida prideda **+2** papildomus uždavinius.
- `RELOAD_WINDOW_MS = 300000` (5 min.) ir `MAX_RELOAD_PENALTIES = 3` – perkrovus puslapį aktyvių vartų metu pridedamas **+1** baudos uždavinys (iki 3 baudų per 5 min. langą).
- Automatiškai iškviečia `setTaskPaused(true, 'edu_gate')` atidarius modalą ir `setTaskPaused(false, 'edu_gate')` uždarius.

**Pagrindiniai eksportai:**
- `enforcePendingDebt(profileId, onComplete, options)` – patikrina, ar profilis turi nebaigtą skolą (pvz., iš kito žaidimo ar po F5); jei taip, atidaro neuždaromą modalą prieš leidžiant žaisti.
- `requireGate(profileId, count = 3, title = 'Žinių vartai', onComplete, options)` – prideda `count` privalomų uždavinių ir leidžia vykdyti `onComplete()` tik pilnai išsprendus visą likutį.
- `evaluateTaskAnswer(task, answerInput)`, `getDebtSummary(profileId)`, `getProfileDebt(profileId)`, `startOrResumeDebt(...)`, `submitDebtAnswer(...)`, `isGateOpen()`.
- `BosasEduGate` – vieningas API objektas (taip pat `window.BosasEduGate`).

---

## 3. Kaip prijungti naują (pvz., 6-ąjį) žaidimą

Norint prijungti naują žaidimą aplanke `games/naujas-zaidimas/`:

1. **`index.html` antraštėje** pridėkite trailing-slash apsaugą ir `edu-gate.css`:
   ```html
   <script>
     if (location.pathname.endsWith('/games/naujas-zaidimas')) {
       location.replace(location.pathname + '/' + location.search + location.hash);
     }
   </script>
   <link rel="stylesheet" href="../../shared/edu-gate.css?v=20261209c" />
   ```
2. **`js/main.js` modulyje** importuokite bendruosius modulius su tiksliu `?v=20261209c`:
   ```js
   import { initPlaytimeTimer } from '../../../shared/playtime-timer.js?v=20261209c';
   import { enforcePendingDebt, requireGate } from '../../../shared/edu-gate.js?v=20261209c';

   const timer = initPlaytimeTimer({ /* UI selektoriai / callbackai */ });

   // Pasirinkus profilį ('linas' arba 'lukas'):
   timer.setActiveChild(profileId);
   enforcePendingDebt(profileId, () => showMenu());

   // Prieš pradedant lygį ir baigus / išėjus į meniu:
   requireGate(profileId, 3, 'Pasirengimas žaidimui', () => {
     timer.setActiveGameplay(true);
     startGame();
   });
   ```
3. **Pridėkite kortelę** pagrindiniame [`index.html`](../index.html) ir atnaujinkite portalo progresą skaitančią funkciją pagal naujo žaidimo `localStorage` raktą.
4. **Atnaujinkite dokumentaciją:** aprašykite naują žaidimą failuose `README.md`, `docs/ARCHITECTURE.md` ir `docs/MANUAL.md`.

---

## 4. Visų `localStorage` raktų lentelė

| Raktas (`localStorage`) | Ką saugo | Kas rašo (keičia) | Kas skaito |
|:---|:---|:---|:---|
| `bosas_global_time_linas`<br>`bosas_global_time_lukas` | Bendras vaiko dienos žaidimo laikas sekundėmis, dienos limitas (`1200` + pratęsimai) ir paskutinė žaidimo data (`YYYY-MM-DD`). | `shared/playtime-timer.js` | `shared/playtime-timer.js`, šakninis `index.html`, visi 5 žaidimai |
| `bosas_playtime_YYYY-MM-DD` | Konkrečios kalendorinės dienos žaidimo laiko „kibiras“ (`{ linas, lukas }`). | `shared/playtime-timer.js` | `shared/playtime-timer.js`, šakninis `index.html` |
| `bosas_edu_debt_v1` | Aktyvi uždavinių skola abiem profiliams (`remaining`, `mistakes`, `title`, esamas klausimas, `usedCategories`, `updatedAt`). | `shared/edu-gate.js`, `/admin/` | `shared/edu-gate.js`, šakninis `index.html`, `/admin/` |
| `bosas_edu_history_v1` | Ilgalaikė profilio atmintis: paskutinių **120** užduotų klausimų parašai (`{ linas: string[], lukas: string[] }`). | `shared/edu-bank.js`, `/admin/` | `shared/edu-bank.js`, `shared/edu-gate.js`, `games/pinbolas/js/power-quiz.js`, `/admin/` |
| `bosas_edu_config_v1` | Tėčio konfigūracija per profilį (`difficulty: 'standard' \| 'hard'`, `disabledCategories: string[]`). | `/admin/`, `shared/edu-bank.js` | `shared/edu-bank.js`, `shared/edu-gate.js`, `games/pinbolas/js/power-quiz.js`, `/admin/` |
| `bosas_profile_grades_v1` | Kiekvieno profilio aktyvi klasė 1–4 (`{ linas: 1..4, lukas: 1..4 }`). | `shared/profile-config.js`, `/admin/` | `shared/edu-bank.js`, `shared/edu-gate.js`, `/admin/` |
| `bosas_edu_stats_v1` | Išspręsti uždaviniai, serijos, tikslumas pagal dalyką/temą, 60 d. statistika ir paskutinių 80 klaidų žurnalas. | `shared/edu-stats.js`, `shared/edu-gate.js`, `power-quiz.js`, `/admin/` | `shared/edu-gate.js`, `/admin/` |
| `bosas_admin_auth_v1` | Slapto tėčio pultelio (`/admin/`) vartotojo `tomas` druska ir SHA-256 maiša (be atviro slaptažodžio). | `admin/admin.js` | `admin/admin.js` |
| `skaiciu_karalyste_save_linas_v2`<br>`skaiciu_karalyste_save_lukas_v2` | *Skaičių Karalystė:* užbaigti lygiai, žvaigždutės, monetos, kristalai, kuprinė (15 vietų), įranga, statų lygiai. | `games/math-rpg/js/saveSystem.js` | `games/math-rpg/`, šakninis `index.html`, `playtime-timer.js` (legacy migracija) |
| `skaiciu_karalyste_meta_v2` | *Skaičių Karalystė:* paskutinis pasirinktas profilio slotas (`{ activeSlot }`). | `games/math-rpg/js/saveSystem.js` | `games/math-rpg/js/saveSystem.js` |
| `lenktynes_save_linas`<br>`lenktynes_save_lukas` | *Bulių Kautynių Lenktynės:* monetos, atrakintos trasos, kėbulai, bamperiai, stogo ginklai, padangos, tobulinimo lygiai (iki 50). | `games/lenktynes/garage.js` | `games/lenktynes/`, šakninis `index.html` |
| `lenktynes_active_driver` | *Bulių Kautynių Lenktynės:* paskutinis pasirinktas vairuotojas (`linas` / `lukas`). | `games/lenktynes/garage.js` | `games/lenktynes/garage.js` |
| `proto_lab_progress` | *Proto Laboratorija:* išspręsti lygiai, lygio žvaigždutės ir kristalai abiem sudėtingumams (`grade1`, `grade3`). | `games/logika/game.js` | `games/logika/game.js`, šakninis `index.html` |
| `proto_lab_sound_enabled` | *Proto Laboratorija:* garso efektų įjungimo/išjungimo būsena (`'true'` / `'false'`). | `games/logika/sound.js` | `games/logika/sound.js` |
| `gynyba_save_v1` | *Bubių Tvirtovė:* atrakinti ir įvykdyti lygiai, lygio žvaigždutės, Veterano režimo pergalės, Žvaigždučių technologijų medis (`linas`, `lukas`). | `games/gynyba/js/main.js` | `games/gynyba/js/main.js`, šakninis `index.html` |
| `pinbolas_save_v1` | *Antigravitacijos Pinbolas:* TOP 5 rekordų lentelės pagal stalą, įvykdytos misijos, rasti slapti kambariai, bosų pergalės, bendri taškai, pasirinktas kamuoliuko apvalkalas (`linas`, `lukas`). | `games/pinbolas/js/main.js` | `games/pinbolas/js/main.js`, šakninis `index.html` |

---

## 5. Cache-busting (`?v=`) ir ES modulinių importų taisyklės

### ⚠️ Kritinė `/shared/` Singleton taisyklė
ES modulių specifikacijoje URL užklausos eilutė yra modulio identifikatoriaus dalis. Naršyklė **`playtime-timer.js?v=20261122b`** ir **`playtime-timer.js?v=20261207a`** traktuoja kaip **du visiškai atskirus modulius** su atskira būsena atmintyje!

Kadangi `shared/edu-gate.js` viduje importuoja:
- `./edu-bank.js?v=20261209d` (kuris importuoja `./edu-g1.js?v=20261209d` ir `./edu-g3.js?v=20261209d`)
- `./playtime-timer.js?v=20261209d`
- `./profile-config.js?v=20261209d`
- `./edu-stats.js?v=20261209d`

**Visi žaidimai, `/admin/` ir šakninis `index.html` PRIVALO importuoti `/shared/*.js` su identišku `?v=20261209d` parametru.** Priešingu atveju žaidimas sukurs antrą `globalTaskPauseTracker` egzempliorių ir `BosasEduGate` nesustabdys taimerio. Jei keičiamas pats `shared/` failas, būtina **vienu metu** atnaujinti `?v=` tiek `shared/edu-gate.js` viduje, tiek visuose 5 žaidimuose, `/admin/` ir šakniniame `index.html`.

### Kitos `?v=` versijos projektuose
- Visi `/shared/` moduliai (`edu-bank.js`, `edu-g1.js`, `edu-g3.js`, `edu-gate.js`, `edu-stats.js`, `playtime-timer.js`, `profile-config.js`) ir visų 5 žaidimų, šakninio `index.html` bei `/admin/` `/shared/*` importai ir entry skriptai (`math-rpg/js/main.js`, `saveSystem.js`, `lenktynes/game.js`, `garage.js`, `logika/game.js`, `gynyba/js/main.js`, `pinbolas/js/main.js`, `pinbolas/js/power-quiz.js`, `admin/admin.js`, `admin/style.css`, `DOC_CACHE_VER`) sinchronizuoti su `?v=20261209d`.
- `games/pinbolas/` fizikos, misijų, galių, slaptųjų kambarių, kameros, atvaizdavimo ir stalų moduliai (`physics.js`, `missions.js`, `powers.js`, `camera.js`, `art.js`, `renderer.js`, `secret-rooms.js`, `tables/*.js`, `audio.js`, `dmd.js`, `style.css`) naudoja `?v=20261209b` (`SKIN_ASSET_VER` – `20261208k`), o šakninis `style.css` – `?v=20261207e`. Pagrindinių 3 stalų iliustracijos saugomos optimizuotu `.webp` formatu (`/games/pinbolas/assets/playfield_*.webp`, `< 600 KB`), o visų 6 slaptųjų kambarių fonai – `800×1050` `.webp` formatu (`/games/pinbolas/assets/secret_*.webp`, `< 400 KB`).
- `games/gynyba/`: `balance.js`/`engine.js`/`renderer.js` naudoja `?v=20261121s`.
- `games/logika/`: vidiniai galvosūkių moduliai naudoja `?v=20261113n`.
- **Taisyklė keitimams:** keičiant bet kurio žaidimo vidinį JS ar CSS failą, būtina sinchroniškai pakelti to žaidimo failų `?v=` parametrą, kad GitHub Pages / Cloudflare CDN neliktų pasenusių naršyklės podėlio (*cache*) kopijų.
- **Trailing-slash nukreipimas:** GitHub Pages adresus be pasvirojo brūkšnio pabaigoje (`/games/pinbolas`) gali traktuoti ne kaip aplanką, todėl santykiniai keliai (`./`, `../../`) lūžtų; dėl to naujesniuose žaidimuose (`gynyba`, `pinbolas`) `index.html` viršuje įdėtas automatinis `location.replace(... + '/')`.
