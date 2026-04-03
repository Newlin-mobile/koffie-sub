import { getDb } from '../../../lib/db';
import { getPayment, getMandates } from '../../../lib/mollie';
const bcrypt = require('bcryptjs');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { id: paymentId } = req.body;
  if (!paymentId) return res.status(400).end();

  try {
    const payment = await getPayment(paymentId);
    const db = getDb();

    // Find pending subscription by payment id
    const pending = db.prepare('SELECT * FROM pending_subscriptions WHERE mollie_payment_id=?').get(paymentId);
    if (!pending) return res.status(200).end(); // unknown, ignore

    if (payment.status === 'paid') {
      const data = JSON.parse(pending.data);

      // Get mandate ID
      let mandateId = null;
      try {
        const mandates = await getMandates(data.mollie_customer_id);
        const validMandate = mandates._embedded?.mandates?.find(m => m.status === 'valid');
        mandateId = validMandate?.id || null;
      } catch {}

      function getNextDate(frequency) {
        const d = new Date();
        if (frequency === 'weekly') d.setDate(d.getDate() + 7);
        else if (frequency === 'biweekly') d.setDate(d.getDate() + 14);
        else d.setMonth(d.getMonth() + 1);
        return d.toISOString().split('T')[0];
      }

      // Create user + subscription
      const hash = await bcrypt.hash(data.password, 10);
      const userResult = db.prepare('INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,?)').run(
        data.email.toLowerCase().trim(), hash, data.name, 'customer'
      );
      const userId = userResult.lastInsertRowid;

      db.prepare('INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?,?,?,?,?)').run(
        userId, data.street, data.postal_code, data.city, data.phone || null
      );

      const subResult = db.prepare(`INSERT INTO subscriptions
        (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents,
         status, next_delivery_date, mollie_customer_id, mollie_mandate_id, payment_status, items_json)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `).run(
        userId, data.coffee_type || data.product_name, 1500, data.frequency, data.delivery_method, data.delivery_day || null,
        data.price_cents, data.shipping_costs_cents, 'active', getNextDate(data.frequency),
        data.mollie_customer_id, mandateId, 'paid', data.items_json || null
      );

      db.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?,?,'pending')").run(
        subResult.lastInsertRowid, getNextDate(data.frequency)
      );

      // Clean up pending
      db.prepare('DELETE FROM pending_subscriptions WHERE id=?').run(pending.id);

    } else if (['expired', 'canceled', 'failed'].includes(payment.status)) {
      // Keep pending for 24h, then auto-cleanup
      db.prepare('DELETE FROM pending_subscriptions WHERE mollie_payment_id=? AND created_at < datetime("now","-1 day")').run(paymentId);
    }

    res.status(200).end();
  } catch (err) {
    console.error('Webhook error:', err.message);
    res.status(200).end(); // Always 200 to Mollie
  }
}

export const config = {
  api: {
    bodyParser: {
      type: ['application/x-www-form-urlencoded', 'application/json'],
    },
  },
};
