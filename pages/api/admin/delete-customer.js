import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'DELETE') return res.status(405).end();
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Niet geautoriseerd' });

  const { customer_id } = req.body;
  if (!customer_id) return res.status(400).json({ error: 'customer_id verplicht' });

  // Verwijder de admin niet
  const target = getDb().prepare('SELECT role FROM users WHERE id=?').get(customer_id);
  if (!target) return res.status(404).json({ error: 'Klant niet gevonden' });
  if (target.role === 'admin') return res.status(403).json({ error: 'Admin kan niet verwijderd worden' });

  const db = getDb();
  // Cascade: deliveries → subscriptions → addresses → pending_subscriptions → user
  db.prepare('DELETE FROM deliveries WHERE subscription_id IN (SELECT id FROM subscriptions WHERE user_id=?)').run(customer_id);
  db.prepare('DELETE FROM subscriptions WHERE user_id=?').run(customer_id);
  db.prepare('DELETE FROM addresses WHERE user_id=?').run(customer_id);
  db.prepare('DELETE FROM pending_subscriptions WHERE data LIKE ?').run(`%"email"%`); // best effort
  db.prepare('DELETE FROM users WHERE id=? AND role != "admin"').run(customer_id);

  res.json({ ok: true });
}
