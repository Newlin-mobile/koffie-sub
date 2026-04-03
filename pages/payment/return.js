import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Nav from '../../components/Nav';

export default function PaymentReturn() {
  const router = useRouter();
  const { token } = router.query;
  const [status, setStatus] = useState('loading');
  const [retries, setRetries] = useState(0);

  useEffect(() => {
    if (!token) return;
    // Poll payment status via token
    let attempts = 0;
    const interval = setInterval(async () => {
      attempts++;
      try {
        const res = await fetch(`/api/payment/status?token=${token}`);
        const data = await res.json();
        if (data.status === 'paid') {
          clearInterval(interval);
          setStatus('success');
          // Auto-login: redirect to dashboard
          setTimeout(() => router.push('/dashboard'), 2000);
        } else if (data.status === 'failed' || data.status === 'canceled' || data.status === 'expired') {
          clearInterval(interval);
          setStatus('failed');
        } else if (attempts >= 10) {
          clearInterval(interval);
          setStatus('pending');
        }
      } catch {
        if (attempts >= 10) { clearInterval(interval); setStatus('error'); }
      }
      setRetries(attempts);
    }, 2000);
    return () => clearInterval(interval);
  }, [token]);

  return (
    <div className="min-h-screen">
      <Nav />
      <div className="flex items-center justify-center min-h-[80vh] px-4">
        <div className="text-center max-w-md">
          {status === 'loading' && (
            <>
              <div className="text-5xl mb-4 animate-bounce">☕</div>
              <h1 className="text-xl font-bold text-koffie-bruin mb-2">Betaling verwerken...</h1>
              <p className="text-gray-500 text-sm">Even geduld, we controleren je betaling ({retries}/10)</p>
            </>
          )}
          {status === 'success' && (
            <>
              <div className="text-6xl mb-4">🎉</div>
              <h1 className="text-2xl font-bold text-koffie-bruin mb-3">Betaling geslaagd!</h1>
              <p className="text-gray-600 mb-2">Welkom bij Mario&apos;s Koffie!</p>
              <p className="text-sm text-gray-500">Je wordt doorgestuurd naar je dashboard...</p>
            </>
          )}
          {status === 'failed' && (
            <>
              <div className="text-5xl mb-4">❌</div>
              <h1 className="text-xl font-bold text-koffie-bruin mb-3">Betaling niet geslaagd</h1>
              <p className="text-gray-500 mb-6">Je betaling is geannuleerd of mislukt. Probeer het opnieuw.</p>
              <a href="/subscribe" className="inline-block bg-koffie-bruin text-white px-8 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors">
                Opnieuw proberen
              </a>
            </>
          )}
          {status === 'pending' && (
            <>
              <div className="text-5xl mb-4">⏳</div>
              <h1 className="text-xl font-bold text-koffie-bruin mb-3">Betaling in behandeling</h1>
              <p className="text-gray-500 mb-6">Je betaling wordt verwerkt. Je ontvangt een bevestiging zodra dit klaar is.</p>
              <a href="/" className="inline-block bg-koffie-licht text-koffie-bruin px-8 py-3 rounded-xl font-semibold">
                Terug naar home
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
