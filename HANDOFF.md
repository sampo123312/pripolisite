# Ravintola Pripoli — Tekninen käsikirja (Handoff)

> **Päivitetty:** 25.5.2026  
> **Asiakas:** Hocus Pocus Meal Oy, Ravintola Pripoli  
> **Yhteyshenkilö kehitys:** sampo.x.mikkonen@gmail.com

---

## 1. Järjestelmäarkkitehtuuri

```
┌─────────────────────────────────────────────────────────┐
│  Pääsivu (Express + React/Babel)       :3000            │
│  E:\claude projects\New folder\                         │
│    server.js          ← Node/Express API + staattinen   │
│    index.html         ← Sivuston runko                  │
│    app.jsx            ← React-juurikomponentti          │
│    data.jsx           ← Sisältödata (menu, tilat jne.)  │
│    styles.css         ← CSS custom properties           │
│    components.css     ← Kaikki komponenttityylit        │
│    components/        ← React-komponentit (JSX)         │
│    tweaks-panel.jsx   ← Design-tweaks UI                │
└─────────────────────────────────────────────────────────┘
         │
         │  /api/chat    → Groq AI (asiakaschatbot)
         │  /api/rfq     → Nodemailer (tarjouspyyntösähköposti)
         │  /api/booking → Nodemailer (lounasvaraus sähköposti)
         │  /api/menu/current → Supabase (julkaistu viikkomenu)
         ▼
┌─────────────────────────────────────────────────────────┐
│  Admin-paneeli (Next.js 14 App Router)  :3001           │
│  E:\claude projects\New folder\admin\                   │
│    app/               ← Next.js App Router              │
│    app/api/chat/      ← Groq AI (admin AI-avustaja)     │
│    app/api/menu/apply/← Menumuutosten tallennus         │
│    lib/supabase/      ← Supabase-clientit               │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│  Supabase (PostgreSQL + Auth)                           │
│  Projekti: dddlqptdqscfopblwpxu.supabase.co            │
│  Taulut: weekly_menus, menu_days, menu_items,           │
│          item_allergens, chatbot_logs                   │
└─────────────────────────────────────────────────────────┘
```

---

## 2. Palvelinten käynnistys

### Pääsivu (portti 3000)

```powershell
cd "E:\claude projects\New folder"
node server.js
```

Sivu aukeaa: http://localhost:3000

### Admin-paneeli (portti 3001)

```powershell
cd "E:\claude projects\New folder\admin"
npm run dev
```

Admin aukeaa: http://localhost:3001

### Jos portit ovat varattuna

```powershell
# Tarkista mitkä prosessit käyttävät portteja
Get-NetTCPConnection -LocalPort 3000,3001 | Select-Object LocalPort,OwningProcess
# Tapa prosessi (korvaa PID oikealla numerolla)
Stop-Process -Id <PID> -Force
```

---

## 3. Ympäristömuuttujat

### Pääsivu: `E:\claude projects\New folder\.env`

```env
GROQ_API_KEY=gsk_...your_groq_key_here...
PORT=3000
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=<katso tiedostosta — EI julkaista selaimelle>
EMAIL_USER=makelakonsta5@gmail.com
EMAIL_PASS=<Gmail App Password — 16 merkkiä>   ← TÄYTÄ TÄMÄ
EMAIL_TO=makelakonsta5@gmail.com               ← Vaihda omistajan sähköpostiin sopimuksen jälkeen
```

### Admin: `E:\claude projects\New folder\admin\.env.local`

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key — turvallinen julkaista>
SUPABASE_SERVICE_ROLE_KEY=<service role key — EI julkaista selaimelle>
GROQ_API_KEY=gsk_...your_groq_key_here...
```

---

## 4. Gmail App Password -asetus (sähköposti ei toimi ennen tätä)

1. Kirjaudu Google-tilille: makelakonsta5@gmail.com
2. **Google Account → Security → 2-Step Verification** — varmista että päällä
3. **Google Account → Security → App Passwords**
4. Luo uusi: Anna nimeksi "Pripoli"
5. Kopioi 16-merkkinen salasana (muoto: xxxx xxxx xxxx xxxx)
6. Avaa `.env` ja aseta: `EMAIL_PASS=xxxxxxxxxxxxxxxx` (ilman välilyöntejä)
7. Käynnistä `node server.js` uudelleen

---

## 5. Admin-kirjautuminen

URL: http://localhost:3001 (tai tuotannossa: admin.ravintolapripoli.fi tms.)

Kirjautumistiedot ovat Supabase Auth -käyttäjätiliä varten. Luo tunnukset:
- Mene: https://supabase.com/dashboard/project/dddlqptdqscfopblwpxu/auth/users
- Klikkaa **Add user** → anna sähköposti + salasana
- Kirjaudu admin-paneeliin näillä tunnuksilla

---

## 6. Viikkoruokalistan hallinta (Admin-paneeli)

### AI-avustajalla (suositeltava tapa)

Kirjaudu admin-paneeliin → sivupalkin "AI-avustaja"

Esimerkkikomentoja:
```
Lisää maanantain keitto: Lohikeitto (G, L)
Lisää tiistain pääruoka: Kana-pasta L
Aseta perjantain jälkiruoka: Pannacotta ja marjat
Julkaise tämän viikon menu
```

AI tulkitsee komennon → näyttää yhteenvedon → klikkaa **Hyväksy** → tallentuu Supabaseen.

### Manuaalisesti

Mene admin-paneelin "Viikkomenu"-välilehdelle → valitse viikko → lisää/muokkaa ruokalajeja.

### Tärkeää julkaisemisesta

- Menu **täytyy julkaista** (`Julkaise tämän viikon menu`) jotta se näkyy verkkosivulla
- Julkaisematon tai tyhjä menu → sivusto näyttää: *"Kuluvan viikon lounaslista julkaistaan pian"*
- Chatbot ei hallusinoi ruokia kun menua ei ole julkaistu (palvelinpuolen suojaus)

---

## 7. Calendly-linkin vaihto

Kun sopimus omistajan kanssa on valmis, vaihda ajanvarauslinkki kahdessa paikassa:

**Tiedosto 1:** `E:\claude projects\New folder\components\chatbot.jsx` — rivi 3:
```javascript
const CALENDLY_URL = 'https://calendly.com/OMISTAJAN_LINKKI';
```

**Tiedosto 2:** `E:\claude projects\New folder\components\booking.jsx` — rivi ~3:
```javascript
const CALENDLY_URL = 'https://calendly.com/OMISTAJAN_LINKKI';
```

Nykyinen väliaikainen linkki: `https://calendly.com/makelakonsta5/30min`

---

## 8. Ravintolan yhteystiedot (sivustolla näkyvät)

| Kenttä | Arvo |
|--------|------|
| Ravintola | Ravintola Pripoli |
| Osoite | Tiedepuisto 4K, 28600 Pori |
| Puhelin | 044 239 3547 |
| Sähköposti | ravintola@ravintolapripoli.fi |
| Aukiolo | Ma–Pe 7:30–14:30 (Lounas 10:30–13:30) |
| Tapahtumat | Eerika Pouttu, 050 567 1732, eerika.pouttu@pori.fi |
| Y-tunnus | 3489057-4 (Hocus Pocus Meal Oy) |
| Omistaja | Katja Viitala |

---

## 9. Supabase-tietokanta

**Projekti-URL:** https://supabase.com/dashboard/project/dddlqptdqscfopblwpxu

### Taulut

| Taulu | Tarkoitus |
|-------|-----------|
| `weekly_menus` | Viikoittaiset menukehykset (week_start, published) |
| `menu_days` | Päiväkohtaiset rivit (menu_id, day_of_week 1–5, date) |
| `menu_items` | Yksittäiset ruoat (type: soup/main/dessert, name, sort_order) |
| `item_allergens` | Allergeenimerkinnät (item_id, code: G/L/M/VE/VEG) |
| `chatbot_logs` | Admin AI -avustajan lokikirja (prompt, parsed_action, confirmed) |

### RLS (Row Level Security)

- `weekly_menus`, `menu_days`, `menu_items`, `item_allergens`: julkinen lukuoikeus published-menuille
- Kirjoitusoikeus vaatii service role -avaimen (vain palvelimella)
- `chatbot_logs`: vain authenticated käyttäjä

---

## 10. Kolmannen osapuolen palvelut

| Palvelu | Käyttötarkoitus | Hallinta |
|---------|-----------------|----------|
| **Groq** (groq.com) | AI-chatbot + admin AI-avustaja | groq.com/keys |
| **Supabase** | Tietokanta + Auth | supabase.com/dashboard |
| **Calendly** | Ajanvarauswidget | calendly.com |
| **Google Fonts** | Cormorant Garamond, Manrope, JetBrains Mono | automaattinen |
| **Unsplash** | Kuvapankki CDN | ei hallintaa tarvita |
| **Gmail SMTP** | Sähköpostit (RFQ + varaukset) | Google Account |

---

## 11. Tietoturva-muistilista

- [ ] `SUPABASE_SERVICE_ROLE_KEY` on **vain** `.env` ja `admin/.env.local` — ei koskaan `NEXT_PUBLIC_*`-muuttujiin
- [ ] Gmail App Password tallennettu `.env`-tiedostoon (ei koodiin)
- [ ] `.env` ja `admin/.env.local` lisätty `.gitignore`-tiedostoon ennen GitHubiin vientiä
- [ ] Admin-paneeli suojattu Supabase Auth -kirjautumisella
- [ ] Rate limiting käytössä: `/api/chat` 60/min, `/api/rfq` 5/min

---

## 12. Tunnetut rajoitukset

1. **Sähköposti ei toimi** ennen kuin Gmail App Password on asetettu `.env`-tiedostoon
2. **Calendly-linkki** on väliaikainen — vaihda omistajan linkiksi ennen julkaisua
3. **Chatbot token-raja**: 3000 tokenia per selainistunto (sessioraja nollautuu sivun päivityksellä)
4. **Admin-paneeli** ei ole tuotantovalmisteisesti suojattu (HTTPS, domain-rajoitukset) — tarvitaan ennen julkaisua
5. **Google Maps -upotus** vaatii tuotannossa Google Maps API -avaimen jos liikennettä on paljon

---

## 13. Tuotantoon vienti (checklist)

- [ ] Osta domain (esim. ravintolapripoli.fi)
- [ ] Konfiguroi hosting (VPS tai Vercel + Railway tai render.com)
- [ ] Aseta HTTPS (Let's Encrypt tai Cloudflare)
- [ ] Vaihda `EMAIL_TO` omistajan sähköpostiin
- [ ] Vaihda Calendly-linkki omistajan linkkiin
- [ ] Aseta oikeat ympäristömuuttujat tuotantopalvelimelle
- [ ] Tarkista Supabase RLS-säännöt
- [ ] Testaa sähköpostilähetys tuotantoympäristössä
- [ ] Google Search Console -käyttöönotto

---

## 14. Kehitysympäristö

- **OS:** Windows 10
- **Node:** tarkista `node --version` (suositus: 18+)
- **Package manager:** npm
- **Shell:** PowerShell

```powershell
# Asenna riippuvuudet (pääsivu)
cd "E:\claude projects\New folder"
npm install

# Asenna riippuvuudet (admin)
cd "E:\claude projects\New folder\admin"
npm install
```

---

*Luotu: 25.5.2026 | Tekijä: Claude (Anthropic) + Sampo Mikkonen*
