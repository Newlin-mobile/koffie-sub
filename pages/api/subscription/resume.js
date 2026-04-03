import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });

  const db = getDb();
  const { subscription_id } = req.body;

  if (user.role === 'admin' && subscription_id) {
    db.prepare("UPDATE subscriptions SET status='active' WHERE id=? AND status='paused'").run(subscription_id);
  } else {
    db.prepare("UPDATE subscriptions SET status='active' WHERE user_id=? AND status='paused'").run(user.id);
  }

  res.json({ ok: true });
}
