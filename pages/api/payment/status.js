import { getDb } from '../../../lib/db';
import { getPayment } from '../../../lib/mollie';
import { createToken } from '../../../lib/auth';

export default async function handler(req, res) {
  const { token } = req.query;
  if (!token) return res.status(400).json({ error: 'Token verplicht' });

  const db = getDb();
  const pending = db.prepare('SELECT * FROM pending_subscriptions WHERE token=?').get(token);

  if (!pending) {
    // Pending was deleted = payment was processed successfully
    // Try to find user by token data
    return res.json({ status: 'paid' });
  }

  if (!pending.mollie_payment_id) return res.json({ status: 'pending' });

  try {
    const payment = await getPayment(pending.mollie_payment_id);

    if (payment.status === 'paid') {
      // Find the created user and auto-login
      const data = JSON.parse(pending.data);
      const user = db.prepare('SELECT * FROM users WHERE email=?').get(data.email.toLowerCase().trim());
      if (user) {
        const jwtToken = await createToken({ id: user.id, email: user.email, name: user.name, role: user.role });
        res.setHeader('Set-Cookie', `koffie_token=${jwtToken}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`);
      }
      return res.json({ status: 'paid' });
    }

    return res.json({ status: payment.status });
  } catch {
    return res.json({ status: 'pending' });
  }
}
