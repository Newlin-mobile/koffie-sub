import { useState } from 'react';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user) return { redirect: { destination: '/login', permanent: false } };
  if (user.role === 'admin') return { redirect: { destination: '/admin', permanent: false } };

  const db = getDb();
  const dbUser = db.prepare('SELECT id, name, email FROM users WHERE id=?').get(user.id);
  const address = db.prepare('SELECT * FROM addresses WHERE user_id=?').get(user.id);
  return { props: { user, dbUser, address: address || null } };
}

export default function Profile({ user, dbUser, address }) {
  const [nameForm, setNameForm] = useState({ name: dbUser.name });
  const [addrForm, setAddrForm] = useState({
    street: address?.street || '',
    postal_code: address?.postal_code || '',
    city: address?.city || '',
    phone: address?.phone || '',
  });
  const [pwForm, setPwForm] = useState({ current: '', password: '', confirm: '' });
  const [msgs, setMsgs] = useState({});
  const [loading, setLoading] = useState({});

  function setMsg(key, msg) {
    setMsgs(prev => ({ ...prev, [key]: msg }));
    setTimeout(() => setMsgs(prev => ({ ...prev, [key]: '' })), 3000);
  }

  async function saveProfile() {
    setLoading(l => ({ ...l, profile: true }));
    const res = await fetch('/api/profile/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: nameForm.name }),
    });
    const d = await res.json();
    setMsg('profile', res.ok ? '✓ Opgeslagen' : d.error);
    setLoading(l => ({ ...l, profile: false }));
  }

  async function saveAddress() {
    setLoading(l => ({ ...l, address: true }));
    const res = await fetch('/api/profile/address', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(addrForm),
    });
    const d = await res.json();
    setMsg('address', res.ok ? '✓ Opgeslagen' : d.error);
    setLoading(l => ({ ...l, address: false }));
  }

  async function savePassword() {
    if (pwForm.password !== pwForm.confirm) return setMsg('password', 'Wachtwoorden komen niet overeen');
    if (pwForm.password.length < 6) return setMsg('password', 'Minimaal 6 tekens');
    setLoading(l => ({ ...l, password: true }));
    const res = await fetch('/api/profile/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current: pwForm.current, password: pwForm.password }),
    });
    const d = await res.json();
    if (res.ok) {
      setMsg('password', '✓ Wachtwoord gewijzigd');
      setPwForm({ current: '', password: '', confirm: '' });
    } else {
      setMsg('password', d.error);
    }
    setLoading(l => ({ ...l, password: false }));
  }

  async function lookupPostcode(code) {
    const clean = code.replace(/\s/g, '');
    if (!/^\d{4}[A-Za-z]{2}$/.test(clean)) return;
    try {
      const r = await fetch(`/api/postcode?postcode=${clean}`);
      const d = await r.json();
      if (d.city) setAddrForm(prev => ({ ...prev, city: d.city }));
    } catch {}
  }

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="flex items-center gap-3 mb-6">
          <a href="/dashboard" className="text-gray-400 hover:text-koffie-bruin text-sm">← Mijn abonnement</a>
        </div>
        <h1 className="text-2xl font-bold text-koffie-bruin mb-8">Mijn gegevens</h1>

        <div className="space-y-6">
          {/* Naam */}
          <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
            <h2 className="font-bold text-koffie-bruin mb-4">Naam</h2>
            <div className="flex gap-3">
              <input type="text" value={nameForm.name} onChange={e => setNameForm({ name: e.target.value })}
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none text-sm" />
              <button onClick={saveProfile} disabled={loading.profile}
                className="bg-koffie-bruin text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40">
                {loading.profile ? '...' : 'Opslaan'}
              </button>
            </div>
            {msgs.profile && <p className={`text-sm mt-2 ${msgs.profile.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>{msgs.profile}</p>}
            <p className="text-xs text-gray-400 mt-2">E-mailadres: {dbUser.email}</p>
          </div>

          {/* Adres */}
          <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
            <h2 className="font-bold text-koffie-bruin mb-4">Bezorgadres</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-700">Straat + huisnummer</label>
                <input type="text" value={addrForm.street} onChange={e => setAddrForm({...addrForm, street: e.target.value})}
                  className="w-full mt-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  placeholder="Stationsstraat 12" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-gray-700">Postcode</label>
                  <input type="text" value={addrForm.postal_code}
                    onChange={e => { setAddrForm({...addrForm, postal_code: e.target.value}); lookupPostcode(e.target.value); }}
                    className="w-full mt-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                    placeholder="7722 GA" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Plaats</label>
                  <input type="text" value={addrForm.city} onChange={e => setAddrForm({...addrForm, city: e.target.value})}
                    className="w-full mt-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                    placeholder="Dalfsen" />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Telefoon</label>
                <input type="tel" value={addrForm.phone} onChange={e => setAddrForm({...addrForm, phone: e.target.value})}
                  className="w-full mt-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none"
                  placeholder="06-12345678" />
              </div>
              <button onClick={saveAddress} disabled={loading.address}
                className="bg-koffie-bruin text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40">
                {loading.address ? 'Opslaan...' : 'Adres opslaan'}
              </button>
              {msgs.address && <p className={`text-sm ${msgs.address.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>{msgs.address}</p>}
            </div>
          </div>

          {/* Wachtwoord */}
          <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
            <h2 className="font-bold text-koffie-bruin mb-4">Wachtwoord wijzigen</h2>
            <div className="space-y-3">
              <input type="password" value={pwForm.current} onChange={e => setPwForm({...pwForm, current: e.target.value})}
                placeholder="Huidig wachtwoord"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none" />
              <input type="password" value={pwForm.password} onChange={e => setPwForm({...pwForm, password: e.target.value})}
                placeholder="Nieuw wachtwoord (min. 6 tekens)"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none" />
              <input type="password" value={pwForm.confirm} onChange={e => setPwForm({...pwForm, confirm: e.target.value})}
                placeholder="Herhaal nieuw wachtwoord"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-koffie-bruin focus:outline-none" />
              <button onClick={savePassword} disabled={loading.password || !pwForm.current || !pwForm.password}
                className="bg-koffie-bruin text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40">
                {loading.password ? 'Wijzigen...' : 'Wachtwoord wijzigen'}
              </button>
              {msgs.password && <p className={`text-sm ${msgs.password.startsWith('✓') ? 'text-green-600' : 'text-red-500'}`}>{msgs.password}</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
