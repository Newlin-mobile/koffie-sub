import { useState } from 'react';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

const FREQ = { weekly: 'Wekelijks', biweekly: 'Tweewekelijks', monthly: 'Maandelijks' };
const DAY_LABELS = { ma: 'Maandag', di: 'Dinsdag', wo: 'Woensdag', do: 'Donderdag', vr: 'Vrijdag', za: 'Zaterdag' };

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };

  const db = getDb();
  const local = db.prepare(`
    SELECT s.id, s.coffee_type, s.frequency, s.delivery_day, s.price_cents, s.shipping_costs_cents,
           u.name, a.street, a.postal_code, a.city, a.phone,
           p.name as product_name, p.amount_label
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'local'
    ORDER BY s.delivery_day, u.name
  `).all();

  const shipping = db.prepare(`
    SELECT s.id, s.coffee_type, s.frequency, s.price_cents, s.shipping_costs_cents,
           u.name, a.street, a.postal_code, a.city, a.phone,
           p.name as product_name, p.amount_label
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'shipping'
    ORDER BY u.name
  `).all();

  const settings = Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map(r => [r.key, r.value]));
  const carrier = settings.shipping_carrier || 'PostNL';

  return { props: { user, local, shipping, carrier } };
}

export default function Deliveries({ user, local, shipping, carrier }) {
  const [tab, setTab] = useState('local');
  const [checked, setChecked] = useState({});

  function toggle(id) {
    setChecked(prev => ({ ...prev, [id]: !prev[id] }));
  }

  const today = new Date().toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6 no-print">
          <div>
            <h1 className="text-2xl font-bold text-koffie-bruin">Bezorglijst</h1>
            <p className="text-gray-500 text-sm">{today}</p>
          </div>
          <button
            onClick={() => window.print()}
            className="bg-koffie-bruin text-white px-5 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors"
          >
            🖨️ Print
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 no-print">
          <button onClick={() => setTab('local')} className={`px-5 py-2 rounded-lg font-medium transition-colors ${tab === 'local' ? 'bg-koffie-bruin text-white' : 'bg-white border border-koffie-latte text-koffie-bruin'}`}>
            🚴 Bezorgen ({local.length})
          </button>
          <button onClick={() => setTab('shipping')} className={`px-5 py-2 rounded-lg font-medium transition-colors ${tab === 'shipping' ? 'bg-koffie-bruin text-white' : 'bg-white border border-koffie-latte text-koffie-bruin'}`}>
            📦 Verzenden ({shipping.length})
          </button>
        </div>

        {/* Print header */}
        <div className="print-only hidden">
          <h1 style={{fontSize:'24px',fontWeight:'bold',marginBottom:'4px'}}>Mario&apos;s Koffie — {tab === 'local' ? 'Bezorglijst' : 'Verzendlijst'}</h1>
          <p style={{fontSize:'14px',color:'#666',marginBottom:'20px'}}>{today}</p>
        </div>

        {/* Bezorglijst */}
        {tab === 'local' && (
          <div className="space-y-3">
            {local.length === 0 && <p className="text-gray-500 text-center py-8">Geen bezorgingen gepland</p>}
            {local.map((d, i) => (
              <div
                key={d.id}
                className={`bg-white rounded-xl p-5 border-2 transition-all ${checked[d.id] ? 'border-green-300 bg-green-50 opacity-60' : 'border-koffie-licht'}`}
              >
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={!!checked[d.id]}
                    onChange={() => toggle(d.id)}
                    className="mt-1 w-6 h-6 accent-koffie-bruin cursor-pointer no-print"
                    style={{accentColor: '#6B4423'}}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-lg text-koffie-bruin">{i + 1}. {d.name}</p>
                        <p className="text-gray-700">{d.street}</p>
                        <p className="text-gray-700">{d.postal_code} {d.city}</p>
                        {d.phone && <p className="text-gray-500 text-sm mt-1">📞 {d.phone}</p>}
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-bold text-koffie-bruin">{d.product_name || d.coffee_type}</p>
                        {d.amount_label && <p className="text-gray-500">{d.amount_label}</p>}
                        {d.delivery_day && <p className="text-gray-400 mt-1">{DAY_LABELS[d.delivery_day]}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {local.length > 0 && (
              <div className="text-sm text-gray-500 pt-2">
                Totaal te bezorgen: <strong>{local.length}</strong> klanten
              </div>
            )}
          </div>
        )}

        {/* Verzendlijst */}
        {tab === 'shipping' && (
          <div className="space-y-3">
            {shipping.length === 0 && <p className="text-gray-500 text-center py-8">Geen verzendingen gepland</p>}
            {shipping.map((d, i) => (
              <div key={d.id} className={`bg-white rounded-xl p-5 border-2 transition-all ${checked[`s${d.id}`] ? 'border-green-300 bg-green-50 opacity-60' : 'border-koffie-licht'}`}>
                <div className="flex items-start gap-4">
                  <input
                    type="checkbox"
                    checked={!!checked[`s${d.id}`]}
                    onChange={() => toggle(`s${d.id}`)}
                    className="mt-1 w-6 h-6 cursor-pointer no-print"
                    style={{accentColor: '#6B4423'}}
                  />
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-bold text-lg text-koffie-bruin">{i + 1}. {d.name}</p>
                        <p className="text-gray-700">{d.street}</p>
                        <p className="text-gray-700">{d.postal_code} {d.city}</p>
                        {d.phone && <p className="text-gray-500 text-sm mt-1">📞 {d.phone}</p>}
                      </div>
                      <div className="text-right text-sm">
                        <p className="font-bold text-koffie-bruin">{d.product_name || d.coffee_type}</p>
                        {d.amount_label && <p className="text-gray-500">{d.amount_label}</p>}
                        <p className="text-blue-500 mt-1">📦 {carrier}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
