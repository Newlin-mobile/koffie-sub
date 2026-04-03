import { useState } from 'react';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };
  const db = getDb();
  const rows = db.prepare('SELECT * FROM settings').all();
  const settings = Object.fromEntries(rows.map(r => [r.key, r.value]));
  return { props: { user, settings } };
}

export default function AdminSettings({ user, settings: initial }) {
  const [shipping, setShipping] = useState(((parseInt(initial.shipping_costs_cents) || 495) / 100).toFixed(2));
  const [radius, setRadius] = useState(initial.free_delivery_radius_km || '5');
  const [carrier, setCarrier] = useState(initial.shipping_carrier || 'PostNL');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  async function saveSetting(key, value) {
    await fetch('/api/admin/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, value }),
    });
  }

  async function save() {
    setSaving(true);
    await saveSetting('shipping_costs_cents', Math.round(parseFloat(shipping) * 100));
    await saveSetting('free_delivery_radius_km', radius);
    await saveSetting('shipping_carrier', carrier.trim());
    setMsg('Instellingen opgeslagen ✓');
    setSaving(false);
    setTimeout(() => setMsg(''), 3000);
  }

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-koffie-bruin mb-2">Instellingen</h1>
        <p className="text-gray-500 mb-8">Platform instellingen voor Mario&apos;s Koffie</p>

        {msg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">{msg}</div>}

        <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm space-y-6">
          <div>
            <h2 className="font-bold text-koffie-bruin mb-4">📦 Verzending</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vervoerder naam
                </label>
                <input
                  type="text"
                  value={carrier}
                  onChange={e => setCarrier(e.target.value)}
                  placeholder="bijv. FOD, PostNL, DHL, DPD..."
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">Wordt getoond aan klanten die kiezen voor verzending per post</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Verzendkosten per levering (€)
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">€</span>
                  <input
                    type="number" step="0.01" min="0" value={shipping}
                    onChange={e => setShipping(e.target.value)}
                    className="w-32 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  />
                  <span className="text-sm text-gray-500">per levering</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Wordt getoond aan klanten bij keuze voor verzending per post</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Gratis bezorgstraal (km)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number" step="1" min="0" value={radius}
                    onChange={e => setRadius(e.target.value)}
                    className="w-24 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  />
                  <span className="text-sm text-gray-500">km rondom Dalfsen</span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Klanten binnen deze straal kunnen kiezen voor gratis bezorging</p>
              </div>
            </div>
          </div>

          <hr className="border-koffie-licht" />

          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              Vervoerder: <strong>{carrier}</strong> · €{shipping} · {radius}km
            </div>
            <button
              onClick={save} disabled={saving}
              className="bg-koffie-bruin text-white px-6 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40"
            >
              {saving ? 'Opslaan...' : 'Opslaan'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
