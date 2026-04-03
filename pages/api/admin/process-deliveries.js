import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

function getNextDate(frequency) {
  const d = new Date();
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else if (frequency === 'biweekly') d.setDate(d.getDate() + 14);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().split('T')[0];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Niet geautoriseerd' });

  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  const todayDeliveries = db.prepare(`
    SELECT d.id, d.subscription_id, s.frequency
    FROM deliveries d
    JOIN subscriptions s ON s.id = d.subscription_id
    WHERE d.delivery_date = ? AND d.status = 'pending' AND s.status = 'active'
  `).all(today);

  for (const del of todayDeliveries) {
    const nextDate = getNextDate(del.frequency);
    db.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?, ?, 'pending')").run(del.subscription_id, nextDate);
    db.prepare("UPDATE subscriptions SET next_delivery_date=? WHERE id=?").run(nextDate, del.subscription_id);
    db.prepare("UPDATE deliveries SET status='delivered', delivered_at=datetime('now') WHERE id=?").run(del.id);
  }

  res.json({ ok: true, processed: todayDeliveries.length });
}
