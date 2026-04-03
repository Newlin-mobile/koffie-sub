import { useState } from 'react';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };
  const db = getDb();
  const products = db.prepare('SELECT * FROM products ORDER BY sort_order, id').all();
  return { props: { user, products } };
}

const emptyForm = { id: null, name: '', description: '', price: '', amount_label: '', sort_order: 0 };

export default function AdminProducts({ user, products: initial }) {
  const [products, setProducts] = useState(initial);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  async function reload() {
    const r = await fetch('/api/admin/products');
    setProducts(await r.json());
  }

  function startEdit(p) {
    setForm({
      id: p.id,
      name: p.name,
      description: p.description || '',
      price: (p.price_cents / 100).toFixed(2),
      amount_label: p.amount_label || '',
      sort_order: p.sort_order,
    });
    setEditing(true);
  }

  function startNew() {
    setForm(emptyForm);
    setEditing(true);
  }

  async function save() {
    setSaving(true);
    const body = {
      ...form,
      price_cents: parseFloat(form.price),
      is_active: 1,
    };
    const method = form.id ? 'PUT' : 'POST';
    const res = await fetch('/api/admin/products', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      setMsg('Opgeslagen ✓');
      setEditing(false);
      await reload();
    }
    setSaving(false);
    setTimeout(() => setMsg(''), 2000);
  }

  async function toggleActive(p) {
    await fetch('/api/admin/products', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: p.id, name: p.name, description: p.description,
        price_cents: p.price_cents, is_active: p.is_active ? 0 : 1,
        sort_order: p.sort_order, amount_label: p.amount_label,
      }),
    });
    await reload();
  }

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-koffie-bruin">Producten beheren</h1>
            <p className="text-gray-500 text-sm">Koffiesoorten die klanten kunnen bestellen</p>
          </div>
          <button onClick={startNew} className="bg-koffie-bruin text-white px-5 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors">
            + Nieuw product
          </button>
        </div>

        {msg && <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">{msg}</div>}

        {/* Formulier */}
        {editing && (
          <div className="bg-white rounded-2xl p-6 border-2 border-koffie-latte shadow-md mb-6">
            <h2 className="font-bold text-koffie-bruin mb-4">{form.id ? 'Bewerken' : 'Nieuw product'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Naam *</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  placeholder="Mario's Huismixen" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Beschrijving</label>
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  rows={3} className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  placeholder="3 soorten koffie gecombineerd..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prijs per levering (€) *</label>
                  <input type="number" step="0.01" min="0" value={form.price} onChange={e => setForm({...form, price: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                    placeholder="25.00" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hoeveelheid label</label>
                  <input type="text" value={form.amount_label} onChange={e => setForm({...form, amount_label: e.target.value})}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                    placeholder="bijv. 3×500g, 1kg, 250g..." />
                  <p className="text-xs text-gray-400 mt-1">Wordt getoond op productkaart voor klanten</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sorteervolgorde</label>
                <input type="number" min="0" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value)})}
                  className="w-24 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none" />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={save} disabled={saving || !form.name || !form.price}
                  className="bg-koffie-bruin text-white px-6 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40">
                  {saving ? 'Opslaan...' : 'Opslaan'}
                </button>
                <button onClick={() => setEditing(false)} className="border border-gray-300 px-6 py-2 rounded-lg text-gray-600 hover:bg-gray-50">
                  Annuleren
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Producten lijst */}
        <div className="space-y-3">
          {products.map(p => (
            <div key={p.id} className={`bg-white rounded-xl p-5 border ${p.is_active ? 'border-koffie-licht' : 'border-gray-200 opacity-60'} shadow-sm`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-koffie-bruin">{p.name}</h3>
                    {p.amount_label && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-koffie-latte text-koffie-donker font-medium">
                        {p.amount_label}
                      </span>
                    )}
                    <span className={`text-xs px-2 py-0.5 rounded-full ${p.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {p.is_active ? 'Actief' : 'Inactief'}
                    </span>
                  </div>
                  {p.description && <p className="text-sm text-gray-500 mb-2">{p.description}</p>}
                  <p className="text-lg font-bold text-koffie-bruin">
                    €{(p.price_cents / 100).toFixed(2).replace('.', ',')}
                    {p.amount_label && <span className="text-sm font-normal text-gray-500"> / {p.amount_label}</span>}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(p)} className="text-sm px-3 py-1 border border-koffie-latte text-koffie-bruin rounded-lg hover:bg-koffie-licht transition-colors">
                    Bewerken
                  </button>
                  <button onClick={() => toggleActive(p)} className={`text-sm px-3 py-1 rounded-lg transition-colors ${p.is_active ? 'border border-red-200 text-red-500 hover:bg-red-50' : 'border border-green-200 text-green-600 hover:bg-green-50'}`}>
                    {p.is_active ? 'Deactiveer' : 'Activeer'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
