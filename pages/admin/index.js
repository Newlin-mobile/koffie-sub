import { useState } from 'react';
import Link from 'next/link';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };

  const db = getDb();

  const stats = {
    total: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='active'").get().n,
    paused: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='paused'").get().n,
    cancelled: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='cancelled'").get().n,
    local: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='active' AND delivery_method='local'").get().n,
    shipping: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='active' AND delivery_method='shipping'").get().n,
    revenue: db.prepare("SELECT COALESCE(SUM(price_cents + shipping_costs_cents),0) as n FROM subscriptions WHERE status='active'").get().n,
    deliveries_today: db.prepare("SELECT COUNT(*) as n FROM deliveries WHERE status='pending' AND delivery_date=date('now')").get().n,
    deliveries_week: db.prepare("SELECT COUNT(*) as n FROM deliveries WHERE status='pending' AND delivery_date BETWEEN date('now') AND date('now','+7 days')").get().n,
    delivered_today: db.prepare("SELECT COUNT(*) as n FROM deliveries WHERE status='delivered' AND date(delivered_at)=date('now')").get().n,
    new_this_week: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE created_at >= datetime('now','-7 days')").get().n,
    huismixen: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='active' AND coffee_type LIKE '%Huismixen%'").get().n,
    pure_landen: db.prepare("SELECT COUNT(*) as n FROM subscriptions WHERE status='active' AND coffee_type LIKE '%Landen%'").get().n,
  };

  // Inkomsten per maand (laatste 6 maanden) — telt nieuwe subscriptions per maand
  const monthlyRevenue = db.prepare(`
    SELECT strftime('%Y-%m', created_at) as month,
           COUNT(*) as count,
           SUM(price_cents + shipping_costs_cents) as revenue
    FROM subscriptions
    WHERE status IN ('active','paused') AND created_at >= datetime('now', '-6 months')
    GROUP BY month ORDER BY month ASC
  `).all();

  const recentCustomers = db.prepare(`
    SELECT u.id, u.name, u.email, s.coffee_type, s.frequency, s.delivery_method, s.status, s.created_at
    FROM subscriptions s JOIN users u ON u.id = s.user_id
    ORDER BY s.created_at DESC LIMIT 5
  `).all();

  // Leveringen vandaag
  const todayDeliveries = db.prepare(`
    SELECT u.name, a.street, a.city, s.coffee_type, s.delivery_method, d.status
    FROM deliveries d
    JOIN subscriptions s ON s.id = d.subscription_id
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    WHERE d.delivery_date = date('now')
    ORDER BY s.delivery_method, u.name
  `).all();

  return { props: { user, stats, recentCustomers, monthlyRevenue, todayDeliveries } };
}

const FREQ = { weekly: 'Wekelijks', biweekly: 'Tweewekelijks', monthly: 'Maandelijks' };

export default function AdminDashboard({ user, stats, recentCustomers, monthlyRevenue, todayDeliveries }) {
  const [processing, setProcessing] = useState(false);
  const [processMsg, setProcessMsg] = useState('');

  async function processDeliveries() {
    setProcessing(true);
    const res = await fetch('/api/admin/process-deliveries', { method: 'POST' });
    const data = await res.json();
    setProcessMsg(`${data.processed} leveringen verwerkt ✓`);
    setProcessing(false);
    setTimeout(() => setProcessMsg(''), 4000);
  }

  const totalProducts = stats.huismixen + stats.pure_landen;
  const huismikenPct = totalProducts > 0 ? Math.round((stats.huismixen / totalProducts) * 100) : 50;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Goedemorgen' : hour < 18 ? 'Goedemiddag' : 'Goedenavond';

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-koffie-bruin">{greeting}, Mario! ☕</h1>
            <p className="text-gray-500">Overzicht van je abonnementenplatform</p>
          </div>
          <div className="flex items-center gap-3">
            {processMsg && <span className="text-sm text-green-600 font-medium">{processMsg}</span>}
            <button onClick={processDeliveries} disabled={processing}
              className="bg-koffie-licht border border-koffie-latte text-koffie-bruin px-4 py-2 rounded-lg text-sm font-medium hover:bg-koffie-latte transition-colors disabled:opacity-40">
              {processing ? 'Bezig...' : '🔄 Verwerk leveringen vandaag'}
            </button>
          </div>
        </div>

        {/* Hoofd stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <StatCard icon="👥" label="Actieve abonnementen" value={stats.total} sub={`+${stats.new_this_week} deze week`} color="bg-green-50 border-green-200" />
          <StatCard icon="💰" label="Inkomsten/mnd" value={`€${(stats.revenue / 100).toFixed(0)}`} sub={`€${((stats.revenue / 100) * 12).toFixed(0)}/jaar`} color="bg-koffie-licht border-koffie-latte" />
          <StatCard icon="📋" label="Leveringen vandaag" value={stats.deliveries_today} sub={`${stats.delivered_today} bezorgd`} color="bg-blue-50 border-blue-200" />
          <StatCard icon="📅" label="Leveringen komende week" value={stats.deliveries_week} sub="" color="bg-purple-50 border-purple-200" />
        </div>

        {/* Secundaire stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard icon="🚴" label="Bezorging lokaal" value={stats.local} color="bg-blue-50 border-blue-200" />
          <StatCard icon="📦" label="Verzending post" value={stats.shipping} color="bg-indigo-50 border-indigo-200" />
          <StatCard icon="⏸️" label="Gepauzeerd" value={stats.paused} color="bg-yellow-50 border-yellow-200" />
          <StatCard icon="✕" label="Opgezegd" value={stats.cancelled} color="bg-red-50 border-red-200" />
        </div>

        {/* Productverdeling */}
        {totalProducts > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm mb-6">
            <h2 className="font-bold text-koffie-bruin mb-4">Populairste koffie</h2>
            <div className="flex items-center gap-4 mb-2">
              <span className="text-sm text-gray-600 w-28">Huismixen</span>
              <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                <div className="bg-koffie-bruin h-4 rounded-full transition-all" style={{ width: `${huismikenPct}%` }} />
              </div>
              <span className="text-sm font-bold text-koffie-bruin w-16 text-right">{stats.huismixen}×  ({huismikenPct}%)</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600 w-28">Pure Landen</span>
              <div className="flex-1 bg-gray-100 rounded-full h-4 overflow-hidden">
                <div className="bg-koffie-latte h-4 rounded-full transition-all" style={{ width: `${100 - huismikenPct}%` }} />
              </div>
              <span className="text-sm font-bold text-koffie-bruin w-16 text-right">{stats.pure_landen}×  ({100 - huismikenPct}%)</span>
            </div>
          </div>
        )}

        {/* Vandaag te bezorgen */}
        {todayDeliveries.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-koffie-bruin">Vandaag te bezorgen ({todayDeliveries.length})</h2>
              <Link href="/admin/deliveries" className="text-sm text-koffie-bruin hover:underline">Volledige lijst →</Link>
            </div>
            <div className="space-y-2">
              {todayDeliveries.slice(0, 5).map((d, i) => (
                <div key={i} className="flex justify-between text-sm py-1 border-b border-koffie-licht last:border-0">
                  <span className="font-medium">{d.name}</span>
                  <span className="text-gray-500">{d.street}, {d.city}</span>
                  <span className={d.status === 'delivered' ? 'text-green-600' : 'text-gray-400'}>
                    {d.status === 'delivered' ? '✓' : d.delivery_method === 'local' ? '🚴' : '📦'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { href: '/admin/deliveries', icon: '📋', label: 'Bezorglijst', sub: 'Print & afvinken' },
            { href: '/admin/route', icon: '🗺️', label: 'Route', sub: 'Google Maps' },
            { href: '/admin/customers', icon: '👤', label: 'Klanten', sub: `${stats.total} actief` },
            { href: '/admin/products', icon: '☕', label: 'Producten', sub: 'Beheren' },
          ].map(link => (
            <Link key={link.href} href={link.href} className="bg-white border border-koffie-licht rounded-xl p-4 hover:border-koffie-latte hover:shadow-md transition-all text-center">
              <div className="text-2xl mb-1">{link.icon}</div>
              <div className="font-bold text-koffie-bruin text-sm">{link.label}</div>
              <div className="text-xs text-gray-500">{link.sub}</div>
            </Link>
          ))}
        </div>

        {/* Recente abonnementen */}
        <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
          <h2 className="font-bold text-koffie-bruin mb-4">Recente abonnementen</h2>
          <div className="space-y-3">
            {recentCustomers.map((c, i) => (
              <Link key={i} href={`/admin/customers/${c.id}`} className="flex justify-between items-center py-2 border-b border-koffie-licht last:border-0 hover:bg-koffie-licht px-2 rounded-lg transition-colors">
                <div>
                  <span className="font-medium text-sm">{c.name}</span>
                  <span className="text-gray-400 text-xs ml-2">{c.coffee_type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-500">{FREQ[c.frequency]}</span>
                  <span>{c.delivery_method === 'local' ? '🚴' : '📦'}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.status === 'active' ? 'bg-green-100 text-green-700' : c.status === 'paused' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {c.status === 'active' ? 'Actief' : c.status === 'paused' ? 'Gepauzeerd' : 'Opgezegd'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div className={`rounded-xl p-4 border ${color}`}>
      <div className="text-xl mb-1">{icon}</div>
      <div className="text-2xl font-bold text-koffie-bruin">{value}</div>
      <div className="text-xs text-gray-500 mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
    </div>
  );
}
