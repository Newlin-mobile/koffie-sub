import { getDb } from '../../../lib/db';
import { createToken } from '../../../lib/auth';
const bcrypt = require('bcryptjs');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email en wachtwoord verplicht' });

  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (!user) return res.status(401).json({ error: 'Onbekend e-mailadres' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Onjuist wachtwoord' });

  const token = await createToken({ id: user.id, email: user.email, name: user.name, role: user.role });

  res.setHeader('Set-Cookie', `koffie_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  res.json({ ok: true, role: user.role });
}
