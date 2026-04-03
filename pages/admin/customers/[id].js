import Link from 'next/link';
import Nav from '../../../components/Nav';
import { getUser } from '../../../lib/auth';
import { getDb } from '../../../lib/db';

const FREQ = { weekly: 'Wekelijks', biweekly: 'Tweewekelijks', monthly: 'Maandelijks' };
const STATUS_COLORS = { active: 'bg-green-100 text-green-700', paused: 'bg-yellow-100 text-yellow-700', cancelled: 'bg-red-100 text-red-700' };
const STATUS_LABELS = { active: 'Actief', paused: 'Gepauzeerd', cancelled: 'Opgezegd' };

export async function getServerSideProps({ req, params }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };

  const db = getDb();
  const customer = db.prepare('SELECT * FROM users WHERE id=? AND role=?').get(params.id, 'customer');
  if (!customer) return { notFound: true };

  const address = db.prepare('SELECT * FROM addresses WHERE user_id=?').get(params.id);
  const subscriptions = db.prepare('SELECT * FROM subscriptions WHERE user_id=? ORDER BY created_at DESC').all(params.id);
  const deliveries = db.prepare(`
    SELECT d.* FROM deliveries d
    JOIN subscriptions s ON s.id = d.subscription_id
    WHERE s.user_id=? ORDER BY d.delivery_date DESC LIMIT 10
  `).all(params.id);

  return { props: { user, customer, address: address || null, subscriptions, deliveries } };
}

export default function CustomerDetail({ user, customer, address, subscriptions, deliveries }) {
  const activeSub = subscriptions.find(s => s.status === 'active');
  const pausedSub = subscriptions.find(s => s.status === 'paused');
  const currentSub = activeSub || pausedSub;

  async function toggleStatus(subId, action) {
    const res = await fetch(`/api/subscription/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription_id: subId }),
    });
    if (res.ok) window.location.reload();
    else alert('Er ging iets mis, probeer opnieuw');
  }

  async function deleteCustomer() {
    if (!confirm(`Klant "${customer.name}" definitief verwijderen?\n\nAlle abonnementen en leveringen worden ook verwijderd. Dit kan niet ongedaan worden gemaakt.`)) return;
    const res = await fetch('/api/admin/delete-customer', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer_id: customer.id }),
    });
    if (res.ok) window.location.href = '/admin/customers';
    else alert('Verwijderen mislukt, probeer opnieuw');
  }

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-6">
          <Link href="/admin/customers" className="text-gray-400 hover:text-koffie-bruin text-sm">← Klanten</Link>
        </div>

        <h1 className="text-2xl font-bold text-koffie-bruin mb-1">{customer.name}</h1>
        <p className="text-gray-500 mb-6">{customer.email} · Klant sinds {new Date(customer.created_at).toLocaleDateString('nl-NL')}</p>

        <div className="space-y-4">
          {/* Contactgegevens */}
          <div className="bg-white rounded-xl p-5 border border-koffie-licht shadow-sm">
            <h2 className="font-bold text-koffie-bruin mb-3">Contactgegevens</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div><span className="text-gray-500">Naam:</span> <span className="font-medium">{customer.name}</span></div>
              <div><span className="text-gray-500">Email:</span> <span className="font-medium">{customer.email}</span></div>
              {address && <>
                <div><span className="text-gray-500">Telefoon:</span> <span className="font-medium">{address.phone || '-'}</span></div>
                <div><span className="text-gray-500">Adres:</span> <span className="font-medium">{address.street}, {address.postal_code} {address.city}</span></div>
              </>}
            </div>
            {address?.phone && (
              <a href={`tel:${address.phone}`} className="inline-block mt-3 bg-koffie-licht text-koffie-bruin px-4 py-2 rounded-lg text-sm font-medium hover:bg-koffie-latte transition-colors">
                📞 Bellen
              </a>
            )}
          </div>

          {/* Abonnement (actief of gepauzeerd) */}
          {currentSub && (
            <div className="bg-white rounded-xl p-5 border border-koffie-licht shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <h2 className="font-bold text-koffie-bruin">Abonnement</h2>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLORS[currentSub.status]}`}>{STATUS_LABELS[currentSub.status]}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm mb-4">
                <div><span className="text-gray-500">Koffie:</span> <span className="font-medium">{currentSub.coffee_type}</span></div>
                <div><span className="text-gray-500">Frequentie:</span> <span className="font-medium">{FREQ[currentSub.frequency]}</span></div>
                <div><span className="text-gray-500">Levering:</span> <span className="font-medium">{currentSub.delivery_method === 'local' ? '🚴 Bezorging' : '📦 Verzending'}</span></div>
                <div><span className="text-gray-500">Prijs:</span> <span className="font-medium">€{((currentSub.price_cents + currentSub.shipping_costs_cents) / 100).toFixed(2).replace('.', ',')} incl. BTW</span></div>
                {currentSub.next_delivery_date && <div className="col-span-2"><span className="text-gray-500">Volgende levering:</span> <span className="font-medium">{new Date(currentSub.next_delivery_date).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })}</span></div>}
              </div>
              <div className="flex gap-2 flex-wrap">
                {currentSub?.status === 'active' && (
                  <button onClick={() => toggleStatus(currentSub.id, 'pause')} className="text-sm px-4 py-2 border border-yellow-300 text-yellow-700 rounded-lg hover:bg-yellow-50 transition-colors">
                    ⏸️ Pauzeren
                  </button>
                )}
                {currentSub?.status === 'paused' && (
                  <button onClick={() => toggleStatus(currentSub.id, 'resume')} className="text-sm px-4 py-2 border border-green-300 text-green-700 rounded-lg hover:bg-green-50 transition-colors">
                    ▶️ Hervatten
                  </button>
                )}
                {currentSub && currentSub.status !== 'cancelled' && (
                  <button onClick={() => { if(confirm('Abonnement opzeggen voor deze klant?')) toggleStatus(currentSub.id, 'cancel'); }} className="text-sm px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors">
                    ✕ Opzeggen
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Leveringshistorie */}
          {deliveries.length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-koffie-licht shadow-sm">
              <h2 className="font-bold text-koffie-bruin mb-3">Recente leveringen</h2>
              <div className="space-y-2">
                {deliveries.map(d => (
                  <div key={d.id} className="flex justify-between text-sm py-1 border-b border-koffie-licht last:border-0">
                    <span className="text-gray-600">{new Date(d.delivery_date).toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${d.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {d.status === 'delivered' ? '✓ Bezorgd' : 'Gepland'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alle abonnementen */}
          {subscriptions.length > 1 && (
            <div className="bg-white rounded-xl p-5 border border-koffie-licht shadow-sm">
              <h2 className="font-bold text-koffie-bruin mb-3">Abonnementshistorie</h2>
              <div className="space-y-2">
                {subscriptions.map(s => (
                  <div key={s.id} className="flex justify-between items-center text-sm py-1">
                    <span>{s.coffee_type} · {FREQ[s.frequency]}</span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[s.status]}`}>{STATUS_LABELS[s.status]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Klant verwijderen */}
        <div className="bg-white rounded-xl p-5 border border-red-100 shadow-sm">
          <h2 className="font-bold text-red-600 mb-2">⚠️ Klant verwijderen</h2>
          <p className="text-sm text-gray-500 mb-4">Verwijdert de klant inclusief alle abonnementen en leveringshistorie. Kan niet ongedaan worden gemaakt.</p>
          <button
            onClick={deleteCustomer}
            className="text-sm px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            🗑️ Klant definitief verwijderen
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
