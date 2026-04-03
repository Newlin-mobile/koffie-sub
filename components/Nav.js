import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export default function Nav({ user }) {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-koffie-bruin text-white shadow-md no-print">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <Image src="/mario-logo.png" alt="Mario's Koffie" width={40} height={40} className="rounded-lg" />
          <span className="font-bold text-lg tracking-wide hidden sm:inline">Mario&apos;s Koffie</span>
        </Link>
        <div className="hidden sm:flex items-center gap-4 text-sm">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <>
                  <Link href="/admin" className="hover:text-koffie-latte">Dashboard</Link>
                  <Link href="/admin/deliveries" className="hover:text-koffie-latte">Bezorglijst</Link>
                  <Link href="/admin/customers" className="hover:text-koffie-latte">Klanten</Link>
                  <Link href="/admin/products" className="hover:text-koffie-latte">Producten</Link>
                  <Link href="/admin/settings" className="hover:text-koffie-latte">⚙️</Link>
                </>
              ) : (
                <Link href="/dashboard" className="hover:text-koffie-latte">Mijn abonnement</Link>
              )}
              <a href="/api/auth/logout" className="hover:text-koffie-latte">Uitloggen</a>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-koffie-latte">Inloggen</Link>
              <Link href="/subscribe" className="bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors">
                Start abonnement
              </Link>
            </>
          )}
        </div>
        <button className="sm:hidden" onClick={() => setOpen(!open)}>
          <span className="text-2xl">{open ? '✕' : '☰'}</span>
        </button>
      </div>
      {open && (
        <div className="sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3">
          {user ? (
            <>
              {user.role === 'admin' ? (
                <>
                  <Link href="/admin" onClick={() => setOpen(false)}>📊 Dashboard</Link>
                  <Link href="/admin/deliveries" onClick={() => setOpen(false)}>📋 Bezorglijst</Link>
                  <Link href="/admin/customers" onClick={() => setOpen(false)}>👤 Klanten</Link>
                  <Link href="/admin/products" onClick={() => setOpen(false)}>☕ Producten</Link>
                  <Link href="/admin/settings" onClick={() => setOpen(false)}>⚙️ Instellingen</Link>
                </>
              ) : (
                <Link href="/dashboard" onClick={() => setOpen(false)}>Mijn abonnement</Link>
              )}
              <a href="/api/auth/logout" className="text-red-300">Uitloggen</a>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setOpen(false)}>Inloggen</Link>
              <Link href="/subscribe" onClick={() => setOpen(false)} className="bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center">
                Start abonnement
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
