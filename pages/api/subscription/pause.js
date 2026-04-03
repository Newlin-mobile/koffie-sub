import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });

  const db = getDb();
  const { subscription_id } = req.body;

  if (user.role === 'admin' && subscription_id) {
    // Admin: pauzeert specifiek abonnement op ID
    db.prepare("UPDATE subscriptions SET status='paused' WHERE id=? AND status='active'").run(subscription_id);
  } else {
    // Klant: pauzeert eigen abonnement
    db.prepare("UPDATE subscriptions SET status='paused' WHERE user_id=? AND status='active'").run(user.id);
  }

  res.json({ ok: true });
}
