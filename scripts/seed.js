const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'koffie.db'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT DEFAULT 'customer',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    street TEXT NOT NULL,
    postal_code TEXT NOT NULL,
    city TEXT NOT NULL,
    phone TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS subscriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    coffee_type TEXT NOT NULL,
    amount_grams INTEGER NOT NULL,
    frequency TEXT NOT NULL,
    delivery_method TEXT DEFAULT 'local',
    delivery_day TEXT,
    price_cents INTEGER NOT NULL,
    shipping_costs_cents INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    next_delivery_date TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS deliveries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subscription_id INTEGER NOT NULL,
    delivery_date TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    delivered_at DATETIME,
    notes TEXT,
    FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
  );
`);

function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

const customers = [
  { name: 'Jan de Vries',   email: 'jan@example.nl',   street: 'Stationsstraat 12',  postal: '7722 GA', city: 'Dalfsen', phone: '06-11223344', type: 'huismixen',   freq: 'weekly',    method: 'local',    day: 'ma', status: 'active',    next: addDays(3)  },
  { name: 'Els Bakker',     email: 'els@example.nl',   street: 'Achter de Hoven 5',  postal: '7722 JN', city: 'Dalfsen', phone: '06-22334455', type: 'pure_landen', freq: 'biweekly',  method: 'local',    day: 'wo', status: 'active',    next: addDays(7)  },
  { name: 'Piet Jansen',    email: 'piet@example.nl',  street: 'Koesteeg 23',        postal: '7722 KC', city: 'Dalfsen', phone: '06-33445566', type: 'huismixen',   freq: 'monthly',   method: 'local',    day: 'vr', status: 'active',    next: addDays(14) },
  { name: 'Maria Smit',     email: 'maria@example.nl', street: 'Holthuisweg 8',      postal: '7726 RA', city: 'Dalfsen', phone: '06-44556677', type: 'pure_landen', freq: 'weekly',    method: 'local',    day: 'di', status: 'active',    next: addDays(5)  },
  { name: 'Henk van Dam',   email: 'henk@example.nl',  street: 'Raadhuisstraat 34',  postal: '7722 AB', city: 'Dalfsen', phone: '06-55667788', type: 'huismixen',   freq: 'biweekly',  method: 'local',    day: 'do', status: 'active',    next: addDays(10) },
  { name: 'Anita Kroeze',   email: 'anita@example.nl', street: 'Rondweg 7',          postal: '7721 BG', city: 'Dalfsen', phone: '06-66778899', type: 'pure_landen', freq: 'monthly',   method: 'shipping', day: null, status: 'active',    next: addDays(20) },
  { name: 'Sandra de Wit',  email: 'sandra@example.nl',street: 'Molenstraat 12',     postal: '7784 AB', city: 'Gramsbergen', phone: '06-77112233', type: 'huismixen', freq: 'weekly',  method: 'shipping', day: null, status: 'active',    next: addDays(6)  },
  { name: 'Kees Mulder',    email: 'kees@example.nl',  street: 'Wilhelminastraat 15',postal: '7722 DE', city: 'Dalfsen', phone: '06-77889900', type: 'huismixen',   freq: 'weekly',    method: 'local',    day: 'ma', status: 'paused',    next: null        },
  { name: 'Truus Visser',   email: 'truus@example.nl', street: 'Markt 3',            postal: '7722 HG', city: 'Dalfsen', phone: '06-88990011', type: 'pure_landen', freq: 'biweekly',  method: 'local',    day: 'wo', status: 'cancelled', next: null        },
];

// Admin
const adminHash = bcrypt.hashSync('Mario2026!', 10);
try {
  const r = db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)').run('mario@marioskoffie.nl', adminHash, 'Mario', 'admin');
  db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?, ?, ?, ?, ?)').run(r.lastInsertRowid, 'Kerkstraat 1', '7722 AA', 'Dalfsen', '06-00112233');
  console.log('✅ Admin: mario@marioskoffie.nl / Mario2026!');
} catch { console.log('⚠️  Admin al aanwezig'); }

// Demo klant
const demoHash = bcrypt.hashSync('Demo2026!', 10);
try {
  const r = db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)').run('demo@koffie.nl', demoHash, 'Demo Klant', 'customer');
  db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?, ?, ?, ?, ?)').run(r.lastInsertRowid, 'Demostraat 1', '7722 GA', 'Dalfsen', '06-99887766');
  db.prepare(`INSERT INTO subscriptions (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents, status, next_delivery_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(r.lastInsertRowid, 'huismixen', 1500, 'weekly', 'local', 'do', 2500, 0, 'active', addDays(4));
  console.log('✅ Demo klant: demo@koffie.nl / Demo2026!');
} catch { console.log('⚠️  Demo klant al aanwezig'); }

// Klanten
for (const c of customers) {
  try {
    const hash = bcrypt.hashSync('Test2026!', 10);
    const r = db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)').run(c.email, hash, c.name, 'customer');
    db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?, ?, ?, ?, ?)').run(r.lastInsertRowid, c.street, c.postal, c.city, c.phone);
    const sub = db.prepare(`INSERT INTO subscriptions (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents, status, next_delivery_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      r.lastInsertRowid, c.type, 1500, c.freq, c.method, c.day,
      c.type === 'huismixen' ? 2500 : 3000,
      c.method === 'shipping' ? 495 : 0,
      c.status, c.next
    );
    if (c.status === 'active' && c.next) {
      db.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?, ?, 'pending')").run(sub.lastInsertRowid, c.next);
    }
    console.log(`✅ ${c.name}`);
  } catch(e) { console.log(`⚠️  ${c.name}: ${e.message}`); }
}

console.log('\n🎉 Seed klaar!');
db.close();
