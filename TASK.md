# Koffie Abonnement Platform — Mario's Koffie

## Doel
Bouw een volledig werkende Next.js applicatie voor Mario's Koffie (koffiebranderij in Dalfsen).
Klanten kunnen abonnementen afsluiten voor verse koffiebonen, Mario beheert bezorgingen.

## Over Mario's Koffie (echte content van Lisa)
- Naam: Mario's Koffie
- Kleinschalige koffiebranderij in Dalfsen
- Mario is gecertificeerd koffiebrander (SCA Roasting Intermediate)
- **USP's:** Slow roast, elektrisch branden (schoner), zonnepanelen (duurzaam)
- Niet verbrand → koffie wordt niet bitter

## Producten
- **Mario's Huismixen** — 3x500g = €25,- (probeer alle mixen)
- **Pure Landen** — 3x500g = €30,- (single origin koffie)

## Tech Stack
- **Framework:** Next.js 14 (pages router, NIET app router)
- **Database:** SQLite via better-sqlite3
- **Auth:** jose JWT (cookies)
- **Betalingen:** Mollie mockup (button → success message, geen echte integratie)
- **Port:** 3012
- **Styling:** Tailwind CSS, Mobile-first

## Design
- Primary: #6B4423 (koffie bruin)
- Accent: #D4A574 (latte beige)
- Background: #FAF8F5 (cream)
- Warm, ambachtelijk, toegankelijk

## Database Schema (SQLite)

### users
```sql
id INTEGER PRIMARY KEY AUTOINCREMENT,
email TEXT UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
name TEXT NOT NULL,
role TEXT DEFAULT 'customer', -- 'customer' | 'admin'
created_at DATETIME DEFAULT CURRENT_TIMESTAMP
```

### addresses
```sql
id INTEGER PRIMARY KEY AUTOINCREMENT,
user_id INTEGER NOT NULL,
street TEXT NOT NULL,
postal_code TEXT NOT NULL,
city TEXT NOT NULL,
phone TEXT,
FOREIGN KEY (user_id) REFERENCES users(id)
```

### subscriptions
```sql
id INTEGER PRIMARY KEY AUTOINCREMENT,
user_id INTEGER NOT NULL,
coffee_type TEXT NOT NULL, -- 'huismixen' | 'pure_landen'
amount_grams INTEGER NOT NULL, -- 500 | 1000 | 1500 (= 3x500)
frequency TEXT NOT NULL, -- 'weekly' | 'biweekly' | 'monthly'
delivery_day TEXT NOT NULL, -- 'ma' | 'di' | 'wo' | 'do' | 'vr' | 'za'
price_cents INTEGER NOT NULL,
status TEXT DEFAULT 'active', -- 'active' | 'paused' | 'cancelled'
next_delivery_date TEXT,
mollie_mandate_id TEXT,
created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
FOREIGN KEY (user_id) REFERENCES users(id)
```

### deliveries
```sql
id INTEGER PRIMARY KEY AUTOINCREMENT,
subscription_id INTEGER NOT NULL,
delivery_date TEXT NOT NULL,
status TEXT DEFAULT 'pending', -- 'pending' | 'delivered'
delivered_at DATETIME,
notes TEXT,
FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
```

## Pagina's

### Publiek
- `/` — Landing page met echte content over Mario's Koffie
- `/subscribe` — Aanmelding flow (koffeetype, hoeveelheid, frequentie, adres, account aanmaken)
- `/login` — Inloggen

### Klant (na login)
- `/dashboard` — Mijn abonnement overzicht (type, frequentie, volgende levering, status)
- `/dashboard/subscription` — Abonnement beheren (pauzeren, opzeggen, wijzigen)

### Admin (Mario)
- `/admin` — Dashboard met stats (actieve abonnementen, inkomsten/mnd, leveringen deze week)
- `/admin/deliveries` — Bezorglijst voor komende periode (print-vriendelijk! — grote tekst, simpele layout)
- `/admin/route` — Google Maps embed met alle adressen voor morgen/vandaag
- `/admin/customers` — Klanten overzicht

## API Routes

### Auth
- `POST /api/auth/login` — login, zet JWT cookie
- `POST /api/auth/register` — registreer, maak account
- `POST /api/auth/logout` — verwijder cookie

### Klant
- `GET /api/subscription` — ophalen eigen abonnement
- `POST /api/subscription/pause` — pauzeren
- `POST /api/subscription/cancel` — opzeggen
- `POST /api/subscription/create` — nieuw abonnement aanmaken

### Admin
- `GET /api/admin/stats` — statistieken
- `GET /api/admin/deliveries` — leveringslijst (met datum filter)
- `GET /api/admin/customers` — klanten lijst
- `POST /api/admin/delivery/mark-done` — aflevering markeren als bezorgd

## Demo Data (seed script)

Maak een `scripts/seed.js` die de database vult met:

**Admin account:**
- mario@marioskoffie.nl / Mario2026! (role: admin)

**Test klant:**
- demo@koffie.nl / Demo2026! (role: customer)

**5-8 Dalfsen klanten (actief, 1 gepauzeerd, 1 cancelled):**
1. Jan de Vries, Stationsstraat 12, 7722 GA Dalfsen, 06-11223344
2. Els Bakker, Achter de Hoven 5, 7722 JN Dalfsen, 06-22334455
3. Piet Jansen, Koesteeg 23, 7722 KC Dalfsen, 06-33445566
4. Maria Smit, Holthuisweg 8, 7726 RA Dalfsen, 06-44556677
5. Henk van Dam, Raadhuisstraat 34, 7722 AB Dalfsen, 06-55667788
6. Anita Kroeze, Rondweg 7, 7721 BG Dalfsen, 06-66778899
7. Kees Mulder, Wilhelminastraat 15, 7722 DE Dalfsen, 06-77889900 (gepauzeerd)
8. Truus Visser, Markt 3, 7722 HG Dalfsen, 06-88990011 (cancelled)

Verschillende abonnementen (mix van huismixen/pure_landen, wekelijks/tweewekelijks/maandelijks).

## Landing Page Content (gebruik dit letterlijk!)

### Hero
Headline: "Verse koffiebonen, bezorgd aan huis in Dalfsen"
Subline: "Ambachtelijk slow roast, gecertificeerd gebrand, rechtstreeks van de brander naar jou"

### Over Mario's Koffie
Mario's Koffie is een kleinschalige koffiebranderij in Dalfsen. Mario is gecertificeerd koffiebrander (Roasting Intermediate van The Specialty Coffee Association) en roostert de koffiebonen volgens het slow roast principe op een elektrische koffiebrander.

Elektrisch branden komt de smaak van de koffiebonen ten goede, omdat dit een schonere manier van verwarmen is. Daarnaast komt de energie hiervoor van de zonnepanelen om de productie zo duurzaam mogelijk te maken.

Mario neemt de tijd om de koffiebonen mooi, gelijkmatig te roosteren (slow roast) en verbrand ze niet. Hierdoor komt de smaak zo volledig mogelijk naar voren en wordt de koffie niet bitter.

### Producten sectie
**Mario's Huismixen** — €25,- voor 3x500g
3 soorten koffie gecombineerd, geselecteerd voor een perfecte balans. Ideaal om te ontdekken welke koffie jou het beste past.

**Pure Landen** — €30,- voor 3x500g
Single origin koffiebonen uit 3 verschillende landen. Proef het verschil tussen Colombia, Ethiopië en Indonesië.

### Hoe het werkt (3 stappen)
1. **Kies je koffie** — Huismixen of Pure Landen, in jouw gewenste hoeveelheid
2. **Kies je frequentie** — Wekelijks, tweewekelijks of maandelijks
3. **Mario bezorgt** — Rechtstreeks bij jou thuis in Dalfsen

### USP's (als iconen/cards)
- ☕ Slow Roast — Maximale smaak, nooit verbrand
- ⚡ Elektrisch gebrand — Schoner proces, betere kwaliteit
- ☀️ Zonnepanelen — Duurzame energiebron
- 🏠 Bezorging in Dalfsen — Mario brengt het persoonlijk
- 🎓 SCA Gecertificeerd — Professional koffiebrander

## Bestellingen / Prijzen

| Type | Hoeveelheid | Prijs | Frequentie |
|------|-------------|-------|------------|
| Huismixen | 3x500g (1.5kg) | €25 | wekelijks/tweewekelijks/maandelijks |
| Pure Landen | 3x500g (1.5kg) | €30 | wekelijks/tweewekelijks/maandelijks |

## Admin Bezorglijst — KRITIEK

De `/admin/deliveries` pagina moet:
- Print-vriendelijk zijn (grote tekst, weinig kleur, simpele layout)
- `@media print` CSS met verborgen buttons/nav
- Per bezorging: naam, adres, telefoon, product, hoeveelheid
- Sorteerbaar op bezorgdag/datum
- "Afgeleverd" checkbox naast elk adres
- Knop: "Print bezorglijst"

## Google Maps Route (/admin/route)

Gebruik een Google Maps iframe embed met de echte Dalfsen adressen als waypoints.
URL patroon:
```
https://www.google.com/maps/embed/v1/directions?key=AIzaSyD-9tSrke72PouQMnMX-a7eZSW0jkFMBWY&origin=Dalfsen&destination=Dalfsen&waypoints=Stationsstraat+12+Dalfsen|Achter+de+Hoven+5+Dalfsen|Koesteeg+23+Dalfsen|Holthuisweg+8+Dalfsen|Raadhuisstraat+34+Dalfsen&mode=driving
```
(Gebruik een gratis embed key of de bovenstaande public demo key)

## Setup instructies

1. Initialiseer Next.js project: `npx create-next-app@14 . --typescript=false --tailwind --eslint=false --src-dir=false --app=false --import-alias="@/*" --use-npm`
2. Installeer: `npm install better-sqlite3 jose bcryptjs`
3. Maak `lib/db.js` met SQLite initialisatie en schema migration
4. Maak alle pagina's en API routes
5. Maak `scripts/seed.js` voor demo data
6. Maak `ecosystem.config.js` voor pm2 op port 3012
7. Bouw: `npm run build`
8. Seed: `node scripts/seed.js`
9. Start via pm2

## PM2 Config (ecosystem.config.js)
```javascript
module.exports = {
  apps: [{
    name: 'koffie-abonnement',
    script: 'node_modules/.bin/next',
    args: 'start -p 3012',
    cwd: '/root/projects/koffie-sub',
    env: {
      NODE_ENV: 'production',
      PORT: 3012,
      JWT_SECRET: 'koffie-jwt-secret-mario-2026'
    }
  }]
}
```

## Na completion
Run: `openclaw system event --text "Done: Koffie abonnement platform gebouwd op port 3012, klaar voor Apache config" --mode now`
