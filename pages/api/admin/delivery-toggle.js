import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Niet geautoriseerd' });

  const { subscriptionId, done } = req.body;
  const db = getDb();
  const today = new Date().toISOString().split('T')[0];

  if (done) {
    db.prepare("UPDATE deliveries SET status='delivered', delivered_at=datetime('now') WHERE subscription_id=? AND delivery_date=?").run(subscriptionId, today);
  } else {
    db.prepare("UPDATE deliveries SET status='pending', delivered_at=NULL WHERE subscription_id=? AND delivery_date=?").run(subscriptionId, today);
  }

  res.json({ ok: true });
}
