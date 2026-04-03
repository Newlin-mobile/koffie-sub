import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });
  const { street, postal_code, city, phone } = req.body;
  if (!street || !postal_code || !city) return res.status(400).json({ error: 'Straat, postcode en plaats verplicht' });
  const db = getDb();
  const existing = db.prepare('SELECT id FROM addresses WHERE user_id=?').get(user.id);
  if (existing) {
    db.prepare('UPDATE addresses SET street=?, postal_code=?, city=?, phone=? WHERE user_id=?').run(street, postal_code, city, phone || null, user.id);
  } else {
    db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?,?,?,?,?)').run(user.id, street, postal_code, city, phone || null);
  }
  res.json({ ok: true });
}
