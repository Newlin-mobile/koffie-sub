import { getDb } from '../../../lib/db';
import { createCustomer, createFirstPayment } from '../../../lib/mollie';
const crypto = require('crypto');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const {
    cart, items_json, coffee_type,
    frequency, delivery_method,
    name, email, password,
    street, postal_code, city, phone,
    price_cents: cartPriceCents,
  } = req.body;

  // Validate required fields
  if (!frequency || !delivery_method || !name || !email || !password || !street || !postal_code || !city) {
    return res.status(400).json({ error: 'Vul alle verplichte velden in' });
  }
  if (password.length < 8) return res.status(400).json({ error: 'Wachtwoord minimaal 8 tekens' });

  const db = getDb();

  // Check if email already exists
  const existing = db.prepare('SELECT id FROM users WHERE email=?').get(email.toLowerCase().trim());
  if (existing) return res.status(400).json({ error: 'Dit e-mailadres is al in gebruik' });

  const shippingRow = db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shipping_costs_cents = delivery_method === 'shipping' ? parseInt(shippingRow?.value || '495') : 0;

  // Calculate price from cart or single product
  let product_price_cents = 0;
  let primary_product = null;
  let items_label = '';

  if (cart && Object.keys(cart).length > 0) {
    // Multi-product cart
    const productIds = Object.keys(cart).map(Number);
    for (const pid of productIds) {
      const p = db.prepare('SELECT * FROM products WHERE id=? AND is_active=1').get(pid);
      if (!p) return res.status(400).json({ error: `Onbekend product: ${pid}` });
      product_price_cents += p.price_cents * (cart[pid] || 1);
      if (!primary_product) primary_product = p;
    }
    items_label = productIds.map(pid => {
      const p = db.prepare('SELECT name FROM products WHERE id=?').get(pid);
      return `${cart[pid]}× ${p?.name || pid}`;
    }).join(', ');
  } else if (coffee_type) {
    // Single product (backwards compat)
    const product = db.prepare('SELECT * FROM products WHERE id=? AND is_active=1').get(parseInt(coffee_type));
    if (!product) return res.status(400).json({ error: 'Onbekend product' });
    primary_product = product;
    product_price_cents = product.price_cents;
    items_label = product.name;
  } else {
    return res.status(400).json({ error: 'Selecteer minimaal één product' });
  }

  const total_cents = product_price_cents + shipping_costs_cents;

  // Create Mollie customer
  const mollieCustomer = await createCustomer(name, email.toLowerCase().trim());

  // Store pending subscription
  const token = crypto.randomBytes(16).toString('hex');
  const pendingData = {
    ...req.body,
    mollie_customer_id: mollieCustomer.id,
    product_name: items_label,
    coffee_type: coffee_type || (primary_product ? String(primary_product.id) : 'mixed'),
    items_json: items_json || (cart ? JSON.stringify(cart) : null),
    price_cents: product_price_cents,
    shipping_costs_cents,
  };

  db.prepare('INSERT INTO pending_subscriptions (token, data) VALUES (?,?)').run(token, JSON.stringify(pendingData));

  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'https://abonnementen.marioskoffie.nl';

  const payment = await createFirstPayment({
    customerId: mollieCustomer.id,
    amount: total_cents,
    description: `Mario's Koffie — ${items_label} (eerste betaling)`,
    redirectUrl: `${BASE_URL}/payment/return?token=${token}`,
    webhookUrl: `${BASE_URL}/api/payment/webhook`,
    metadata: { token, email: email.toLowerCase().trim() },
  });

  db.prepare('UPDATE pending_subscriptions SET mollie_payment_id=? WHERE token=?').run(payment.id, token);

  res.json({ checkoutUrl: payment._links.checkout.href });
}
