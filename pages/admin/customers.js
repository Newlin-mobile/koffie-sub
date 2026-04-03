import Link from 'next/link';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };

  const db = getDb();
  const customers = db.prepare(`
    SELECT u.id, u.name, u.email, u.created_at,
           s.coffee_type, s.frequency, s.delivery_method,
           s.price_cents, s.shipping_costs_cents, s.status,
           a.street, a.postal_code, a.city, a.phone
    FROM users u
    LEFT JOIN subscriptions s ON s.user_id = u.id AND s.id = (SELECT MAX(id) FROM subscriptions WHERE user_id = u.id)
    LEFT JOIN addresses a ON a.user_id = u.id
    WHERE u.role = 'customer'
    ORDER BY u.created_at DESC
  `).all();

  return { props: { user, customers } };
}

const FREQ = { weekly: 'Wekelijks', biweekly: 'Tweewekelijks', monthly: 'Maandelijks' };

export default function Customers({ user, customers }) {
  const active = customers.filter(c => c.status === 'active').length;
  const paused = customers.filter(c => c.status === 'paused').length;

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-koffie-bruin mb-1">Klanten</h1>
        <p className="text-gray-500 mb-6">
          {customers.length} klanten totaal — {active} actief, {paused} gepauzeerd
        </p>

        <div className="space-y-3">
          {customers.map((c) => (
            <Link key={c.id} href={`/admin/customers/${c.id}`} className="block bg-white rounded-xl p-5 border border-koffie-licht shadow-sm hover:border-koffie-latte transition-colors">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="font-bold text-koffie-bruin">{c.name}</p>
                    {c.status && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : c.status === 'paused' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                        {c.status === 'active' ? 'Actief' : c.status === 'paused' ? 'Gepauzeerd' : 'Opgezegd'}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500">{c.email}</p>
                  {c.street && <p className="text-sm text-gray-500">{c.street}, {c.postal_code} {c.city}</p>}
                  {c.phone && <p className="text-sm text-gray-500">📞 {c.phone}</p>}
                </div>
                {c.coffee_type && (
                  <div className="text-right text-sm">
                    <p className="font-medium text-koffie-bruin">{c.coffee_type}</p>
                    <p className="text-gray-500">{FREQ[c.frequency]}</p>
                    <p className="text-gray-500">{c.delivery_method === 'local' ? '🚴' : '📦'}</p>
                    <p className="font-medium text-koffie-bruin mt-1">
                      €{(((c.price_cents || 0) + (c.shipping_costs_cents || 0)) / 100).toFixed(2).replace('.', ',')}
                    </p>
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
