# 🎮 Bosas.eu — Lino ir Luko Edukacinių Žaidimų Portalas

**`bosas.eu`** – tai šeimos edukacinis naršyklinis žaidimų portalas (HTML5 Canvas / Vanilla ES Modules, be reklamų ir be serverinės duomenų bazės). Visas vaikų žaidimų progresas, dienos žaidimo laikas ir uždavinių statistika saugomi lokaliai naršyklėje (`localStorage`).

---

## 🕹️ Žaidimų sąrašas

| # | Žaidimas | Nuoroda | Trumpas aprašymas |
|:-:|:---|:---|:---|
| 1 | **⚔️ Skaičių Karalystė** | [`./games/math-rpg/index.html`](./games/math-rpg/index.html) | 2D platforminis matematikos RPG: 5 pasauliai (50 lygių), 5 bosai, 56 įrangos daiktai, boso rinkiniai, spalvų sinergijos ir slapti bonus kambariai. |
| 2 | **🏎️ Bulių Kautynių Lenktynės** | [`./games/lenktynes/index.html`](./games/lenktynes/index.html) | 2D lenktynės ir kovinis garažas: 3 skirtingų biomų trasos, 3 kėbulai, 7 stogo ginklai, tobulinimas iki 50 lygio ir −60 % nuolaida už matematikos iššūkį. |
| 3 | **🧪 Proto Laboratorija** | [`./games/logika/index.html`](./games/logika/index.html) | 12 logikos zonų (po 10 lygių 1 klasei ir 3 klasei – iš viso 240 lygių) bei 24 sidabrinių ir auksinių išradimų kolekcija. |
| 4 | **🏰 Bubių Tvirtovė** | [`./games/gynyba/index.html`](./games/gynyba/index.html) | Bokštelių gynybos strategija: 8 zonos, 30 lygių, 6 bokšteliai (12 Tier-4 evoliucijų), 12 priešų tipų, 8 bosai + finalinis Dvigubas Bosas, Žvaigždučių medis ir Veterano režimas. |
| 5 | **⚡ Antigravitacijos Pinbolas** | [`./games/pinbolas/index.html`](./games/pinbolas/index.html) | Modernus 2.5D kelių aukštų pinbolas (10× sub-step fizika): 3 unikalūs 3 aukštų stalai, 4 misijų grandinė + Wizard Mode, 3 Stalo Bosai, 3 slapti kambariai, 5–10 klausimų Galių Viktorina ir 5 kamuoliuko galios. |

---

## 👦 Profilių principas

Visame portale ir kiekviename žaidime naudojami du atskiri profiliai:

- **🟢 Linas (`linas`, 1 klasė)** – 1 klasės matematikos ir bendraloginės užduotys (sudėtis/atimtis iki 20–100, laikrodis kas valandą/pusvalandį, eurai ir grąža, sekos, figūros, gamta, saugumas).
- **🔵 Lukas (`lukas`, 3 klasė)** – 3 klasės matematikos ir bendraloginės užduotys (daugyba/dalyba su liekana, veiksmų tvarka, perimetras ir plotas, trupmenos, matavimo vienetai, kompaso kryptys, analogijos, skaitmeninis saugumas).

Kiekvieno vaiko progresas (taškai, lygiai, inventorius, rekordai), dienos žaidimo laikas ir edukacinių vartų skolos yra visiškai atskirtos.

---

## ⏱️ Bendros portalo taisyklės

1. **20 minučių bendras dienos taimeris (`1200 sek.`)**
   - Vaikas turi **20 min. bendro laiko per dieną visiems 5 žaidimams kartu** (`shared/playtime-timer.js`).
   - **Sprendžiant uždavinius laikas sustabdomas** (`setTaskPaused`), todėl vaikas gali ramiai galvoti ir neskubėti spėlioti.
   - **Ramaus užbaigimo langas (*Grace Period*):** jei 20 min. baigiasi aktyvios kovos, lenktynių ar pinbolo kamuoliuko metu (`setActiveGameplay(true)`), taimeris leidžia užbaigti pradėtą etapą ir užrakina žaidimą tik jam pasibaigus.
   - Tėvai gali pridėti **+10 min.** įvedę tėvų slaptažodį (konfigūruojamas faile `shared/playtime-timer.js`).

2. **Neapeinami edukaciniai vartai (`BosasEduGate`) ir baudos**
   - Prieš pradedant ir užbaigiant žaidimo etapus (ar pasitraukiant į meniu po veiksmo) paleidžiami privalomi 3 uždavinių vartai (išimtis – *Proto Laboratorija*, kur atrakinant/baigiant lygį pateikiama po 1 uždavinį).
   - **+2 uždavinių bauda už klaidą** (`MISTAKE_PENALTY = 2`): suklydus pasirenkant atsakymą, į vaiko skolą pridedami 2 papildomi uždaviniai ir parodomas teisingo sprendimo paaiškinimas.
   - **+1 uždavinio bauda už perkrovimą (F5):** jei vaikas perkrauna puslapį nebaigęs aktyvių vartų (per 5 min. langą, ne daugiau kaip 3 kartus iš eilės), prie skolos automatiškai pridedamas +1 papildomas uždavinys.
   - **Skolos perkėlimas tarp žaidimų:** nebaigta uždavinių skola išsaugoma `bosas_edu_debt_v1` ir yra privalomai išieškoma (`enforcePendingDebt`) iškart pasirinkus profilį bet kuriame portalo žaidime.

---

## 🚀 Greitas lokalus paleidimas testavimui

Projektas naudoja naršyklės **ES modulius (`type="module"`)**, todėl atidaryti `index.html` tiesiogiai per `file://` **negalima** (naršyklė blokuos modulinius importus dėl CORS). Paleiskite lokalų HTTP serverį projekto šakniniame aplanke:

```powershell
# 1 variantas: su Node.js (npx)
npx serve .

# 2 variantas: su Python 3
python -m http.server 8080
```

Tada naršyklėje atidarykite `http://localhost:8080` (arba `npx serve` nurodytą adresą).

---

## 📚 Tolimesnė dokumentacija

- 🏗️ [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) – katalogų struktūra, `/shared/` API, `localStorage` raktų lentelė, `?v=` cache-busting taisyklės ir naujo žaidimo prijungimas.
- 📖 [`docs/MANUAL.md`](./docs/MANUAL.md) – išsamus visų 5 žaidimų, bokštelių, ginklų, bosų, paslapčių, slaptų kambarių ir 1 / 3 klasės klausimynų žinynas tėčiui.
- 🔄 [`RESTORE.md`](./RESTORE.md) – žingsnis po žingsnio atkūrimo (*Disaster Recovery*), GitHub Pages, Cloudflare DNS ir vaikų progreso perkėlimo planas.
