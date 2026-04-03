# Sprint 1 — Mario's Koffie Platform

Werk de volgende 4 tickets af in /root/projects/koffie-sub. Na elke ticket: rebuild + pm2 restart.

---

## TICKET 1: Dynamisch productbeheer

### Database
Voeg toe aan `lib/db.js` (in initSchema):
```sql
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  is_active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
```

### Seed producten in scripts/seed.js (append, don't remove existing):
```js
// Seed products (skip if already exist)
try {
  db.prepare("INSERT INTO products (name, description, price_cents, is_active, sort_order) VALUES (?,?,?,?,?)").run("Mario's Huismixen", "3 soorten koffie gecombineerd, geselecteerd voor een perfecte balans. Ideaal om te ontdekken welke koffie jou het beste past.", 2500, 1, 1);
  db.prepare("INSERT INTO products (name, description, price_cents, is_active, sort_order) VALUES (?,?,?,?,?)").run("Pure Landen", "Single origin koffiebonen uit 3 verschillende landen. Proef het verschil tussen Colombia, Ethiopië en Indonesië.", 3000, 1, 2);
  console.log('✅ Producten geseed');
} catch(e) { console.log('⚠️ Producten al aanwezig'); }

// Seed settings
try {
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?,?)").run("shipping_costs_cents", "495");
  db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?,?)").run("free_delivery_radius_km", "5");
  console.log('✅ Settings geseed');
} catch(e) {}
```

### pages/admin/products.js — Admin productbeheer pagina
Maak een volledige Next.js page voor /admin/products:
- Tabel met alle producten (naam, beschrijving, prijs, actief/inactief, sorteervolgorde)
- Knop "Toevoegen" → inline form of modal
- Per product: bewerken (naam, beschrijving, prijs), activeren/deactiveren
- Formulier validatie: naam verplicht, prijs > 0
- Auth check: alleen admin

### pages/api/admin/products.js — CRUD API
- GET: alle producten ophalen
- POST: nieuw product aanmaken
- PUT: product bijwerken (body: { id, name, description, price_cents, is_active })
- DELETE: product deactiveren (soft delete: is_active = 0)

### pages/admin/settings.js — Admin instellingen
Simpele pagina /admin/settings:
- Veld: Verzendkosten (€ invoer, sla op als cents)
- Veld: Gratis bezorging straal (km)
- Opslaan knop
- Auth check: alleen admin

### pages/api/admin/settings.js
- GET: alle settings ophalen
- POST: setting opslaan (body: { key, value })

### Update pages/subscribe.js
- Laad producten dynamisch via getServerSideProps: `db.prepare("SELECT * FROM products WHERE is_active=1 ORDER BY sort_order").all()`
- Laad verzendkosten: `db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get()?.value || 495`
- Stap 1: render producten dynamisch (niet hardcoded)
- Stap 3: toon verzendkosten dynamisch

### Update pages/index.js
- Laad producten via getServerSideProps
- Producten sectie dynamisch renderen

### Link in Nav admin menu naar /admin/products en /admin/settings

---

## TICKET 2: Automatische leveringsdatums

### lib/deliveries.js — Nieuwe utility file
```js
const { getDb } = require('./db');

function getNextDate(frequency, fromDate = new Date()) {
  const d = new Date(fromDate);
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else if (frequency === 'biweekly') d.setDate(d.getDate() + 14);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().split('T')[0];
}

function processDailyDeliveries() {
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];
  
  // Markeer leveringen van vandaag als 'delivered' (alleen local method)
  const todayDeliveries = db.prepare(`
    SELECT d.id, d.subscription_id, s.frequency, s.delivery_method
    FROM deliveries d
    JOIN subscriptions s ON s.id = d.subscription_id
    WHERE d.delivery_date = ? AND d.status = 'pending' AND s.status = 'active'
  `).all(today);
  
  for (const del of todayDeliveries) {
    // Maak volgende levering aan
    const nextDate = getNextDate(del.frequency);
    db.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?, ?, 'pending')")
      .run(del.subscription_id, nextDate);
    // Update next_delivery_date op subscription
    db.prepare("UPDATE subscriptions SET next_delivery_date=? WHERE id=?")
      .run(nextDate, del.subscription_id);
  }
  
  return todayDeliveries.length;
}

module.exports = { processDailyDeliveries, getNextDate };
```

### scripts/process-deliveries.js
Script dat dagelijks gerund wordt:
```js
const { processDailyDeliveries } = require('../lib/deliveries');
const count = processDailyDeliveries();
console.log(`Processed ${count} deliveries`);
process.exit(0);
```

### API endpoint pages/api/admin/process-deliveries.js
- POST only, admin auth
- Roept processDailyDeliveries() aan
- Geeft terug hoeveel leveringen verwerkt

### Admin dashboard: knop "Verwerk leveringen vandaag"
Op /admin voeg toe: een knop die POST /api/admin/process-deliveries aanroept.
Toon bevestiging: "X leveringen verwerkt"

---

## TICKET 3: Bezorging afvinken persistent

### Update pages/admin/deliveries.js
Checkboxes moeten nu persistent zijn:
- Bij toggle: fetch POST /api/admin/delivery/mark-done of /api/admin/delivery/mark-pending
- State laden via getServerSideProps (welke deliveries zijn al delivered vandaag)

### pages/api/admin/delivery/[action].js (of aparte files)
- POST /api/admin/delivery/mark-done: body { deliveryId } → UPDATE deliveries SET status='delivered', delivered_at=NOW() WHERE id=?
- POST /api/admin/delivery/mark-pending: body { deliveryId } → UPDATE deliveries SET status='pending', delivered_at=NULL WHERE id=?

Update getServerSideProps in deliveries.js om ook deliveries op te halen en delivery status te tonen.

---

## TICKET 4: Demo data cleanup script

### scripts/cleanup-demo.js
Script dat alle demo/seed data verwijdert voor go-live:
```js
// Verwijder demo klanten (behoudt mario@marioskoffie.nl)
// Verwijder subscriptions, addresses, deliveries van demo users
// Verwijder demo@koffie.nl en alle *@example.nl accounts
// Print samenvatting van wat verwijderd is
```

Voeg ook toe aan package.json scripts:
```json
"cleanup-demo": "node scripts/cleanup-demo.js",
"process-deliveries": "node scripts/process-deliveries.js"
```

---

## Navigatie updates

Update components/Nav.js admin links:
```
Admin menu:
- Dashboard → /admin
- Bezorglijst → /admin/deliveries  
- Route → /admin/route
- Klanten → /admin/customers
- Producten → /admin/products  ← nieuw
- Instellingen → /admin/settings  ← nieuw
```

---

## Na elke ticket: rebuild

Na alle wijzigingen:
1. `node scripts/seed.js` (voor nieuwe tables/data)
2. `node node_modules/next/dist/bin/next build`
3. `pm2 restart koffie-abonnement`
4. Test: curl http://localhost:3012

Wanneer alles klaar is:
`openclaw system event --text "Done: Sprint 1 compleet — producten dynamisch, verzendkosten instelbaar, leveringsdatums auto, persistent afvinken, demo cleanup script" --mode now`
