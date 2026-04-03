const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'koffie.db'));

console.log('🧹 Demo data cleanup voor Mario\'s Koffie\n');

// Demo e-mails om te verwijderen (NIET mario@marioskoffie.nl)
const demoEmails = [
  'demo@koffie.nl',
  'jan@example.nl', 'els@example.nl', 'piet@example.nl', 'maria@example.nl',
  'henk@example.nl', 'anita@example.nl', 'sandra@example.nl',
  'kees@example.nl', 'truus@example.nl',
];

let totalRemoved = 0;

for (const email of demoEmails) {
  const user = db.prepare('SELECT id, name FROM users WHERE email=?').get(email);
  if (!user) continue;

  // Verwijder deliveries
  const subs = db.prepare('SELECT id FROM subscriptions WHERE user_id=?').all(user.id);
  for (const sub of subs) {
    const d = db.prepare('DELETE FROM deliveries WHERE subscription_id=?').run(sub.id);
    if (d.changes) console.log(`  🗑️  ${d.changes} leveringen van ${user.name}`);
  }

  // Verwijder subscriptions
  const s = db.prepare('DELETE FROM subscriptions WHERE user_id=?').run(user.id);
  if (s.changes) console.log(`  🗑️  Abonnement van ${user.name}`);

  // Verwijder adres
  db.prepare('DELETE FROM addresses WHERE user_id=?').run(user.id);

  // Verwijder user
  db.prepare('DELETE FROM users WHERE id=?').run(user.id);
  console.log(`✅ ${user.name} (${email}) verwijderd`);
  totalRemoved++;
}

if (totalRemoved === 0) {
  console.log('ℹ️  Geen demo data gevonden (al opgeschoond?)');
} else {
  console.log(`\n🎉 ${totalRemoved} demo gebruikers verwijderd`);
}

// Bevestig mario account
const mario = db.prepare("SELECT id, email, role FROM users WHERE email='mario@marioskoffie.nl'").get();
console.log(`\n✅ Admin account bewaard: ${mario?.email} (${mario?.role})`);

db.close();
