import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });
  const { name } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Naam verplicht' });
  const db = getDb();
  db.prepare('UPDATE users SET name=? WHERE id=?').run(name.trim(), user.id);
  res.json({ ok: true });
}
