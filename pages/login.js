import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Nav from '../components/Nav';

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (res.ok) {
      router.push(data.role === 'admin' ? '/admin' : '/dashboard');
    } else {
      setError(data.error || 'Inloggen mislukt');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="flex items-center justify-center min-h-[80vh] px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">☕</div>
            <h1 className="text-2xl font-bold text-koffie-bruin">Welkom terug</h1>
            <p className="text-gray-500 text-sm mt-1">Log in om je abonnement te beheren</p>
          </div>
          <div className="bg-white rounded-2xl shadow-md p-8 border border-koffie-licht">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">E-mailadres</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={e => setForm({...form, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-koffie-bruin"
                  placeholder="jouw@email.nl"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Wachtwoord</label>
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={e => setForm({...form, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-koffie-bruin"
                  placeholder="••••••••"
                />
              </div>
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-koffie-bruin text-white py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors disabled:opacity-50"
              >
                {loading ? 'Even wachten...' : 'Inloggen'}
              </button>
            </form>
            <p className="text-center text-sm text-gray-500 mt-6">
              Nog geen abonnement?{' '}
              <Link href="/subscribe" className="text-koffie-bruin font-medium hover:underline">
                Start hier
              </Link>
            </p>
          </div>
          <div className="mt-6 bg-koffie-licht rounded-xl p-4 text-sm text-gray-600">
            <p className="font-medium mb-1">Demo accounts:</p>
            <p>🛠️ Admin: mario@marioskoffie.nl / Mario2026!</p>
            <p>👤 Klant: demo@koffie.nl / Demo2026!</p>
          </div>
        </div>
      </div>
    </div>
  );
}
