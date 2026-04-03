import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Niet geautoriseerd' });

  const db = getDb();

  if (req.method === 'GET') {
    const rows = db.prepare('SELECT * FROM settings').all();
    const settings = Object.fromEntries(rows.map(r => [r.key, r.value]));
    return res.json(settings);
  }

  if (req.method === 'POST') {
    const { key, value } = req.body;
    if (!key) return res.status(400).json({ error: 'Key verplicht' });
    db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?,?)').run(key, String(value));
    return res.json({ ok: true });
  }

  res.status(405).end();
}
