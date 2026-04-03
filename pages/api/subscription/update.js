import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const user = await getUser(req);
  if (!user) return res.status(401).json({ error: 'Niet ingelogd' });

  const { coffee_type, frequency, delivery_method, delivery_day } = req.body;
  if (!coffee_type || !frequency || !delivery_method) return res.status(400).json({ error: 'Vul alle velden in' });
  if (delivery_method === 'local' && !delivery_day) return res.status(400).json({ error: 'Kies een bezorgdag' });

  const db = getDb();
  const product = db.prepare('SELECT * FROM products WHERE id=? AND is_active=1').get(parseInt(coffee_type));
  if (!product) return res.status(400).json({ error: 'Onbekend product' });

  const shippingRow = db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shipping_costs_cents = delivery_method === 'shipping' ? parseInt(shippingRow?.value || '495') : 0;

  db.prepare(`UPDATE subscriptions SET 
    coffee_type=?, frequency=?, delivery_method=?, delivery_day=?,
    price_cents=?, shipping_costs_cents=?
    WHERE user_id=? AND status='active'`
  ).run(product.name, frequency, delivery_method, delivery_day || null, product.price_cents, shipping_costs_cents, user.id);

  res.json({ ok: true });
}
