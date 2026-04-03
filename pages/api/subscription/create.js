import { getDb } from '../../../lib/db';
import { createToken } from '../../../lib/auth';
const bcrypt = require('bcryptjs');

function nextDeliveryDate(frequency) {
  const d = new Date();
  if (frequency === 'weekly') d.setDate(d.getDate() + 7);
  else if (frequency === 'biweekly') d.setDate(d.getDate() + 14);
  else d.setMonth(d.getMonth() + 1);
  return d.toISOString().split('T')[0];
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { coffee_type, frequency, delivery_method, delivery_day, name, email, password, street, postal_code, city, phone } = req.body;

  if (!coffee_type || !frequency || !delivery_method || !name || !email || !password || !street || !postal_code || !city) {
    return res.status(400).json({ error: 'Vul alle verplichte velden in' });
  }
  if (delivery_method === 'local' && !delivery_day) {
    return res.status(400).json({ error: 'Kies een voorkeursbezorgdag' });
  }
  if (password.length < 6) return res.status(400).json({ error: 'Wachtwoord minimaal 6 tekens' });

  const db = getDb();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase().trim());
  if (existing) return res.status(400).json({ error: 'Dit e-mailadres is al in gebruik' });

  // Get price from products table (coffee_type is now product id)
  const db2 = getDb();
  const product = db2.prepare('SELECT * FROM products WHERE id=? AND is_active=1').get(parseInt(coffee_type));
  const price_cents = product ? product.price_cents : 2500;
  const shippingRow = db2.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shipping_costs_cents = delivery_method === 'shipping' ? parseInt(shippingRow?.value || '495') : 0;

  const hash = await bcrypt.hash(password, 10);

  const insertUser = db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)');
  const { lastInsertRowid: userId } = insertUser.run(email.toLowerCase().trim(), hash, name, 'customer');

  db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?, ?, ?, ?, ?)').run(userId, street, postal_code, city, phone || null);

  db.prepare(`INSERT INTO subscriptions 
    (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents, next_delivery_date) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(userId, product?.name || coffee_type, 1500, frequency, delivery_method, delivery_day || null, price_cents, shipping_costs_cents, nextDeliveryDate(frequency));

  const token = await createToken({ id: userId, email: email.toLowerCase().trim(), name, role: 'customer' });
  res.setHeader('Set-Cookie', `koffie_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
  res.json({ ok: true });
}
