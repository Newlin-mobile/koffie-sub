import Nav from '../components/Nav';
import { getUser } from '../lib/auth';
import { getDb } from '../lib/db';

const FREQ_LABELS = { weekly: 'Wekelijks', biweekly: 'Tweewekelijks', monthly: 'Maandelijks' };
const DAY_LABELS = { ma: 'Maandag', di: 'Dinsdag', wo: 'Woensdag', do: 'Donderdag', vr: 'Vrijdag', za: 'Zaterdag' };
const STATUS_LABELS = { active: { label: 'Actief', color: 'bg-green-100 text-green-700' }, paused: { label: 'Gepauzeerd', color: 'bg-yellow-100 text-yellow-700' }, cancelled: { label: 'Opgezegd', color: 'bg-red-100 text-red-700' } };

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };
  if (user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } };

  const db = getDb();
  const sub = db.prepare(`
    SELECT s.*, a.street, a.postal_code, a.city, a.phone
    FROM subscriptions s
    LEFT JOIN addresses a ON a.user_id = s.user_id
    WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 1
  `).get(user.id);

  // Load settings + product info
  const settings = Object.fromEntries(db.prepare('SELECT key, value FROM settings').all().map(r => [r.key, r.value]));
  const shippingCarrier = settings.shipping_carrier || 'DPD';

  // Resolve product name + amount_label from products table (coffee_type stores product id)
  let productInfo = null;
  if (sub) {
    const productId = parseInt(sub.coffee_type);
    if (!isNaN(productId)) {
      productInfo = db.prepare('SELECT name, amount_label FROM products WHERE id=?').get(productId);
    }
  }

  return { props: { user, sub: sub || null, shippingCarrier, productInfo: productInfo || null } };
}

export default function Dashboard({ user, sub, shippingCarrier, productInfo }) {
  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-2xl font-bold text-koffie-bruin">Hallo, {user.name}! ☕</h1>
          <a href="/dashboard/profile" className="text-sm text-koffie-bruin hover:underline">⚙️ Mijn gegevens</a>
        </div>
        <p className="text-gray-500 mb-8">Beheer jouw koffieabonnement</p>

        {!sub ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-koffie-licht shadow-sm">
            <div className="text-5xl mb-4">☕</div>
            <h2 className="text-xl font-bold text-koffie-bruin mb-2">Nog geen abonnement</h2>
            <p className="text-gray-500 mb-6">Start nu met verse koffiebonen van Mario!</p>
            <a href="/subscribe" className="inline-block bg-koffie-bruin text-white px-8 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors">
              Start abonnement
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Status kaart */}
            <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <h2 className="font-bold text-koffie-bruin text-lg">Mijn abonnement</h2>
                <span className={`text-xs px-3 py-1 rounded-full font-medium ${STATUS_LABELS[sub.status]?.color}`}>
                  {STATUS_LABELS[sub.status]?.label}
                </span>
              </div>
              <div className="space-y-3">
                <Row label="Koffie" value={productInfo?.name || sub.coffee_type} />
                {productInfo?.amount_label && <Row label="Hoeveelheid" value={productInfo.amount_label} />}
                <Row label="Frequentie" value={FREQ_LABELS[sub.frequency]} />
                <Row label="Prijs per levering" value={`€${((sub.price_cents + sub.shipping_costs_cents) / 100).toFixed(2).replace('.', ',')} incl. BTW`} />
                {sub.delivery_method === 'local' ? (
                  <Row label="Levering" value="🚴 Bezorging aan huis (gratis)" />
                ) : (
                  <Row label="Levering" value={`📦 Verzending per post via ${shippingCarrier}`} />
                )}
                {sub.next_delivery_date && (
                  <Row label="Volgende levering" value={new Date(sub.next_delivery_date).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long' })} />
                )}
              </div>
            </div>

            {/* Adres */}
            {sub.street && (
              <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
                <h2 className="font-bold text-koffie-bruin mb-3">Bezorgadres</h2>
                <p className="text-gray-700">{sub.street}</p>
                <p className="text-gray-700">{sub.postal_code} {sub.city}</p>
                {sub.phone && <p className="text-gray-500 text-sm mt-1">{sub.phone}</p>}
              </div>
            )}

            {/* Acties */}
            {sub.status === 'active' && (
              <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
                <h2 className="font-bold text-koffie-bruin mb-4">Abonnement beheren</h2>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a href="/dashboard/edit"
                    className="flex-1 text-center bg-koffie-licht border-2 border-koffie-latte text-koffie-bruin py-3 rounded-xl font-semibold hover:bg-koffie-latte transition-colors"
                  >
                    ✏️ Wijzigen
                  </a>
                  <button
                    onClick={() => fetch('/api/subscription/pause', { method: 'POST' }).then(() => window.location.reload())}
                    className="flex-1 border-2 border-yellow-400 text-yellow-700 py-3 rounded-xl font-semibold hover:bg-yellow-50 transition-colors"
                  >
                    ⏸️ Pauzeren
                  </button>
                  <button
                    onClick={() => { if (confirm('Weet je zeker dat je wil opzeggen?')) fetch('/api/subscription/cancel', { method: 'POST' }).then(() => window.location.reload()); }}
                    className="flex-1 border-2 border-red-300 text-red-600 py-3 rounded-xl font-semibold hover:bg-red-50 transition-colors"
                  >
                    ✕ Opzeggen
                  </button>
                </div>
              </div>
            )}

            {sub.status === 'paused' && (
              <div className="bg-yellow-50 rounded-2xl p-6 border border-yellow-200">
                <p className="text-yellow-700 font-medium mb-3">⏸️ Je abonnement is gepauzeerd</p>
                <button
                  onClick={() => fetch('/api/subscription/resume', { method: 'POST' }).then(() => window.location.reload())}
                  className="bg-koffie-bruin text-white px-6 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors"
                >
                  ▶️ Hervatten
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium text-gray-800">{value}</span>
    </div>
  );
}
