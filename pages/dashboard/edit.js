import { useState } from 'react';
import { useRouter } from 'next/router';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

const FREQUENCIES = [
  { value: 'weekly', label: 'Wekelijks', desc: 'Elke week' },
  { value: 'biweekly', label: 'Tweewekelijks', desc: 'Om de 2 weken' },
  { value: 'monthly', label: 'Maandelijks', desc: 'Eén keer per maand' },
];
const DAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za'];
const DAY_LABELS = { ma: 'Ma', di: 'Di', wo: 'Wo', do: 'Do', vr: 'Vr', za: 'Za' };

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };
  if (user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } };

  const db = getDb();
  const sub = db.prepare("SELECT * FROM subscriptions WHERE user_id=? AND status='active' LIMIT 1").get(user.id);
  if (!sub) return { redirect: { destination: '/dashboard', permanent: false } };

  const products = db.prepare('SELECT * FROM products WHERE is_active=1 ORDER BY sort_order').all();
  const shippingRow = db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shippingCostsCents = parseInt(shippingRow?.value || '495');

  return { props: { user, sub, products, shippingCostsCents } };
}

export default function EditSubscription({ user, sub, products, shippingCostsCents }) {
  const router = useRouter();
  const [form, setForm] = useState({
    coffee_type: String(products.find(p => p.name === sub.coffee_type)?.id || products[0]?.id || ''),
    frequency: sub.frequency,
    delivery_method: sub.delivery_method,
    delivery_day: sub.delivery_day || 'ma',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedProduct = products.find(p => String(p.id) === form.coffee_type);
  const shippingCosts = form.delivery_method === 'shipping' ? shippingCostsCents : 0;
  const totalPrice = (selectedProduct?.price_cents || 0) + shippingCosts;

  function formatPrice(cents) {
    return `€${(cents / 100).toFixed(2).replace('.', ',')}`;
  }

  async function save() {
    setSaving(true);
    setError('');
    const res = await fetch('/api/subscription/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      router.push('/dashboard');
    } else {
      setError(data.error || 'Er ging iets mis');
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-koffie-bruin mb-2">Abonnement wijzigen</h1>
        <p className="text-gray-500 mb-8">Pas je koffie, frequentie of bezorging aan</p>

        <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm space-y-6">
          {/* Koffietype */}
          <div>
            <h2 className="font-medium text-gray-700 mb-3">Koffiesoort</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {products.map(p => (
                <button key={p.id} onClick={() => setForm({...form, coffee_type: String(p.id)})}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${form.coffee_type === String(p.id) ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}>
                  <div className="font-bold text-koffie-bruin text-sm">{p.name}</div>
                  <div className="text-koffie-bruin font-bold mt-1">{formatPrice(p.price_cents)}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Frequentie */}
          <div>
            <h2 className="font-medium text-gray-700 mb-3">Frequentie</h2>
            <div className="space-y-2">
              {FREQUENCIES.map(f => (
                <button key={f.value} onClick={() => setForm({...form, frequency: f.value})}
                  className={`w-full p-3 rounded-xl border-2 text-left flex justify-between text-sm transition-all ${form.frequency === f.value ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}>
                  <span className="font-medium">{f.label}</span>
                  <span className="text-gray-500">{f.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Levering */}
          <div>
            <h2 className="font-medium text-gray-700 mb-3">Levering</h2>
            <div className="space-y-2">
              <button onClick={() => setForm({...form, delivery_method: 'local'})}
                className={`w-full p-4 rounded-xl border-2 text-left flex justify-between text-sm transition-all ${form.delivery_method === 'local' ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}>
                <span>🚴 Bezorging aan huis (Dalfsen e.o.)</span>
                <span className="text-green-600 font-bold">Gratis</span>
              </button>
              <button onClick={() => setForm({...form, delivery_method: 'shipping'})}
                className={`w-full p-4 rounded-xl border-2 text-left flex justify-between text-sm transition-all ${form.delivery_method === 'shipping' ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}>
                <span>📦 Verzending per post</span>
                <span className="text-koffie-bruin font-bold">+{formatPrice(shippingCostsCents)}</span>
              </button>
            </div>
            {form.delivery_method === 'local' && (
              <div className="mt-3">
                <p className="text-sm text-gray-600 mb-2">Voorkeursbezorgdag:</p>
                <div className="grid grid-cols-6 gap-1">
                  {DAYS.map(d => (
                    <button key={d} onClick={() => setForm({...form, delivery_day: d})}
                      className={`py-2 rounded-lg text-xs font-medium transition-all border ${form.delivery_day === d ? 'bg-koffie-bruin text-white border-koffie-bruin' : 'border-gray-200 text-gray-600 hover:border-koffie-latte'}`}>
                      {DAY_LABELS[d]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Totaal */}
          <div className="bg-koffie-licht rounded-xl p-4 flex justify-between items-center">
            <span className="text-gray-600">Nieuw totaal per levering</span>
            <span className="text-xl font-bold text-koffie-bruin">{formatPrice(totalPrice)}</span>
          </div>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <div className="flex gap-3">
            <button onClick={save} disabled={saving}
              className="flex-1 bg-koffie-bruin text-white py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors disabled:opacity-40">
              {saving ? 'Opslaan...' : 'Wijzigingen opslaan'}
            </button>
            <button onClick={() => router.push('/dashboard')} className="px-6 py-3 border border-gray-300 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors">
              Annuleren
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
