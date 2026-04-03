import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';
const bcrypt = require('bcryptjs');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });
  const { current, password } = req.body;
  if (!current || !password) return res.status(400).json({ error: 'Vul alle velden in' });
  if (password.length < 6) return res.status(400).json({ error: 'Minimaal 6 tekens' });

  const db = getDb();
  const dbUser = db.prepare('SELECT password_hash FROM users WHERE id=?').get(user.id);
  const valid = await bcrypt.compare(current, dbUser.password_hash);
  if (!valid) return res.status(401).json({ error: 'Huidig wachtwoord onjuist' });

  const hash = await bcrypt.hash(password, 10);
  db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hash, user.id);
  res.json({ ok: true });
}
