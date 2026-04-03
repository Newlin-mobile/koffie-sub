import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

export default async function handler(req, res) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return res.status(401).json({ error: 'Niet geautoriseerd' });

  const db = getDb();

  if (req.method === 'GET') {
    const products = db.prepare('SELECT * FROM products ORDER BY sort_order, id').all();
    return res.json(products);
  }

  if (req.method === 'POST') {
    const { name, description, price_cents, sort_order, amount_label } = req.body;
    if (!name || !price_cents) return res.status(400).json({ error: 'Naam en prijs verplicht' });
    const result = db.prepare('INSERT INTO products (name, description, price_cents, sort_order, amount_label) VALUES (?,?,?,?,?)').run(name, description || '', Math.round(price_cents * 100), sort_order || 0, amount_label || '');
    return res.json({ ok: true, id: result.lastInsertRowid });
  }

  if (req.method === 'PUT') {
    const { id, name, description, price_cents, is_active, sort_order, amount_label } = req.body;
    if (!id) return res.status(400).json({ error: 'ID verplicht' });
    db.prepare('UPDATE products SET name=?, description=?, price_cents=?, is_active=?, sort_order=?, amount_label=? WHERE id=?')
      .run(name, description || '', Math.round(price_cents * 100), is_active ? 1 : 0, sort_order || 0, amount_label || '', id);
    return res.json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const { id } = req.body;
    db.prepare('UPDATE products SET is_active=0 WHERE id=?').run(id);
    return res.json({ ok: true });
  }

  res.status(405).end();
}
