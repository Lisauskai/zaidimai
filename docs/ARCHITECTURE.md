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
├── shared/                     # BENDROJI PORTALO INFRASTRUKTŪRA (visiems 5+ žaidimams)
│   ├── playtime-timer.js       # 20 min. bendras dienos taimeris, Grace Period, pauzės ir tėvų pratęsimas
│   ├── edu-bank.js             # 1 kl. (Linas) ir 3 kl. (Lukas) užduočių generatorius (80/20) + 8 SVG vizualizatoriai
│   ├── edu-gate.js             # Neapeinami uždavinių vartai, skolos apskaita, +2 klaidos / +1 F5 baudos
│   └── edu-gate.css            # Edukacinių vartų modalinio lango stiliai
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
    └── pinbolas/               # 5. Antigravitacijos Pinbolas (3 aukštų 2.5D pinbolas)
        ├── index.html
        ├── style.css
        └── js/
            ├── main.js         # Žaidimo ciklas, valdymas, TOP 5, kolekcija, apvalkalai
            ├── physics.js      # 10× sub-step 2D fizikos variklis
            ├── camera.js       # Sklandžiai 3 aukštus sekanti kamera
            ├── renderer.js     # 2.5D PBR offscreen lenta, įdėklai, stiklinės rampos
            ├── missions.js     # 4 misijų grandinė + Wizard Mode + Bosai
            ├── secret-rooms.js # 3 unikalūs slapti kambariai
            ├── powers.js       # 5 kamuoliuko galios + 4 kamuoliuko apvalkalai
            ├── power-quiz.js   # 5–10 klausimų „Galių Viktorina“ su įrašomais atsakymais
            ├── audio.js        # Web Audio API mechaniniai garsai
            ├── dmd.js          # LED taškinė švieslentė (Dot-Matrix Display)
            └── tables/         # Modulinis stalų katalogas
                ├── registry.js # Stalų registras
                ├── station.js  # 1 stalas: Antigravitacijos Stotis
                ├── workshop.js # 2 stalas: Bubių Išradėjo Dirbtuvės
                └── cybercity.js# 3 stalas: Kvantinis Miestas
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

### 2.2. `shared/edu-bank.js` — Užduočių generatorius ir SVG vizualizatorius

**Pagrindiniai eksportai:**
- `PROFILES` – `linas` (`grade: 1`, `mathRatio: 0.8`) ir `lukas` (`grade: 3`, `mathRatio: 0.8`).
- `CATEGORIES` – po 13 kategorijų 1 klasei ir 3 klasei (9 matematikos + 4 bendraloginės/pasaulio pažinimo).
- `normalizeProfile(profileOrGrade)`, `getCategories(profileOrGrade)`.
- `generateTask(profileOrGrade = 'linas', options)` – sugeneruoja vieną uždavinį (`{ id, templateId, profile, grade, domain, category, topicLabel, prompt, visualSpec, options, correctIndex, explanation }`).
- `generateTaskBatch(profileOrGrade = 'linas', count = 10, options)` – sugeneruoja uždavinių rinkinį be tiesioginių dublikatų.
- `buildTaskVisualSVG(visualSpec)` / `renderTaskVisual(containerEl, visualSpec)` – generuoja 8 tipų vektorines SVG iliustracijas: `clock`, `money`, `shapes_count`, `shape_single`, `scale`, `rectangle`, `fraction`, `compass`.
- `BosasEduBank` – globalus objektas (taip pat prijungiamas prie `window.BosasEduBank`).

### 2.3. `shared/edu-gate.js` + `shared/edu-gate.css` — Neapeinami žinių vartai

Užtikrina, kad vaikas negalėtų praleisti privalomų uždavinių perkraudamas puslapį ar pereidamas į kitą žaidimą.

**Konstantos ir taisyklės:**
- `DEBT_STORAGE_KEY = 'bosas_edu_debt_v1'`
- `MISTAKE_PENALTY = 2` – kiekviena klaida prideda **+2** papildomus uždavinius.
- `RELOAD_WINDOW_MS = 300000` (5 min.) ir `MAX_RELOAD_PENALTIES = 3` – perkrovus puslapį aktyvių vartų metu pridedamas **+1** baudos uždavinys (iki 3 baudų per 5 min. langą).
- Automatiškai iškviečia `setTaskPaused(true, 'edu_gate')` atidarius modalą ir `setTaskPaused(false, 'edu_gate')` uždarius.

**Pagrindiniai eksportai:**
- `enforcePendingDebt(profileId, onComplete, options)` – patikrina, ar profilis turi nebaigtą skolą (pvz., iš kito žaidimo ar po F5); jei taip, atidaro neuždaromą modalą prieš leidžiant žaisti.
- `requireGate(profileId, count = 3, title = 'Žinių vartai', onComplete, options)` – prideda `count` privalomų uždavinių ir leidžia vykdyti `onComplete()` tik pilnai išsprendus visą likutį.
- `getDebtSummary(profileId)`, `getProfileDebt(profileId)`, `startOrResumeDebt(...)`, `submitDebtAnswer(...)`, `isGateOpen()`.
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
   <link rel="stylesheet" href="../../shared/edu-gate.css?v=20261122b" />
   ```
2. **`js/main.js` modulyje** importuokite bendruosius modulius su tiksliu `?v=20261122b`:
   ```js
   import { initPlaytimeTimer } from '../../../shared/playtime-timer.js?v=20261122b';
   import { enforcePendingDebt, requireGate } from '../../../shared/edu-gate.js?v=20261122b';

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
| `bosas_edu_debt_v1` | Aktyvi uždavinių skola abiem profiliams (`remaining`, `reloads`, `title`, esamas klausimas, `updatedAt`). | `shared/edu-gate.js` | `shared/edu-gate.js`, šakninis `index.html` |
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
- `./edu-bank.js?v=20261122b`
- `./playtime-timer.js?v=20261122b`

**Visi žaidimai PRIVALO importuoti `/shared/*.js` su identišku `?v=20261122b` parametru.** Priešingu atveju žaidimas sukurs antrą `globalTaskPauseTracker` egzempliorių ir `BosasEduGate` nesustabdys taimerio. Jei keičiamas pats `shared/` failas, būtina **vienu metu** atnaujinti `?v=` tiek `shared/edu-gate.js` viduje, tiek visuose 5 žaidimuose ir šakniniame `index.html`.

### Kitos `?v=` versijos projektuose
- Šakninis `index.html` ir `games/pinbolas/` vidiniai moduliai bei CSS naudoja `?v=20261207e`.
- `games/gynyba/`: `index.html` ir `main.js` naudoja `?v=20261122b`, o `balance.js`/`engine.js`/`renderer.js` – `?v=20261121s`.
- `games/logika/`: `index.html` naudoja `?v=20261122b`, o vidiniai galvosūkių moduliai – `?v=20261113n`.
- `games/lenktynes/` ir `games/math-rpg/`: naudoja `?v=20261122b`.
- **Taisyklė keitimams:** keičiant bet kurio žaidimo vidinį JS ar CSS failą, būtina sinchroniškai pakelti to žaidimo failų `?v=` parametrą, kad GitHub Pages / Cloudflare CDN neliktų pasenusių naršyklės podėlio (*cache*) kopijų.
- **Trailing-slash nukreipimas:** GitHub Pages adresus be pasvirojo brūkšnio pabaigoje (`/games/pinbolas`) gali traktuoti ne kaip aplanką, todėl santykiniai keliai (`./`, `../../`) lūžtų; dėl to naujesniuose žaidimuose (`gynyba`, `pinbolas`) `index.html` viršuje įdėtas automatinis `location.replace(... + '/')`.
