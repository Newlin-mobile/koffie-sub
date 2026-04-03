import { useState } from 'react';
import { useRouter } from 'next/router';
import Nav from '../components/Nav';

const FREQUENCIES = [
  { value: 'biweekly', label: 'Tweewekelijks', desc: 'Om de 2 weken vers' },
  { value: 'monthly', label: 'Maandelijks', desc: 'Eén keer per maand' },
];

export async function getServerSideProps({ query }) {
  const { getDb } = require('../lib/db');
  const db = getDb();
  const products = db.prepare('SELECT id, name, description, price_cents, amount_grams, amount_label FROM products WHERE is_active=1 ORDER BY sort_order, id').all();
  const shippingRow = db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shippingCostsCents = parseInt(shippingRow?.value || '495');
  const carrierRow = db.prepare("SELECT value FROM settings WHERE key='shipping_carrier'").get();
  const shippingCarrier = carrierRow?.value || 'DPD';
  const radiusRow = db.prepare("SELECT value FROM settings WHERE key='free_delivery_radius_km'").get();
  const deliveryRadiusKm = parseInt(radiusRow?.value || '5');
  return { props: { defaultType: query.type || '', products, shippingCostsCents, shippingCarrier, deliveryRadiusKm } };
}

function formatPrice(cents) {
  return `€${(cents / 100).toFixed(2).replace('.', ',')}`;
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePostcode(pc) {
  return /^\d{4}\s?[A-Za-z]{2}$/.test(pc.trim());
}

export default function Subscribe({ defaultType, products, shippingCostsCents, shippingCarrier, deliveryRadiusKm }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [geoSuggest, setGeoSuggest] = useState(null); // { withinRadius, distanceKm }
  const [postcodeLoading, setPostcodeLoading] = useState(false);

  // Cart: { [productId]: quantity }
  const [cart, setCart] = useState(defaultType ? { [defaultType]: 1 } : {});

  const [form, setForm] = useState({
    frequency: '',
    delivery_method: '',
    name: '',
    email: '',
    password: '',
    street: '',
    house_number: '',
    postal_code: '',
    city: '',
    phone: '',
  });

  function updateForm(key, value) {
    setForm(prev => ({ ...prev, [key]: value }));
    // Clear error on change
    if (errors[key]) setErrors(prev => { const n = {...prev}; delete n[key]; return n; });
  }

  // Cart helpers
  function addToCart(productId) {
    setCart(c => ({ ...c, [productId]: (c[productId] || 0) + 1 }));
  }
  function removeFromCart(productId) {
    setCart(c => {
      const n = { ...c };
      if (n[productId] > 1) n[productId]--;
      else delete n[productId];
      return n;
    });
  }

  const cartItems = products.filter(p => (cart[p.id] || 0) > 0);
  const cartTotal = products.reduce((sum, p) => sum + (cart[p.id] || 0) * p.price_cents, 0);
  const totalItems = Object.values(cart).reduce((s, n) => s + n, 0);
  const shippingCosts = form.delivery_method === 'shipping' ? shippingCostsCents : 0;
  const totalPrice = cartTotal + shippingCosts;

  // Postcode + huisnummer lookup (geo + adres)
  async function lookupPostcode(postalCode, houseNr) {
    const clean = (postalCode || '').replace(/\s/g, '');
    if (!/^\d{4}[A-Za-z]{2}$/.test(clean)) {
      // Ongeldige postcode → reset geo
      setGeoSuggest(null);
      setForm(prev => ({ ...prev, delivery_method: '' }));
      return;
    }
    // Reset bij elke nieuwe lookup
    setGeoSuggest(null);
    setForm(prev => ({ ...prev, delivery_method: '' }));
    setPostcodeLoading(true);
    try {
      const hnParam = houseNr ? `&housenumber=${encodeURIComponent(houseNr)}` : '';
      const r = await fetch(`/api/postcode?postcode=${clean}${hnParam}`);
      const d = await r.json();
      if (d.city) setForm(prev => ({ ...prev, city: d.city }));
      if (d.street) setForm(prev => ({ ...prev, street: d.street }));
      if (d.distanceKm !== null) {
        setGeoSuggest({ withinRadius: d.withinRadius, distanceKm: d.distanceKm, radiusKm: d.radiusKm });
        setForm(prev => ({
          ...prev,
          delivery_method: d.withinRadius ? 'local' : 'shipping',
        }));
      }
    } catch {}
    setPostcodeLoading(false);
  }

  // Validation for step 4
  function validateStep4() {
    const e = {};
    if (!form.name.trim()) e.name = 'Naam is verplicht';
    if (!form.email.trim()) e.email = 'E-mailadres is verplicht';
    else if (!validateEmail(form.email)) e.email = 'Ongeldig e-mailadres';
    if (!form.password) e.password = 'Wachtwoord is verplicht';
    else if (form.password.length < 8) e.password = 'Wachtwoord moet minimaal 8 tekens zijn';
    if (!form.street.trim()) e.street = 'Straat is verplicht';
    if (!form.house_number.trim()) e.house_number = 'Huisnummer is verplicht';
    if (!form.postal_code.trim()) e.postal_code = 'Postcode is verplicht';
    else if (!validatePostcode(form.postal_code)) e.postal_code = 'Ongeldige postcode (bijv. 7722GA)';
    if (!form.city.trim()) e.city = 'Plaats is verplicht';
    return e;
  }

  function canProceed() {
    if (step === 1) return totalItems > 0;
    if (step === 2) return !!form.frequency;
    if (step === 3) {
      // Postcode + huisnummer ingevuld, en als binnen straal: keuze gemaakt
      const postcodeOk = validatePostcode(form.postal_code);
      const houseOk = !!form.house_number.trim();
      if (!postcodeOk || !houseOk) return false;
      // Als buiten straal: delivery_method is auto-shipping, altijd ok
      if (geoSuggest && !geoSuggest.withinRadius) return true;
      // Als binnen straal (of nog geen geo): keuze vereist
      return !!form.delivery_method;
    }
    if (step === 4) return Object.keys(validateStep4()).length === 0;
    return true;
  }

  function handleNext() {
    if (step === 4) {
      const e = validateStep4();
      if (Object.keys(e).length > 0) { setErrors(e); return; }
    }
    setStep(s => s + 1);
  }

  async function handleSubmit() {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/payment/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          street: `${form.street} ${form.house_number}`.trim(),
          cart,
          price_cents: cartTotal,
          coffee_type: cartItems.length === 1 ? String(cartItems[0].id) : 'mixed',
          items_json: JSON.stringify(cart),
        }),
      });
      const data = await res.json();
      if (res.ok && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        setError(data.error || 'Er ging iets mis');
        setLoading(false);
      }
    } catch {
      setError('Verbindingsfout, probeer opnieuw');
      setLoading(false);
    }
  }

  const stepLabels = ['Koffie', 'Frequentie', 'Adres', 'Gegevens', 'Betaling'];

  const inputClass = (field) =>
    `w-full border rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-koffie-bruin transition-colors ${
      errors[field] ? 'border-red-400 bg-red-50' : 'border-gray-300'
    }`;

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-koffie-bruin">Start je abonnement</h1>
          <p className="text-gray-500 text-sm mt-1">Verse koffiebonen direct aan huis</p>
        </div>

        {/* Progress */}
        {step < 6 && (
          <div className="flex items-center justify-center mb-10 gap-1">
            {stepLabels.map((label, i) => (
              <div key={i} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  i + 1 < step ? 'bg-koffie-bruin text-white' :
                  i + 1 === step ? 'bg-koffie-bruin text-white ring-4 ring-koffie-latte' :
                  'bg-gray-200 text-gray-400'
                }`}>
                  {i + 1 < step ? '✓' : i + 1}
                </div>
                <span className={`hidden sm:inline text-xs ml-1 mr-2 ${i + 1 === step ? 'text-koffie-bruin font-medium' : 'text-gray-400'}`}>{label}</span>
                {i < stepLabels.length - 1 && <div className={`w-4 h-0.5 mx-1 ${i + 1 < step ? 'bg-koffie-bruin' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-md p-6 sm:p-8 border border-koffie-licht">

          {/* Stap 1: Koffie kiezen met cart */}
          {step === 1 && (
            <div>
              <h2 className="text-xl font-bold text-koffie-bruin mb-2">Welke koffie wil je?</h2>
              <p className="text-sm text-gray-500 mb-6">Kies één of meerdere soorten — ook meerdere zakken mogelijk</p>
              <div className="space-y-3">
                {products.map((product, i) => {
                  const icons = ['🏠', '🌍', '☕', '🫘'];
                  const qty = cart[product.id] || 0;
                  return (
                    <div key={product.id} className={`rounded-xl border-2 p-4 transition-all ${qty > 0 ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200'}`}>
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{icons[i] || '☕'}</div>
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-koffie-bruin">{product.name}</div>
                          <div className="text-xs text-gray-500 truncate">{product.description}</div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-sm font-bold text-koffie-bruin">{formatPrice(product.price_cents)}</span>
                            {product.amount_label && <span className="text-xs bg-koffie-latte text-koffie-donker px-2 py-0.5 rounded-full">{product.amount_label}</span>}
                          </div>
                        </div>
                        {/* Quantity stepper */}
                        <div className="flex items-center gap-2 shrink-0">
                          {qty > 0 ? (
                            <>
                              <button
                                onClick={() => removeFromCart(product.id)}
                                className="w-9 h-9 rounded-full border-2 border-koffie-bruin text-koffie-bruin font-bold text-lg flex items-center justify-center hover:bg-koffie-bruin hover:text-white transition-colors"
                              >−</button>
                              <span className="w-6 text-center font-bold text-koffie-bruin text-lg">{qty}</span>
                              <button
                                onClick={() => addToCart(product.id)}
                                className="w-9 h-9 rounded-full bg-koffie-bruin text-white font-bold text-lg flex items-center justify-center hover:bg-koffie-donker transition-colors"
                              >+</button>
                            </>
                          ) : (
                            <button
                              onClick={() => addToCart(product.id)}
                              className="px-4 py-2 rounded-xl border-2 border-koffie-bruin text-koffie-bruin font-medium text-sm hover:bg-koffie-bruin hover:text-white transition-colors"
                            >Toevoegen</button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Cart summary */}
              {totalItems > 0 && (
                <div className="mt-5 bg-koffie-licht rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium text-koffie-bruin">{totalItems} {totalItems === 1 ? 'zak' : 'zakken'} geselecteerd</p>
                      <p className="text-xs text-gray-500">{cartItems.map(p => `${cart[p.id]}× ${p.name}`).join(', ')}</p>
                    </div>
                    <p className="font-bold text-xl text-koffie-bruin">{formatPrice(cartTotal)}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Stap 2: Frequentie */}
          {step === 2 && (
            <div>
              <h2 className="text-xl font-bold text-koffie-bruin mb-6">Hoe vaak wil je koffie ontvangen?</h2>
              <div className="space-y-3">
                {FREQUENCIES.map(f => (
                  <button
                    key={f.value}
                    onClick={() => updateForm('frequency', f.value)}
                    className={`w-full p-4 rounded-xl border-2 text-left flex justify-between items-center transition-all ${form.frequency === f.value ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}
                  >
                    <div>
                      <div className="font-bold text-koffie-bruin">{f.label}</div>
                      <div className="text-sm text-gray-500">{f.desc}</div>
                    </div>
                    <div className="text-koffie-bruin font-bold">{formatPrice(cartTotal)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stap 3: Postcode check → bepaalt levering */}
          {step === 3 && (
            <div>
              <h2 className="text-xl font-bold text-koffie-bruin mb-2">Waar moet de koffie naartoe?</h2>
              <p className="text-sm text-gray-500 mb-6">We checken of gratis bezorging mogelijk is</p>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Postcode *</label>
                    <div className="relative">
                      <input
                        type="text"
                        value={form.postal_code}
                        onChange={async e => {
                          updateForm('postal_code', e.target.value);
                          await lookupPostcode(e.target.value, form.house_number);
                        }}
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-koffie-bruin"
                        placeholder="7722 GA"
                        maxLength={7}
                      />
                      {postcodeLoading && <span className="absolute right-3 top-3 text-gray-400 text-xs">🔍</span>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Huisnummer *</label>
                    <input
                      type="text"
                      value={form.house_number}
                      onChange={async e => {
                        updateForm('house_number', e.target.value);
                        if (e.target.value.trim()) {
                          await lookupPostcode(form.postal_code, e.target.value);
                        }
                      }}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-koffie-bruin"
                      placeholder="12B"
                    />
                  </div>
                </div>

                {form.city && (
                  <div className="text-sm text-gray-500">📍 {form.city}</div>
                )}

                {/* Geo resultaat + levering keuze */}
                {geoSuggest && (
                  <div className="mt-2">
                    {geoSuggest.withinRadius ? (
                      <>
                        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
                          <p className="text-green-800 font-medium">🚴 Gratis bezorging beschikbaar!</p>
                          <p className="text-green-700 text-sm">Je woont op {geoSuggest.distanceKm}km van Dalfsen — binnen het bezorggebied ({geoSuggest.radiusKm}km).</p>
                        </div>
                        <p className="text-sm font-medium text-gray-700 mb-3">Kies jouw bezorgvoorkeur:</p>
                        <div className="space-y-3">
                          <button
                            onClick={() => updateForm('delivery_method', 'local')}
                            className={`w-full p-4 rounded-xl border-2 text-left transition-all ${form.delivery_method === 'local' ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-bold text-koffie-bruin">🚴 Bezorging aan huis</div>
                                <div className="text-xs text-gray-500 mt-1">Mario brengt het persoonlijk · eerste week van de maand</div>
                              </div>
                              <div className="text-green-600 font-bold text-sm">Gratis</div>
                            </div>
                          </button>
                          <button
                            onClick={() => updateForm('delivery_method', 'shipping')}
                            className={`w-full p-4 rounded-xl border-2 text-left transition-all ${form.delivery_method === 'shipping' ? 'border-koffie-bruin bg-koffie-licht' : 'border-gray-200 hover:border-koffie-latte'}`}
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-bold text-koffie-bruin">📦 Toch per post</div>
                                <div className="text-xs text-gray-500 mt-1">Geleverd via {shippingCarrier}</div>
                              </div>
                              <div className="text-koffie-bruin font-bold text-sm">+€{(shippingCostsCents / 100).toFixed(2).replace('.', ',')}</div>
                            </div>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                        <p className="text-blue-800 font-medium">📦 Verzending via {shippingCarrier}</p>
                        <p className="text-blue-700 text-sm">Je woont op {geoSuggest.distanceKm}km van Dalfsen — buiten het gratis bezorggebied ({geoSuggest.radiusKm}km). Je koffie wordt opgestuurd.</p>
                      </div>
                    )}
                  </div>
                )}

                {!geoSuggest && validatePostcode(form.postal_code) && !postcodeLoading && (
                  <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-600">
                    Postcode wordt gecontroleerd...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Stap 4: Gegevens met validatie */}
          {step === 4 && (
            <div>
              <h2 className="text-xl font-bold text-koffie-bruin mb-6">Jouw gegevens</h2>
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Naam *</label>
                    <input type="text" value={form.name} onChange={e => updateForm('name', e.target.value)}
                      className={inputClass('name')} placeholder="Jan de Vries" />
                    {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Telefoon</label>
                    <input type="tel" value={form.phone} onChange={e => updateForm('phone', e.target.value)}
                      className={inputClass('phone')} placeholder="06-12345678" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-mailadres *</label>
                  <input type="email" value={form.email} onChange={e => updateForm('email', e.target.value)}
                    className={inputClass('email')} placeholder="jouw@email.nl" />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Wachtwoord * <span className="font-normal text-gray-400">(voor jouw klantportaal)</span></label>
                  <input type="password" value={form.password} onChange={e => updateForm('password', e.target.value)}
                    className={inputClass('password')} placeholder="Minimaal 8 tekens" />
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                  {!errors.password && form.password && form.password.length < 8 && (
                    <p className="text-orange-500 text-xs mt-1">Nog {8 - form.password.length} tekens nodig</p>
                  )}
                  {!errors.password && form.password && form.password.length >= 8 && (
                    <p className="text-green-600 text-xs mt-1">✓ Wachtwoord sterk genoeg</p>
                  )}
                </div>

                <hr className="border-koffie-licht" />
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-3">Bezorgadres</p>
                  {/* Postcode + huisnummer al ingevuld in stap 3 */}
                  <div className="bg-koffie-licht rounded-lg px-4 py-3 text-sm text-gray-700 mb-3 flex items-center justify-between">
                    <span>📍 {form.postal_code} {form.house_number}{form.city ? `, ${form.city}` : ''}</span>
                    <button onClick={() => setStep(3)} className="text-koffie-bruin text-xs underline">wijzigen</button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Straatnaam *</label>
                  <input type="text" value={form.street} onChange={e => updateForm('street', e.target.value)}
                    className={inputClass('street')} placeholder="Stationsstraat" />
                  {errors.street && <p className="text-red-500 text-xs mt-1">{errors.street}</p>}
                  {!errors.street && form.street && <p className="text-green-600 text-xs mt-1">✓ Automatisch ingevuld</p>}
                </div>
              </div>
            </div>
          )}

          {/* Stap 5: Overzicht & Betaling */}
          {step === 5 && (
            <div>
              <h2 className="text-xl font-bold text-koffie-bruin mb-6">Overzicht & Betaling</h2>
              <div className="bg-koffie-licht rounded-xl p-5 mb-6 space-y-2">
                {/* Cart items */}
                {cartItems.map(p => (
                  <div key={p.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">{cart[p.id]}× {p.name}{p.amount_label ? ` (${p.amount_label})` : ''}</span>
                    <span>{formatPrice(p.price_cents * cart[p.id])}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Frequentie</span>
                  <span className="font-medium">{FREQUENCIES.find(f => f.value === form.frequency)?.label}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Levering</span>
                  <span className="font-medium">{form.delivery_method === 'local' ? '🚴 Bezorging aan huis (gratis)' : `📦 ${shippingCarrier}`}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Adres</span>
                  <span className="font-medium">{form.street} {form.house_number}, {form.city}</span>
                </div>
                <hr className="border-koffie-latte" />
                {shippingCosts > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Verzendkosten</span>
                    <span>{formatPrice(shippingCosts)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-koffie-bruin text-lg pt-1">
                  <span>Totaal per levering</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="text-xs text-gray-400 text-right">incl. BTW</div>
              </div>
              {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-koffie-bruin text-white py-4 rounded-xl font-bold text-lg hover:bg-koffie-donker transition-colors disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {loading ? 'Doorsturen naar betaling...' : <><span>🔒</span><span>Betalen via iDEAL / creditcard</span></>}
              </button>
              <p className="text-xs text-gray-400 text-center mt-3">
                Veilige betaling via Mollie · Je kunt altijd opzeggen
              </p>
            </div>
          )}

          {/* Stap 6: Succes */}
          {step === 6 && (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-koffie-bruin mb-3">Gelukt! Abonnement aangemaakt</h2>
              <p className="text-gray-600 mb-2">Welkom bij Mario&apos;s Koffie! Je eerste levering staat gepland.</p>
              <p className="text-sm text-gray-500 mb-8">Je ontvangt een bevestiging op <strong>{form.email}</strong></p>
              <a href="/dashboard" className="inline-block bg-koffie-bruin text-white px-8 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors">
                Naar mijn abonnement →
              </a>
            </div>
          )}

          {/* Navigatie knoppen */}
          {step < 5 && (
            <div className="flex justify-between mt-8 pt-6 border-t border-koffie-licht">
              {step > 1 ? (
                <button onClick={() => setStep(s => s - 1)} className="text-gray-500 hover:text-gray-700 font-medium">
                  ← Terug
                </button>
              ) : <div />}
              <button
                onClick={handleNext}
                disabled={!canProceed()}
                className="bg-koffie-bruin text-white px-8 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {step === 4 ? 'Naar betaling →' : 'Volgende →'}
              </button>
            </div>
          )}
          {step === 5 && (
            <div className="flex justify-start mt-4">
              <button onClick={() => setStep(4)} className="text-gray-500 hover:text-gray-700 font-medium text-sm">
                ← Gegevens aanpassen
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
