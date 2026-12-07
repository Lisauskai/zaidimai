# 🔄 `bosas.eu` Atkūrimo (*Disaster Recovery*) ir Paleidimo Planas

Ši instrukcija skirta tam atvejui, jei sugestų kompiuteris, tektų pakeisti domeną ar talpinimą, arba reikėtų perkelti vaikų pasiekimus į naują naršyklę/įrenginį.

> ⚠️ **Saugumo pastaba:** Šiame dokumente sąmoningai **nėra** jokių slaptų API raktų, slaptažodžių ar žetonų (*tokens*), nes jis saugomas viešoje Git repozitorijoje.

---

## 1. Projekto atkūrimas iš GitHub arba NAS atsarginės kopijos

### A. Iš GitHub repozitorijos (greičiausias būdas)
1. Įsidiekite **Git** ir **Node.js** (testuota su Node v22 LTS).
2. Klonuokite repozitoriją į pasirinktą aplanką:
   ```powershell
   git clone https://github.com/Lisauskai/zaidimai.git "C:\Nauji projektai\1 projektas"
   cd "C:\Nauji projektai\1 projektas"
   ```

### B. Iš vietinės NAS atsarginės kopijos (jei GitHub nepasiekiamas)
1. Nukopijuokite visą projekto aplanką (`index.html`, `style.css`, `CNAME`, `shared/`, `games/`, `docs/`) į naują darbo katalogą.
2. Jei reikia susieti su nauja GitHub repozitorija:
   ```powershell
   git init -b main
   git remote add origin https://github.com/<VARTOTOJAS>/<NAUJA_REPOZITORIJA>.git
   git add .
   git commit -m "Restore bosas.eu portal from backup"
   git push -u origin main
   ```

---

## 2. GitHub Pages sukonfigūravimas (`CNAME`)

Projektas yra grynai statinis (HTML + CSS + ES moduliai), todėl jam nereikia jokių *build* žingsnių ar serverinės dalies:
1. GitHub repozitorijoje atidarykite **Settings → Pages**.
2. Skiltyje **Build and deployment** pasirinkite:
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` / `/ (root)` → spauskite **Save**.
3. Patikrinkite, ar šakniniame aplanke yra failas [`CNAME`](./CNAME), kuriame įrašyta tiksliai:
   ```text
   bosas.eu
   ```
4. Po kelių minučių lauke **Custom domain** turėtų atsirasti `bosas.eu`, o GitHub automatiškai išduos Let's Encrypt sertifikatą. Pažymėkite **Enforce HTTPS**.

---

## 3. Cloudflare DNS nustatymai (`bosas.eu`)

Prisijungę prie Cloudflare valdymo pulto (skiltis **DNS → Records**):

| Tipas | Vardas (*Name*) | Turinys (*Content*) | Proxy būsena | Pastaba |
|:---|:---|:---|:---|:---|
| `A` | `@` (`bosas.eu`) | `185.199.108.153` | DNS only (pilkas) arba Proxied | GitHub Pages IP #1 |
| `A` | `@` (`bosas.eu`) | `185.199.109.153` | DNS only (pilkas) arba Proxied | GitHub Pages IP #2 |
| `A` | `@` (`bosas.eu`) | `185.199.110.153` | DNS only (pilkas) arba Proxied | GitHub Pages IP #3 |
| `A` | `@` (`bosas.eu`) | `185.199.111.153` | DNS only (pilkas) arba Proxied | GitHub Pages IP #4 |
| `CNAME` | `www` | `lisauskai.github.io` | DNS only / Proxied | Nukreipimas iš `www.bosas.eu` |

> **SSL/TLS rekomendacija:** Cloudflare skiltyje **SSL/TLS → Overview** nustatykite režimą **Full** arba **Full (strict)** (tik įsitikinus, kad GitHub Pages jau sugeneravo HTTPS sertifikatą). Naudojant *Flexible*, gali kilti begalinių peradresavimų ciklas (*Too many redirects*), kai GitHub pusėje įjungtas *Enforce HTTPS*.

Jei norite atkurti automatinį API publikavimą:
- **GitHub Personal Access Token:** sugeneruokite GitHub *Settings → Developer settings → Personal access tokens* (su `repo` teisėmis).
- **Cloudflare API Token:** sugeneruokite Cloudflare *My Profile → API Tokens* (šablonas *Edit zone DNS* konkrečiai `bosas.eu` / `bubiai.eu` zonai).

---

## 4. Lokalaus serverio paleidimas ir kodo patikra

1. Paleiskite statinį HTTP serverį (kad veiktų ES moduliai):
   ```powershell
   npx serve .
   # ARBA
   python -m http.server 8080
   ```
2. Prieš publikuodami pakeitimus patikrinkite JS sintaksę su Node.js (be naršyklės paleidimo):
   ```powershell
   Get-ChildItem -Recurse -Filter *.js | ForEach-Object { node --check $_.FullName; if ($LASTEXITCODE -ne 0) { exit 1 } }
   ```

---

## 5. Vaikų progreso atsarginė kopija ir atkūrimas (`localStorage`)

Kadangi žaidimai nenaudoja serverinės duomenų bazės, visas Lino ir Luko progresas saugomas konkrečios naršyklės `localStorage`.

### Eksportas (išsaugojimas į failą prieš valant naršyklę ar keičiant kompiuterį)
Atidarykite `https://bosas.eu` naršyklėje, paspauskite `F12` → **Console**, įklijuokite ir paleiskite:

```javascript
(() => {
  const keys = Object.keys(localStorage).filter(
    (k) =>
      k.startsWith('bosas_') ||
      k.startsWith('skaiciu_karalyste_') ||
      k.startsWith('lenktynes_') ||
      k.startsWith('proto_lab_') ||
      k === 'gynyba_save_v1' ||
      k === 'pinbolas_save_v1'
  );
  const backup = {};
  for (const k of keys) backup[k] = localStorage.getItem(k);
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `bosas_eu_backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
})();
```

### Importas (atkūrimas naujame įrenginyje)
Atidarykite `https://bosas.eu`, paspauskite `F12` → **Console**, įstatykite išsaugoto JSON failo turinį vietoje `{...}` ir paleiskite:

```javascript
(() => {
  const backup = /* ĮKLIJUOKITE JSON TURINĮ ČIA */ {};
  for (const [k, v] of Object.entries(backup)) {
    if (typeof v === 'string') localStorage.setItem(k, v);
  }
  location.reload();
})();
```

### Tėvų slaptažodžio ir taimerio keitimas
- Tėvų laiko pratęsimo (+10 min.) slaptažodis yra konstantoje `PARENT_PASSWORD` faile [`shared/playtime-timer.js`](./shared/playtime-timer.js). Norėdami jį pakeisti, redaguokite šią konstantą ir atnaujinkite `?v=` versiją pagal [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) taisykles.
- Jei reikia greitai išvalyti vien užstrigusią uždavinių skolą konkrečioje naršyklėje, konsolėje galima įvykdyti `localStorage.removeItem('bosas_edu_debt_v1')`.

---

## 6. Lokalių AI agento taisyklių (`AGENTS.md`) atkūrimas

Failas `AGENTS.md` yra sąmoningai įtrauktas į [`.gitignore`](./.gitignore) (`agents.md` taisyklė), kad slapti žetonai niekada nepatektų į GitHub. Atkuriant aplinką naujame kompiuteryje, susikurkite `AGENTS.md` šakniniame aplanke pagal šį šabloną ir įrašykite savo naujus žetonus:

```markdown
# Projekto taisyklės ir API raktai

## Konfigūracija
* **GitHub Token:** <GITHUB_TOKEN>
* **Cloudflare API Token:** <CLOUDFLARE_API_TOKEN>
* **GitHub Vartotojas:** Lisauskai
* **Pagrindinis domenas:** bosas.eu
```

Sukūrę failą, visada patikrinkite, ar Git jį ignoruoja:
```powershell
git check-ignore -v AGENTS.md
```
