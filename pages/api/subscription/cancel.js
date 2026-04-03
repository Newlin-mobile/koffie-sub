import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });

  const db = getDb();
  const { subscription_id } = req.body;

  if (user.role === 'admin' && subscription_id) {
    // Admin: zegt specifiek abonnement op
    db.prepare("UPDATE subscriptions SET status='cancelled' WHERE id=? AND status IN ('active','paused')").run(subscription_id);
  } else {
    // Klant: zegt eigen abonnement op
    db.prepare("UPDATE subscriptions SET status='cancelled' WHERE user_id=? AND status IN ('active','paused')").run(user.id);
  }

  res.json({ ok: true });
}
