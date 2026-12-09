# 📖 Išsamus `bosas.eu` Žaidimų, Paslapčių ir Klausimynų Žinynas Tėčiui

Šis žinynas parengtas pagal realų portalo kodą ir skirtas tėvams (tėčiui), kad bet kada būtų galima paaiškinti vaikams žaidimų taisykles, paslaptis, kontratakas prieš bosus ir patikrinti uždavinių sunkumo lygį.

---

## Turinio rodyklė
1. [⚔️ Skaičių Karalystė (`games/math-rpg/`)](#1--skaičių-karalystė-gamesmath-rpg)
2. [🏎️ Bulių Kautynių Lenktynės (`games/lenktynes/`)](#2-%EF%B8%8F-bulių-kautynių-lenktynės-gameslenktynes)
3. [🧪 Proto Laboratorija (`games/logika/`)](#3--proto-laboratorija-gameslogika)
4. [🏰 Bubių Tvirtovė (`games/gynyba/`)](#4--bubių-tvirtovė-gamesgynyba)
5. [⚡ Antigravitacijos Pinbolas (`games/pinbolas/`)](#5--antigravitacijos-pinbolas-gamespinbolas)
6. [🎓 Klausimynų ir sunkumo matrica (`shared/edu-bank.js` ir vidiniai bankai)](#6--klausimynų-ir-sunkumo-matrica)

---

## 1. ⚔️ Skaičių Karalystė (`games/math-rpg/`)

### Tikslas ir valdymas
2D platforminis matematikos nuotykių RPG per **5 pasaulius (50 lygių)**. Vaikas bėga, šokinėja, kerta priešus kardu/lanku/bumerangu, renka monetas ir kristalus, tobulina herojų ir kaunasi su bosais.
- **Kompiuteris:** judėjimas `←` / `→` arba `A` / `D`; šuolis `Space` / `↑` / `W`; pasilenkimas `↓` / `S`; ataka `F` / `Z` / `Enter`.
- **Telefonas / planšetė:** ekraniniai mygtukai (judėjimas, šuolis, pasilenkimas, smūgis).

### 5 Pasauliai, mechanikos ir Bosai

| Pasaulis | Pavadinimas | Pagrindinė mechanika | Bosas | Boso HP |
|:-:|:---|:---|:---|---:|
| 1 | 🌲 **Žaliasis Miškas** | Batutai, svyruojantys kirviai, paslėpti kambariai | 🌳 **Didžiulis Miško Medis** | 20 HP |
| 2 | 💎 **Kristalų Urvai** | Greitai trupantys kristalai po kojomis, Šikšnosparniai, Golemai | 🐉 **Krištolinis Slibinas** | 22 HP |
| 3 | ❄️ **Ledo Karalystė** | Slidžios ledo platformos, Sniego seniai, Pingvinai | ☃️ **Sniego Karalius** | 25 HP |
| 4 | 🌋 **Lavos Ugnikalnis** | Kunkuliuojančios lavos duobės (`-1 ❤️` ir atmetimas), Elementaliai | 👹 **Ugnies Demonas** | 28 HP |
| 5 | 🚀 **Kosmoso Stotis** | Maža gravitacija (**1.5× aukštesnis šuolis**), Ateiviai, UFO | 🛸 **Ateivių Motininis Laivas** | 30 HP |

### Įranga, parduotuvė ir tobulinimai
- **56 įrangos daiktai** (15 ginklų, 12 šarvų, 12 šalmų/kepurių, 10 skydų, 7 apsiaustai) ir **15 vietų kuprinė** (`BACKPACK_CAPACITY = 15`).
- **6 herojaus statų tobulinimai** parduotuvėje:
  - 👟 Bėgimo Greitis (`160 🪙`), 🦘 Šuolio Spyruoklės (`200 🪙`), ❤️ Gyvybės Širdelės (`260 🪙`), 🧲 Monetų Magnetas (`175 🪙`), 📘 Matematikos Išmintis (`220 🪙`), ⚡ Žaibo Pagalba 50/50 (`240 🪙`).

### Paslaptys, Boso rinkiniai ir Spalvų sinergijos
1. **Slaptas bonus kambarys (18 % šansas kiekviename lygyje):** prieš pat boso areną gali atsirasti slaptas įėjimas vienu iš 3 būdų:
   - `high_arch` – labai aukštai esanti arka (reikia dvigubo arba patobulinto šuolio);
   - `hidden_wall_door` – paslėptos durys sienoje;
   - `ancient_pipe` – senovinis vamzdis.
2. **3 Boso rinkiniai (*Item Sets*, 4/4 dalys suteikia rinkinio aurą ir bonusą):**
   - 🛡️ **Geležinio Karžygio Rinkinys** (`+1 ❤️` ir `+1 ⚔️` žalos);
   - 🔥 **Ugnies Drakono Rinkinys** (`+2 ❤️` ir `+2 ⚔️` žalos, šarvai sugeria ½ žalos);
   - 🌌 **Audros ir Galaktikos Rinkinys** (`+3 ❤️` ir `+3 ⚔️` žalos, „Ekskaliburas“ 4 DMG, Galaktikos šarvai 7 ❤️ + ½ žalos).
3. **5 „Mados Sielos“ spalvų sinergijos** (uždėjus vientisos spalvos įrangą):
   - 🔥 Raudona: `+1 ⚔️` DMG;
   - ✨ Auksinė: `+10 % 🪙` monetų;
   - 🥷 Tamsi/Juoda: greitas pasilenkimas;
   - 🍃 Žalia: `+1 ❤️` širdelė;
   - ❄️ Mėlyna: `+1 🫧` papildoma apsauga.

### Edukacinių vartų ir taimerio elgesys
- **Prieš lygį:** `requireGate(..., 3, 'Pasirengimas <N> lygiui')` (3 privalomi uždaviniai).
- **Po lygio / išėjus į meniu:** `requireGate(..., 3, 'Pergalės vartai / Pamoka po lygio / Lygio užbaigimas')`.
- Papildomai kovose / skryniose naudojamas vidinis **`mathEngine.js`** („Shuffle Bag“ algoritmas – po **28 unikalius užduočių tipus** 1 ir 3 klasei, nesikartojančius kol neišnaudojamas visas krepšelis).

---

## 2. 🏎️ Bulių Kautynių Lenktynės (`games/lenktynes/`)

### Tikslas ir valdymas
2D iš viršaus (*top-down*) kovinės lenktynės, kuriose reikia ne tik aplenkti varžovus, bet ir taranuoti bei susprogdinti priešininkų bolidus, uždirbti monetų ir tobulinti mašiną garaže.
- **Kompiuteris:** vairavimas `↑ ↓ ← →` arba `W A S D`; pagrindinis stogo ginklas `Space`; antrinis vienkartinis super-ginklas `Shift` arba `Enter`.
- **Telefonas / planšetė:** ekraninis vairalazdės / mygtukų valdymas ir ginklų mygtukai.

### Trasos ir biomai

| Trasa | Atrakinimo kaina | Ypatumai |
|:---|---:|:---|
| 🏙️ **Miestas / Klasikinis Žiedas** | `0 🪙` | Klasikinis Grand Prix žiedas, S-vingiai, greičio tramplinai tiesiosiose, purvo kirtimas per parką. |
| ❄️ **Žiema / Ledo Zigzagas** | `2000 🪙` | Slidi ledo trasa, aštrūs 90°/180° posūkiai, tramplinai ir pusnių kirtimai. |
| 🏜️ **Dykuma / Bulių Aštuoniukė** | `3000 🪙` | Aštuoniukės formos trasa su pavojingu **susikirtimu centre**, tramplinu virš susikirtimo ir kopomis. |
| 🎲 **Atsitiktinė Trasa (Random)** | `0 🪙` | Atsitiktinai parenka iš jau atrakintų biomų ir geometrijų. |

### Garažas: Kėbulai, Bamperiai, 7 Ginklai ir Padangos (iki 50 lygio!)
Visas detales galima kelti iki **50 lygio (`MAX_PART_LEVEL = 50`)**, taip pat yra 4 bendri mikro-tobulinimai (Variklis `120 🪙`, Šarvai `110 🪙`, Taranas `130 🪙`, Ginklai `140 🪙`, max 50 lygis).

- **3 Kėbulai:**
  1. `Lengvasis Bagis (Buggy)` (`0 🪙`) – 85 HP, nepraranda greičio purve (*Off-road*).
  2. `Sportinė Mašina` (`1600 🪙` / `640 🪙`) – 75 HP, **+18 % greičio ant asfalto**, slysta purve.
  3. `Šarvuotas Sunkvežimis` (`2800 🪙` / `1120 🪙`) – **220 HP** ir net **×3 TARANAVIMO ŽALA**.
- **4 Bamperiai:** Gamyklinis (`0 🪙`), Sniego Valytuvas (`550 🪙`), Plieniniai Spygliai (`950 🪙`), Traukinio Taranas (`1650 🪙`).
- **7 Stogo ginklai:**
  1. Kulkosvaidis (`500 🪙`), 2. Šratinis (`750 🪙`, 5 šratai), 3. Liepsnasvaidis (`950 🪙`), 4. Tepalo Bala (`650 🪙`), 5. Sprogstamosios Minos (`1150 🪙`), 6. Plazminis Lazeris (`1450 🪙`), 7. Raketsvaidis (`1800 🪙`, AoE sprogimas).
- **4 Padangos:** Universali guma (`0 🪙`), Lenktyninės „Slick“ (`650 🪙`), Dygliuotos „Off-Road“ (`750 🪙`), **Gladiatoriaus ratlankiai su ašmenimis** (`1250 🪙`, pjauna šonais privažiavus!).

### Paslaptys ir gudrybės
- **−60 % Mechaniko iššūkio nuolaida (`PitStopMath`):** pirkdamas dalį ar tobulinimą vaikas gali rinktis pilną kainą arba paspausti **„Mechaniko iššūkį“** – teisingai išsprendus 1 uždavinį iš 5 tipų (lygtis su `?`, daugyba/dalyba, 2 veiksmų grandinėlė, tekstinis uždavinys, palyginimas), detalė kainuoja **60 % pigiau**! Sprendžiant taimeris stabdomas (`lenktynes_garage_math`).
- **Pozicinės paslapčių dėžės trasoje:** važiuojantys 1–2 vietoje gauna įprastus ginklus (`🛢️ Tepalo bala` arba `💣 Mina`), o atsiliekantys **3+ vietoje – Super Ginklus**: `🎯 Raketą-Persekėtoją` arba `🛡️ Tanko režimą` (5 sek. **2× greitis ir visiškas nepažeidžiamumas**, tuo pat metu toliau šaudant `Space`).

### Edukaciniai vartai
- Prieš lenktynes (`Pasirengimas lenktynėms`): **3 uždaviniai**.
- Po lenktynių (`Lenktynių užbaigimas`): **3 uždaviniai**.
- Bolido remontas garaže: **3 uždaviniai**.
- Pasirinkus vairuotoją iškart patikrinama `enforcePendingDebt`.

---

## 3. 🧪 Proto Laboratorija (`games/logika/`)

### Tikslas ir struktūra
Galvosūkių ir inžinerinės logikos laboratorija su **12 skirtingų žaidimų zonų**. Kiekvienoje zonoje yra po **10 lygių 1 klasei** ir **10 lygių 3 klasei** – iš viso **120 + 120 = 240 unikalių lygių**.

| # | Zona | Mechanika |
|:-:|:---|:---|
| 1 | 🔩 **Kaiščių bokštas** | Ištrauk kaiščius teisinga tvarka, kad skystis/energija aplenktų lavą. |
| 2 | 🤖 **Robo sandėlis** | *Sokoban* dėžių stūmimas į tikslines vietas (su vienkrypčiais vartais/ledu). |
| 3 | 🔦 **Lazerių salė** | Veidrodžių sukimas, kad lazerio spindulys uždegtų visus taikinius. |
| 4 | 🚂 **Grandinių dirbtuvės** | Bėgių ir elektros grandinių sujungimas, kad traukinys pasiektų tikslą. |
| 5 | ⚖️ **Kosminės svarstyklės** | Vizuali lygybių ir svorių pusiausvyros dedukcija. |
| 6 | 🧩 **IQ šifrų kompiuteris** | Loginės figūrų matricos ir atminties šifrai. |
| 7 | 🧑‍💻 **Algoritmų trasa** | Robotuko programavimas komandų blokeliais ir ciklais (*loops*). |
| 8 | ⚙️ **Krumpliaračių variklis** | Krumpliaračių dydžių, sukimosi krypčių ir diržinių perdavimų dėlionė. |
| 9 | 🧊 **Gravitacijos labirintas** | Slydimas ledu iki sienos, portalai ir prarajos. |
| 10 | 🔢 **Skaičių kryžiažodžiai** | Skaičių kryžiažodžiai ir magiškieji trikampiai. |
| 11 | 🌉 **Energijos tiltai** | Dedukciniai salų tinklai (*Hashi* taisyklės). |
| 12 | 🧪 **Kolbų laboratorija** | Spalvotų skysčių perpylimo ir rūšiavimo uždaviniai. |

### Paslaptis: 24 Išradimų lentyna (`inventions.js`)
Kiekviena zona turi **2 unikalius išradimus**:
- **🥈 Sidabrinis išradimas** atsirakina išsprendus **5 iš 10** zonos lygių.
- **🥇 Auksinis išradimas** atsirakina išsprendus visus **10 iš 10** zonos lygių.

| Zona | 🥈 Sidabrinis išradimas (5/10) | 🥇 Auksinis išradimas (10/10) |
|:---|:---|:---|
| 1. Kaiščių bokštas | 🧯 Hidro-sklendės valdiklis | ⛲ Slėgio fontanas |
| 2. Robo sandėlis | 🦾 Magnetinis stumtuvas | 🛸 Antigravitacinis krautuvas |
| 3. Lazerių salė | 🪞 Krištolo prizmė | 🛡️ Lazerinis skydas |
| 4. Grandinių dirbtuvės | 🔌 Turbo sujungiklis | 🚄 Hiper-ekspreso relė |
| 5. Kosminės svarstyklės | 🪨 Tikslumo etalonas | 🪐 Planetų svėriklis |
| 6. IQ šifrų kompiuteris | 🔐 Šifrų dekoderis | 🧠 Kvantinis superkompiuteris |
| 7. Algoritmų trasa | 📟 Ciklų procesorius | 🛰️ Autonominis pilotas |
| 8. Krumpliaračių variklis | ⛓️ Titaninis diržas | ♾️ Amžinasis variklis |
| 9. Gravitacijos labirintas | 🧭 Ledo stabilizatorius | 🌀 Gravitacijos generatorius |
| 10. Skaičių kryžiažodžiai | 📐 Magiškasis trikampis | 🧮 Auksinis abakas |
| 11. Energijos tiltai | 🗼 Plazmos pilonas | 🌌 Žvaigždžių tinklo šerdis |
| 12. Kolbų laboratorija | 🫧 Spalvų sklendė | ⚗️ Alchemiko kolba |

### Edukaciniai vartai
- Atrakinant naują lygį (`Lygio atrakinimas`): **1 uždavinys**.
- Užbaigus / perkrovus lygį (`Lygio užbaigimas`): **1 uždavinys**.
- Pasirinkus profilį iškviečiama `enforcePendingDebt`.

---

## 4. 🏰 Bubių Tvirtovė (`games/gynyba/`)

### Tikslas ir valdymas
Strateginė bokštelių gynyba, kurioje vaikas stato ir tobulina bokštelius ant žemėlapio aikštelių, gina Bubių tvirtovę nuo bangų ir renka žvaigždutes. Parduodant bokštelį grąžinama **75 %** kainos (`SELL_REFUND_RATE = 0.75`). Kiekvienam bokšteliui galima parinkti 1 iš 4 taikymo prioritetų: **🥇 Pirmas**, **💪 Stipriausias**, **🐢 Paskutinis**, **🎯 Arčiausias**.

### 8 Kampanijos zonos ir 30 lygių

| Zona | Pavadinimas | Lygiai | Bangų skaičius | Keliai |
|:-:|:---|---:|---:|---:|
| 1 | 🏡 Bubių kiemas ir šiltnamis | 1–3 | 8–10 | 1 |
| 2 | ⛰️ Bubių piliakalnis ir tvenkinys | 4–6 | 10–11 | 1 |
| 3 | 🌲 Kurtuvėnų girios takas | 7–9 | 12–13 | 2 |
| 4 | 🎵 Dagilėlio muzikos aikštė | 10–12 | 13–14 | 2 |
| 5 | 🛰️ Saulės bokštas ir ateities bazė | 13–15 | 15–16 | 2 |
| 6 | 🌿 Mūšos tyrelio pelkynas | 16–20 | 14–16 | 1–2 |
| 7 | 🪨 Karpėnų klinčių karjeras | 21–25 | 15–17 | 1–2 |
| 8 | ☀️ Kosminė Saulės Jėgainė | 26–30 | 16–20 | 2–3 |

### 6 Bokšteliai ir 12 Tier-4 Evoliucijų

| Bokštelis | Kaina | Žalos tipas | Skraidantys / Camo | Tier-4 Evoliucija A | Tier-4 Evoliucija B |
|:---|---:|:---|:---:|:---|:---|
| ☀️ **Saulės Lazeris** | `75` | Energija (iki 2.5× ramp) | ✈️ Taip / ❌ Ne | 🔥 **Plazmos Degiklis** (`205`): priešas mirdamas sprogsta banga | 🌈 **Prizmės Švyturys** (`215`): degina iki 3 priešų vienu metu |
| 🎵 **„Dagilėlio“ Garso Bokštas** | `90` | Garsas (+15 % greičio aura) | ✈️ Taip / ❌ Ne | 🎶 **Choro Harmonija** (`205`): +30 % šaudymo greičio aura | 🔊 **Boso Smūgis** (`220`): apsvaigina (0.65s) ir atstumia atgal |
| 🛸 **Dronų Angaras** | `95` | Fizinė | ✈️ Taip / 👁️ **Taip** | 📡 **Žvalgas-Skeneris** (`200`): didelis radaras +20 % žalos | 🚀 **Raketinis Dronas** (`225`): sekimo raketos su sprogimu |
| 🤖 **Robotų-Vejapjovių Barakai** | `100` | Fizinė (tik žemė) | ❌ Ne / ❌ Ne | 🛡️ **Šarvuoti Sargai** (`220`): 3 robotai po 480 HP, 35 % šarvų | ⚡ **Elektros Pjovėjai** (`225`): aukštos įtampos aura aplinkiniams |
| 🫐 **Šilauogių Katapulta** | `105` | Fizinė (ploto žala, lėtina) | ❌ Ne / ❌ Ne | ❄️ **Arktinė Patranka** (`225`): kas 3-ias šūvis užšaldo 1.7s | 🫐 **Dviguba Svaidyklė** (`230`): iššauna 3 bombas vienu metu |
| 🔋 **Saulės Baterijų Stotis** | `85` | Ekonomika + Nuotolis (+12 %) | ✈️ Taip / ❌ Ne | 🏭 **10 kW Elektrinė** (`205`): +60 🪙 kas 6s ir +15 % nuotolio aura | 🌩️ **Super-Akumuliatorius** (`220`): kas 12s 420 žaibas į stipriausią |

### Visi 12 priešų tipų ir kontratakos

| Priešas | HP | Savybės ir imunitetai | Kaip įveikti (Kontrataka) |
|:---|---:|:---|:---|
| 🐌 Sodo Šliužas | 94 | Atsparus sulėtinimui | Naudok Saulės Lazerį arba Barakus |
| 🦔 Skubantis Ežys | 38 | Labai greitas (`132`) | Sustabdyk Barakais arba Katapulta |
| 🪲 Šarvuotas Vabalas | 124 | **70 % fizinių šarvų** | Būtinas Saulės Lazeris arba Garso Bokštas |
| 🪞 Veidrodinis Kristalas | 145 | **80 % energijos atsparumas** | Katapulta, Barakai arba Dronai (fizinė žala!) |
| 💚 Gamtos Gydytojas | 138 | Kas 3.5s gydo (+12 % HP, bosams +3 %) | Taikymas **„Stipriausias“** |
| 👤 Miško Šešėlis (Camo) | 68 | **Nematomas** be radaro | Būtinas Dronų Angaro radaras |
| 🐝 Širšių Būrys (Flying) | 66 | **Skrenda** virš kelio | Dronai, Saulės Lazeris arba Garso Bokštas |
| 🐾 Kurmis-Tunelininkas | 136 | Ties 50 % HP 2s paneria po žeme | Laikyk ugnį toliau trasoje |
| 🌿 Piktžolių Golemas | 245 | Mirdamas suskyla į 2 šliužus (`2 ❤️`) | Ploto žala (Katapulta / Plazma) |
| 👺 Triukšmo Goblinas | 124 | Slopina bokštelių greitį (`-25 %`) | Taikymas **„Stipriausias“** |
| 💥 Sprogstantis Vabalas | 102 | Mirdamas 2.2s sustabdo robotus-vejapjoves | Naikink iš tolo Katapulta / Lazeriu |
| 🦅 Kibernetinis Varnas | 118 | **Skrenda** + **70 % fizinių šarvų** (`2 ❤️`) | Saulės Lazeris arba Garso Bokštas |

### Visi 8 Zonos Bosai + 30 lygio Dvigubas Bosas

| Zona / Lygis | Bosas | HP | Šarvai / Atsparumai | Ypatingoji mechanika |
|:---:|:---|---:|:---|:---|
| Z1 / 3 lygis | 🐌 **Milžiniškas Šliužų Karalius** | 4 140 | 25 % šarvų | Ties 50 % HP gauna skydą, pagreitėja ir paleidžia šliužų būrį |
| Z2 / 6 lygis | ⛏️ **Geležinis Kurmis** | 5 040 | 60 % šarvų | Ties 50 % HP paneria ir išlenda toliau su kurmiais |
| Z3 / 9 lygis | 🌑 **Girios Šešėlių Valdovas** | 10 350 | 35 % šarvų, 25 % energ. | Tampa **nematomas** (būtini Dronai!), ties 50 % HP kviečia Gydytoją |
| Z4 / 12 lygis | 🎺 **Klaidingų Natų Baubas** | 9 900 | 40 % šarvų, 15 % energ. | Užtildo artimiausius bokštus (ties 50 % HP – net 2 bokštus 4 sek.) |
| Z5 / 15 lygis | 🤖 **Kibernetinis Mega-Bosukas** | 13 950 | 55 % šarvų, 15 % energ. | Atsinaujinantis skydas, ties 50 % HP – elitinis būrys |
| Z6 / 20 lygis | 🌿 **Pelkių Valdovas** | 11 700 | 35 % šarvų, 20 % energ. | Slepiasi rūke (*Camo*) ir kviečia Gamtos Gydytojus |
| Z7 / 25 lygis | 🪨 **Klinčių Kolosas** | 9 900 | **Kas 8s keičia skydą!** | Maino **75 % fizinių šarvų** ↔ **80 % veidrodžio** (derink Lazerį + Katapultą) |
| Z8 / 30 lygis (1) | 🦾 **Geležinis Mega-Titanas** | 4 230 | 65 % šarvų, 10 % energ. | Storas šarvas ir atsinaujinantis skydas – koncentruok Lazerius |
| Z8 / 30 lygis (2) | 👁️ **Šešėlių Architektas** | 4 140 | 55 % energ. atsparumas | Antrasis bosas 30 lygyje: tampa *Camo* ir užtildo bokštus – mušk Dronais ir Katapultomis |

### Žvaigždučių technologijų medis, Veterano režimas ir Išmanusis tobulinimas
- **7 technologijų medžio šakos** (už kampanijoje surinktas ⭐ žvaigždutes):
  1. ☀️ Saulės efektyvumas (`[2, 3, 5]` ⭐) – +10/+20/+30 % pradinio aukso;
  2. 🤖 Tvirtesni barakai (`[2, 4, 6]` ⭐) – +25/+45/+65 % vejapjovių HP;
  3. 🎵 Geresnė akustika (`[2, 4, 6]` ⭐) – +15/+25/+35 % Garso bokšto nuotolio;
  4. 🚁 Dronų turbina (`[2, 4, 6]` ⭐) – +20/+35/+50 % dronų greičio;
  5. ❤️ Avarinė baterija (`[3, 6]` ⭐) – +5 / +10 širdelių įprastame režime (iki 30 ❤️);
  6. 🔆 Lazerio lęšiai (`[4, 6, 8]` ⭐) – +10/+20/+30 % Lazerio žalos;
  7. 🫐 Sunkios šilauogės (`[4, 6, 8]` ⭐) – +10/+20/+30 % Katapultos sprogimo žalos.
- **💀 Veterano režimas:** atrakinamas perėjus lygį – tik **10 širdelių** (vietoje 20), priešai turi **×1.35 HP**, o už pergalę įrašomas Veterano medalis.
- **🧠 Išmanusis tobulinimas (`smart_upgrade`):** bokštelį galima patobulinti su nuolaida išsprendus neuždaromą užduotį (taimeris sustabdomas).
- **Edukaciniai vartai:** 3 uždaviniai prieš pradedant lygį (`requireGate`), 3 uždaviniai po pergalės/pralaimėjimo arba išėjimo. Aktyvios kovos metu įjungtas `setActiveGameplay(true)`.

---

## 5. ⚡ Antigravitacijos Pinbolas (`games/pinbolas/`)

### Tikslas ir valdymas
Itin aštrus top-down **2D arkadinis pinbolas** („Stern / Demon's Tilt“ stiliaus grafika su išmaniu `devicePixelRatio` iki `1.5×–2×` ryškumu, 9-argumentų `viewport blit` ir `32×32` LED švytėjimo *sprite*'ais be `shadowBlur` per `renderer.js` ir `art.js`): matinis juodas korpusas su poliruoto plieno kraštu ir ryškiomis apvaliomis šoninėmis LED lemputėmis, švaraus sluoksnio automatinis tikrų rastrinių iliustracijų kroviklis tiek 3 pagrindiniams stalams (`assets/playfield_<id>.webp`: optimizuoti `< 600 KB` `playfield_station.webp`, `playfield_workshop.webp`, `playfield_volcano.webp`), tiek visiems 6 slaptiems kambariams (`assets/secret_<roomId>.webp`: `800×1050`, `< 400 KB`: `secret_zero_g_reactor`, `secret_asteroid_shooter`, `secret_gear_vault`, `secret_train_tunnel`, `secret_coral_cave`, `secret_lava_minecarts`) – sėkmingai užkrovus `.webp`, `_boardCache` piešia tik iliustraciją (`imageSmoothingQuality = 'high'`) ir išorinį kabinos rėmą be jokių senų dubliuojančių vektorinių piešinių, o kol paveikslėlio nėra – naudojamas didelio kontrasto vektorinis fonas be klaidų konsolėje; skaidrios tonuotos akrilo rampos (`19–32 %` skaidrumas) su plonais plieno bėgiais, juodu/raudonu guminiu apvadu apvestos ryškios mentelės, brangakmenių stiliaus įdėklai (*Jewel Inserts*), 3D šešėliuoti bamperiai ir chromuotas kamuoliukas su 1.6 px tamsiu kontūru. Po apačia veikia sandarus **12× sub-step + swept CCD** fizikos variklis (`physics.js` su geležine `[wallLeft, laneLeft]` ribų apsauga, rampų `layer: 1` grįžimo saugikliais ir saugiais rampų išėjimais į *inlanes*), 3 pilnaspalviai stalai, 3 gyvi judantys stalo mechanizmai (`movingToys`), vienpusiai **Turbo Plazmos Greitintuvai (`boostPads`)**, patikima **3 smūgių / `4.0 s`** *slingshot* „ping-pong“ kilpos apsauga (`ny <= -0.74`, be klaidingų nusinulinimų nuo sienelių), 6 slapti kambariai (`800×1050` su sandariai uždarytomis šoninėmis kišenėmis po mentelėmis, **centriniu dugno energijos batutu `bounceFloor` (`x: 245–555`)** ir `0.12 s` imunitetu iš apačios bei nepersidengiančiu viršutiniu laikmačio baneriu) ir išsami partijos pabaigos suvestinė (rekordo ženkliukas, misijos `X/4`, slapti kambariai `X/2`, progreso juosta iki kito stalo).
- **Kompiuteris:** kairės mentelės `←` arba `A`; dešinės mentelės `→` arba `D`; paleidiklis (*Plunger*) `Space` arba `↓`; lengvas stalo krustelėjimas (*Nudge* su *Tilt* ribojimu) `↑` arba `Shift`. `.canvas-wrap` išnaudoja maksimalų vertikalų ekrano aukštį be aštraus kameros šokinėjimo.
- **Telefonas / kompaktiškas ekranas:** žaidimo metu viršuje paliekama tik 1 plona 40 px juostelė (`[← Meniu] [Stalas] [⏱] [🔊]`) ir 52 px DMD ekranas, o likusį ekrano aukštį užima pats pinbolo stalas; pasibaigus 20 min. limitui oranžinis įspėjimo baneris tvarkingai išlenda po šia 40 px juostele (`top: 44px`).

### 3 skirtingų geometrijų 3 aukštų stalai ir 6 unikalūs slapti kambariai

Kiekvienas stalas turi **2 skirtingus slaptus kambarius** (`🗝️ Slapti kambariai: 0/2`–`2/2`):
- **1-asis kambarys** atrakinamas vykdant **3-iąją stalo misiją** ir įkritus į ryškiai žaliai švytintį portalą (`+6 px` pagavimo spindulys, aiški DMD užuomina); visų stalų 2-oji misija reikalauja **2 sėkmingų rampų pravažiavimų** (su `vy < -185`, `vAlong > 180` ir `rampEntrySpeed >= 300` kilimo bei įvažiavimo centro pagalba).
- **2-asis kambarys** atrakinamas pataikius į gyvą judantį stalo „žaislą“ (`movingToys`: 🛸 NSO lėkštę, 🚂 Garvežį arba 🏴‍☠️ Piratų laivą) su **`90 s`** pakartotinio atrakinimo atvėsimu ir **progresiniu smūgių slenksčiu** toje pačioje partijoje: 1-ą kartą reikia **`3`**, 2-ą – **`5`**, 3-ią ir vėlesnius kartus – **`7`** smūgių.
- **Boso pergalės šventė ir ratų skaitiklis (`R2`, `R3`...):** įveikus 4-ąją misiją ir Stalo Bosą, fizika trumpam saugiai pristabdoma (kamuoliukai lieka užšaldyti savo vietose), ant visos lentos pasileidžia **2D Canvas žaibų ir fejerverkų šou** + pergalės fanfara (`playVictoryFanfare()`), iškyla šventinė kortelė su **`+25 000 tšk.`** premija ir mygtuku **`⚡ Tęsti į WIZARD MODE!`** (arba automatinis pratęsimas po **`4.5 s`**), padidinamas ratų skaitiklis (`missionManager.loop`: `1 → 2 → 3...`), o ant DMD ekrano visada aiškiai rodoma **`🏆 R2 • MISIJA 1/4`**.

| Stalas | Išmatavimai ir aukštai | Atrakinimas | Sudėtingumas | Unikalios mechanikos, judantis žaislas ir 4 Misijos + Bosas | 2 Slapti kambariai (Misijų / Žaislo 3×) |
|:---|:---|:---|:---:|:---|:---|
| 1. **Kosminė Stotis** (`station.js`) | **`880 × 1650`** (2 aukštų *Widebody* greitkelis) | Atrakintas iškart (`0` tšk.) | ★☆☆ Lengvas | **Išorinė 180° Kosminė Orbita** su 2 suktukais; **3 „Jet“ bamperių lizdas** dešinėje viršuje; **4 įstriži Reaktoriaus skydai** kairėje; V-formos **X-Hyper rampos** tiesiai į *inlanes*; **dešinė D3 mentelė** → kairė **3× Lock kapsulė** + 3 bankai; centrinis **Warp Ring** + vienpusis **Turbo Plazmos Greitintuvas (`boostPads`, `412, 1185`)** kylant į 2-ąjį aukštą (`+350 tšk.`, `vy < 180`) ir `+8 %` sustiprintos apatinės mentelės; **🛸 NSO lėkštė** (`+600`); 4) **Plazmos Reaktorius** (`245,265`) → *Wizard Mode* | 1) **⚡ Zero-G Reaktorius** (2 mentelės + mėnulio gravitacija `340` + magnetiniai impulsai + plazmos batutas, `+5 000`)<br>2) **☄️ Asteroidų Šaudykla** (*3× NSO*, `+6 000` už bangą, lazerio batutas) |
| 2. **Bubių Išradėjo Dirbtuvės** (`workshop.js`) | **`800 × 1880`** (kompaktiškas 3 aukštų bokštas) | `100 000` sukauptų taškų | ★★☆ Vidutinis | **B-U-B-I-A-I** viršutinės juostos + 2 viršutinės mentelės; kairysis **Kickback** + **Center Post** (15 s); **Įkalintas kamuoliukas** su varpu; Žalvario Krumpliaratis + 5 Teslos penkiakampis; greitasis suktukas ir 2 taikinių bankai; **🚂 Garvežys su 2 vagonėliais** (`+550`); 4) **Geležinis Golemas** (`372,325`) → *Wizard Mode* | 1) **⚙️ Krumpliaračių Seifas** (2 kamuoliukai + seifo batutas, `+5 000`)<br>2) **🚂 Garvežio Tunelis** (*3× Garvežys*, 2 buferio bamperiai + bėgių batutas, `+600 × combo`, Auksinis `+3 000`) |
| 3. **Ugnikalnio Lobių Sala** (`volcano.js`) | **`920 × 1780`** (Asimetrinis Salos Krateris) | `250 000` sukauptų taškų | ★★★ Meistras | **Kairysis 3 Tiki bamperių lizdas** + spiralės suktukas + **vienintelė viršutinė kairioji snaiperio mentelė (`165,565`)**; sustiprintos apatinės mentelės (`upSpeed: 29`, `restitution: 0.84`) į **2** rampas (*2/4*); įrėminta Lagūna su **4 Tiki kaukių taikinių siena**, **2 Tiki uolų atmuštuvais** ir **2 Lavos katapultomis**; **🏴‍☠️ Piratų laivas** (`+600`) ir **Judanti Skrynia** (`+350`); 4) **Ugnikalnio Krateris** dešinėje (`615,270`) → *Išsiveržimo 3× Multiball* | 1) **🐚 Koralų Urvas** (gyvesnis vanduo `fluidDrag: 0.22` + ×5 perlai + geizerio batutas, `+5 000`)<br>2) **⛏️ Lavos Kasyklos Vagonėliai** (*3× Piratų laivas*, tiltas + magmos burbulai `+400` + magmos batutas) |

### 5–10 klausimų „Galių Viktorina“ (`power-quiz.js`)
Paleidžiama įkritus į šviečiančią **⚡ Galių Viktorinos** angą. Partijos pradžioje veikia **`35 s`** apšilimo laikas, o po kiekvienos Viktorinos anga atvėsta **`120 s` (2 min.)** – tuo metu ant jos sukasi kompaktiškas `m:ss` (pvz., `1:45`) laikmatis ir lengvai prigesintas žiedas, o įkritęs kamuoliukas greitai iššaunamas atgal su **`+500 tšk.`** premija. Atidarius viktoriną taimeris **iškart sustabdomas** (`setTaskPaused(true, 'pinball_quiz')`).
- **Progresuojanti struktūra:**
  - Išsprendus **bent 4 iš 5** klausimų → atsirakina pasirinkta **1-ojo lygio Kamuoliuko Galia** arba mygtukas **„🔥 Tęsti iki 10 klausimų dėl Legendinio Super-Multiball!“**.
  - Pasiekus **bent 8 iš 10** teisingų → atrakinamas **Legendinis Vaivorykštės Super-Multiball**!
- **4 klausimų formatai:** skaičiaus/laikrodžio įvedimas klaviatūra, žodžio/palyginimo įrašymas (toleruojamos lietuviškos raidės), vizualinė/atitikimo užduotis, pasirinkimo variantai.

### 5 Kamuoliuko Galios, Daugiklių ir *Multiball* Balansas
- **Galios:** 🔥 Ugnies (`×2` taškai, `2×` žala Bosui per 4-ąją misiją, 35 s), 🧲 Magnetinis (traukia link aktyvių rampų, 35 s), ⚡ Žaibo (bamperio žaibas į 2 kaimynus, 35 s), 🛡️ Skydo (energijos barjeras tarp apatinių mentelių, 30 s), 🌈 **Vaivorykštės Super-Multiball** (iki 3 spalvotų kamuoliukų, `×3` taškai, 15 s automatinis *Ball Save*, 40 s).
- **Daugiklių, *Multiball* ir taškų balansas:** bazinis stalo daugiklis ribojamas **`×1..×5`** ir **atsistato į `×1`** praradus kamuoliuką, o bendras galutinis daugiklis (su *Fire* `×2` ar *Wizard/Rainbow* `×3`) negali viršyti **`×10`**; aikštelėje vienu metu leidžiama ne daugiau kaip **`MAX_ACTIVE_BALLS = 3`** su **`12 s`** atvėsimu (*cooldown*) tarp *Multiball* paleidimų; Boso 3 kamuoliukų *Multiball* aktyvuojamas **tik** 4-ojoje misijoje; Bosas, judantys žaislai ir Lobių skrynia turi **`0.35 s`** smūgių atvėsimą, o grįžtant iš slapto kambario atkuriamas tikslus ankstesnis kamuoliukų skaičius.
- **Atrakinami apvalkalai (už sukauptus bendrus taškus):** `⚪ Chromas` (`0`), `🟡 Auksas` (`60 000`), `💎 Kosminis Krištolas` (`180 000`), `🟣 Neoninis Plienas` (`350 000`).
- **TOP 5 ir kolekcija:** kiekvienam stalui ir profiliui saugomi TOP 5 rekordai bei ženkliukai (įvykdytos misijos `0–4`, rastas slaptas kambarys, įveiktas bosas).

### Edukaciniai vartai
- Paleidžiant stalą (`Pinbolo paleidimas`): **3 privalomi uždaviniai**.
- Pasibaigus 3 kamuoliukams arba išėjus į meniu po pirmo šūvio (`Rezultato įrašymas`): **3 privalomi uždaviniai**.
- Žaidimo metu įjungtas `setActiveGameplay(true)` (leidžiama ramiai užbaigti pradėtą kamuoliuką, jei pasibaigia 20 min.).

---

## 6. 🎓 Klausimynų ir sunkumo matrica

### 6.1. Bendrasis 1–4 klasių užduočių bankas (`shared/edu-bank.js` + `edu-g1.js` + `edu-g3.js`)
Vaiko aktyvi klasė (`1`–`4`) nustatoma modulyje `shared/profile-config.js` (numatyta: **Linas = 1 kl.**, **Lukas = 3 kl.**; bet kada perjungiama slaptame `/admin/` pultelyje). Modulinis **`edu-bank.js` V3** varikliukas palaiko:
- **120 klausimų antikartojimosi atmintį (`bosas_edu_history_v1`):** kiekvienam vaikui saugomi paskutinių 120 užduotų klausimų parašai, kad vaikas negalėtų išmokti atsakymų mintinai; atmintis automatiškai sukasi ratu arba išvaloma per `/admin/`.
- **Nulinį kategorijų dubliavimąsi:** kiekviename 3, 5, 8 ar 10 klausimų rinkinyje (`generateQuestionSet`) ta pati tema/kategorija nepasikartoja nė karto.
- **25 + 25 atskirų procedūrinių užduočių rūšių (kintantys skaičiai, sąlygos ir 16 SVG vizualų):**
  - **1 kl. (`edu-g1.js`, 25 rūšys Linui):** be primityvių `< 10` sumų — 2 veiksmų grandinės per 10, trūkstamas skaičius, reiškinių palyginimas, dvigubinimas ir pusė, dešimtys ir dviženkliai, skaičių kaimynai, lyginiai/nelyginiai, **SVG skaičių tiesė**, **SVG skaičių piramidė (3/6 langeliai)**, sekos (gale ir viduryje), **SVG svarstyklės** (ir 2 vienodų svarsčių), **SVG laikrodis** (pilnos/pusės) ir praėjęs laikas, savaitės dienos/mėnesiai, **SVG parduotuvė su grąža**, „Ar užteks pinigų?“, **SVG eurų monetos**, **SVG 6 figūros**, **SVG langelių tinklelis**, **SVG liniuotė** (nuo `1..4 cm`), 2 veiksmų tekstiniai ir palyginamieji uždaviniai, **SVG spalvoti raštai**, 80+ lietuvių k. klausimų (`sau-lė` = 2 sk.) ir 42+ gamtos/saugumo klausimų.
  - **3 kl. (`edu-g3.js`, 25 rūšys Lukui):** 2–3 veiksmų tvarka su skliaustais, sudėtinės lygtys, triženkliai su perėjimu, dalyba su liekana (ir praktinė), reiškinių palyginimas, dviženklio daugyba/dalyba mintinai, apvalinimas iki 10/100, kintančios ir daugybinės sekos, **SVG 3 aukštų piramidė**, **SVG daugiaveiksmės svarstyklės**, **SVG 24 val. laikrodis kas 5 min.**, praėjęs laikas per valandą, kalendorius/savaitės, **SVG perimetras**, **SVG plotas ir L figūros**, **SVG kampai ir simetrijos ašys**, vienetai (`m↔cm`, `km↔m`, `kg↔g`, `val.↔min.`), **SVG trupmenos** ir `1/k` dalis, **SVG stulpelinė diagrama**, 2–3 veiksmų ekonomika, **SVG vieneto kaina**, greitis/kelias/laikas, **SVG kompasas**, 78+ lietuvių k. klausimų (nosinės, priebalsių supanašėjimas, kalbos dalys, sinonimai/antonimai) ir 46+ gamtos/geografijos klausimų.
- **Tėčio nustatymai (`bosas_edu_config_v1`):** kiekvienam vaikui per `/admin/` pasirenkamas sudėtingumas (**Standartinis** arba **Sustiprintas** su didesniu 2 veiksmų matematikos svoriu) ir įjungiamos/išjungiamos atskiros temos.

#### 5 interaktyvūs užduočių formatai (`shared/edu-gate.js` ir Pinbolas)
1. **Pasirinkimas (`choice`)** — 2×2 kortelės su raidėmis `A`/`B`/`C`/`D`.
2. **Įrašomas skaičius (`number`)** — švytintis įvedimo langas su integruota skaičių klaviatūra (`0–9`, `⌫`) ir fizinės klaviatūros palaikymu.
3. **Palyginimas (`compare`)** — kairė ir dešinė reiškinių kortelės su mygtukais `<`, `=`, `>`.
4. **Tiesa / Melas (`truefalse`)** — dvi ryškios kortelės `✅ TIESA` / `❌ MELAS`.
5. **Trūkstama raidė (`letter`)** — išskirtas žodis su trūkstamos raidės langeliu ir raidžių kaladėlėmis (su griežta lietuviškų nosinių ir ilgųjų raidžių patikra).

#### 1–4 klasių temų aprėptis

| Klasė | Matematika ir logika (~70 %) | Ekonomika, lietuvių kalba ir gamta (~30 %) |
|:---:|:---|:---|
| **1 kl.** | Sudėtis ir atimtis per dešimtį iki 20 (su skaičių tiese), dešimtys/vienetai, lyginis/nelyginis, palyginimai `< = >`, laikrodis (val./pusval.), svarstyklės, figūros, skaičių sekos ir „kas netinka“. | Eurų monetos ir banknotai, 2 prekių kaina, grąža iš 10/20 €, kas brangiau/pigiau, poreikis vs. noras; trūkstamos raidės (`letter`), skiemenys, antonimai, `. ? !`; gamta, magnetas, skęsta/plūduriuoja, 112. |
| **2 kl.** | Sudėtis ir atimtis iki 100, pradinė daugyba (2–5), palyginimai iki 100, laikrodis kas 15 min., ilgio vienetai, sekos. | Pirkinių suma, grąža iš 20/50 €, taupymas; 2 kl. rašyba (`e/ė`, `ie`, `u/ū`, `-ynas`); vandens būsenos ir augalų dalys. |
| **3 kl.** | Daugyba/dalyba iki 100, dalyba su liekana, skliaustai, triženkliai iki 1000, vienetai (`km/m`), perimetras/plotas (SVG), trupmenos (SVG), **stulpelinė diagrama (SVG)**, 24 val. laikrodis, kompasas (SVG). | Pirkinių krepšelis su nuolaida, **vieneto kainos palyginimas** (pakuotė vs. 1 vnt.), taupymo planas pagal savaites; **26+ nosinių (`ą, ę, į, ų`) ir ilgųjų (`ė, y, ū`) raidžių žodžiai**, kalbos dalys; Saulės sistema, laidininkai/izoliatoriai, fotosintezė, Lietuvos upės/miestai, skaitmeninis saugumas. |
| **4 kl.** | Skaičiai iki 10 000, daugyba iš dviženklio, procentų įvadas (`50 % / 25 %`), palyginimai, diagramos, augančių žingsnių sekos. | Procentinės nuolaidos (`50 % / 25 %`), atsakingas šeimos biudžetas; 4 kl. rašybos taisyklės (`ąžuolas`, `sąmonė`, `išgręžti`); atsinaujinanti energija, šviesa vs. garsas, Europos geografija. |

---

## 7. 🛡️ Slaptasis tėčio valdymo pultelis (`/admin/`)

Adresu `https://bosas.eu/admin/` (nuorodos iš portalo nėra, kad nematytų vaikai) pasiekiamas slaptažodžiu apsaugotas tėčio pultelis:
- **Prisijungimas:** vartotojas `tomas`, pirmą kartą susikuriamas slaptažodis (saugoma tik su druska maišyta SHA-256 maiša `bosas_admin_auth_v1`).
- **7 skiltys:** `🎮 Žaidimų žinynas`, `📊 Statistika ir klaidos` (KPI, tikslumas pagal dalyką, Top 5 silpniausios temos, 80 paskutinių klaidų žurnalas iš `bosas_edu_stats_v1`), `🧠 Klausimų studija` (kiekvieno vaiko **Standartinio / Sustiprinto** sudėtingumo jungiklis, kategorijų įjungimas/išjungimas, 120 klausimų atminties skaitiklis/valymas, 25+25 kategorijų lentelė su dalykų filtru ir **„🔍 Rodyti 5 pavyzdžius“**, 10 mišrių klausimų ir 8 Pinbolo klausimų gyva patikra), `⏱️ Įrenginio kontrolė` (taimerio keitimas, skolos nuėmimas, **vaiko klasės perjungimas 1–4 kl.** ir JSON atsarginės kopijos eksportas/importas), `📐 Pinbolo brėžiniai (PNG)` (visų 3 stalų ir 6 slaptų kambarių 1:1 tikslaus dydžio PNG brėžinių iš gyvo `PinballRenderer` su 100 px tinkleliu, objektų etiketėmis ir varnele **„Tik švarus brėžinio karkasas (AI generavimui)“** atsisiuntimas bei tikslių koordinačių JSON kopijavimas iliustracijų generavimui į `/games/pinbolas/assets/`), `📖 Dokumentacija` (`MANUAL.md` ir `ARCHITECTURE.md`), `🛠️ Atkūrimas` (`RESTORE.md`).

### 6.2. Žaidimų vidinės viktorinos
- **Skaičių Karalystė (`games/math-rpg/js/mathEngine.js`):** „Shuffle Bag“ su 28 šablonais 1 klasei ir 28 šablonais 3 klasei (įtraukiant romėniškus skaitmenis, apvalinimą, magiškus kvadratus 3 kl.).
- **Bulių Kautynių Lenktynės (`games/lenktynes/math.js`):** `PitStopMath` mechaniko iššūkis su 5 tipais (`missing_equation`, `mul_div`, `two_step`, `word_problem`, `compare`).
- **Bubių Tvirtovė (`games/gynyba/js/edu_tasks.js`):** interaktyvūs uždaviniai *Išmaniajam tobulinimui*.
- **Antigravitacijos Pinbolas (`games/pinbolas/js/power-quiz.js`):** 5–10 klausimų progresuojanti Galių Viktorina, **tiesiogiai sujungta su bendruoju `shared/edu-bank.js`** (120 klausimų atmintis, nulinis temų dubliavimasis, `/admin/` nustatymai, skaičių klaviatūra + interaktyvios kortelės + lietuviškos formatų etiketės).
