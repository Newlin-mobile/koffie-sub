import { useEffect, useRef } from 'react';
import Head from 'next/head';
import Nav from '../../components/Nav';
import { getUser } from '../../lib/auth';
import { getDb } from '../../lib/db';

const DALFSEN = [52.5094, 6.2654];

async function geocodeAddress(street, postalCode, city) {
  try {
    const query = `${street}, ${postalCode} ${city}`;
    const resp = await fetch(
      `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(query)}&fq=type:adres&rows=1`,
      { headers: { 'Accept': 'application/json' } }
    );
    if (!resp.ok) return null;
    const data = await resp.json();
    const doc = data?.response?.docs?.[0];
    if (doc?.centroide_ll) {
      const match = doc.centroide_ll.match(/POINT\(([\d.]+)\s+([\d.]+)\)/);
      if (match) return [parseFloat(match[2]), parseFloat(match[1])]; // [lat, lng]
    }
  } catch {}
  return null;
}

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  if (!user || user.role !== 'admin') return { redirect: { destination: '/login', permanent: false } };

  const db = getDb();
  const addresses = db.prepare(`
    SELECT u.name, a.street, a.city, a.postal_code, a.phone,
           p.name as product_name, p.amount_label, s.frequency
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'local'
    ORDER BY u.name
  `).all();

  // Geocode alle adressen parallel
  const geocoded = await Promise.all(
    addresses.map(async (a) => {
      const coords = a.street && a.postal_code
        ? await geocodeAddress(a.street, a.postal_code, a.city)
        : null;
      return { ...a, coords };
    })
  );

  return { props: { user, addresses: geocoded } };
}

export default function Route({ user, addresses }) {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);

  const validAddresses = addresses.filter(a => a.street && a.city);
  const geocodedAddresses = addresses.filter(a => a.coords);

  const googleMapsUrl = validAddresses.length > 0
    ? `https://www.google.com/maps/dir/${
        ['Dalfsen', ...validAddresses.map(a => `${a.street}, ${a.postal_code} ${a.city}`), 'Dalfsen']
          .map(encodeURIComponent).join('/')
      }`
    : 'https://maps.google.com/?q=Dalfsen';

  useEffect(() => {
    if (mapInstance.current) return; // al geïnitialiseerd
    if (typeof window === 'undefined' || !window.L) return;

    const L = window.L;
    const map = L.map(mapRef.current).setView(DALFSEN, 12);
    mapInstance.current = map;

    // OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Mario's locatie (startpunt)
    const marioIcon = L.divIcon({
      html: `<div style="background:#6B4423;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">☕</div>`,
      iconSize: [36, 36], iconAnchor: [18, 18], className: ''
    });
    L.marker(DALFSEN, { icon: marioIcon })
      .addTo(map)
      .bindPopup('<strong>Mario\'s Koffie</strong><br>Dalfsen — startpunt');

    // Klant markers
    geocodedAddresses.forEach((a, i) => {
      const num = i + 1;
      const icon = L.divIcon({
        html: `<div style="background:#C8956C;color:white;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25)">${num}</div>`,
        iconSize: [30, 30], iconAnchor: [15, 15], className: ''
      });
      L.marker(a.coords, { icon })
        .addTo(map)
        .bindPopup(`
          <strong>${a.name}</strong><br>
          ${a.street}, ${a.postal_code} ${a.city}<br>
          ${a.product_name ? `<em>${a.product_name}${a.amount_label ? ` (${a.amount_label})` : ''}</em>` : ''}
          ${a.phone ? `<br>📞 ${a.phone}` : ''}
        `);
    });

    // Pas kaart aan zodat alle markers zichtbaar zijn
    if (geocodedAddresses.length > 0) {
      const allCoords = [DALFSEN, ...geocodedAddresses.map(a => a.coords)];
      map.fitBounds(allCoords, { padding: [40, 40] });
    }
  }, [geocodedAddresses]);

  // Laad Leaflet via script tag als nog niet aanwezig
  useEffect(() => {
    if (window.L) {
      // Trigger map init
      const event = new Event('leaflet-ready');
      window.dispatchEvent(event);
      return;
    }
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => {
      // Re-run map init effect
      if (mapRef.current && !mapInstance.current) {
        const L = window.L;
        const map = L.map(mapRef.current).setView(DALFSEN, 12);
        mapInstance.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        const marioIcon = L.divIcon({
          html: `<div style="background:#6B4423;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">☕</div>`,
          iconSize: [36, 36], iconAnchor: [18, 18], className: ''
        });
        L.marker(DALFSEN, { icon: marioIcon })
          .addTo(map)
          .bindPopup('<strong>Mario\'s Koffie</strong><br>Dalfsen — startpunt');

        geocodedAddresses.forEach((a, i) => {
          const num = i + 1;
          const icon = L.divIcon({
            html: `<div style="background:#C8956C;color:white;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25)">${num}</div>`,
            iconSize: [30, 30], iconAnchor: [15, 15], className: ''
          });
          L.marker(a.coords, { icon })
            .addTo(map)
            .bindPopup(`
              <strong>${a.name}</strong><br>
              ${a.street}, ${a.postal_code} ${a.city}<br>
              ${a.product_name ? `<em>${a.product_name}${a.amount_label ? ` (${a.amount_label})` : ''}</em>` : ''}
              ${a.phone ? `<br>📞 ${a.phone}` : ''}
            `);
        });

        if (geocodedAddresses.length > 0) {
          const allCoords = [DALFSEN, ...geocodedAddresses.map(a => a.coords)];
          map.fitBounds(allCoords, { padding: [40, 40] });
        }
      }
    };
    document.head.appendChild(script);
  }, []);

  return (
    <div className="min-h-screen">
      <Nav user={user} />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-koffie-bruin">Route plannen 🗺️</h1>
            <p className="text-gray-500">{addresses.length} bezorgadressen · {geocodedAddresses.length} op kaart</p>
          </div>
          <a
            href={googleMapsUrl}
            target="_blank" rel="noopener noreferrer"
            className="bg-koffie-bruin text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-koffie-donker transition-colors"
          >
            Open route in Google Maps →
          </a>
        </div>

        {/* Leaflet kaart */}
        <div className="rounded-2xl overflow-hidden border border-koffie-licht shadow-md mb-6" style={{ height: '450px' }}>
          {validAddresses.length === 0 ? (
            <div className="h-full flex items-center justify-center bg-koffie-licht">
              <div className="text-center text-gray-500">
                <div className="text-4xl mb-3">🗺️</div>
                <p>Geen bezorgadressen gevonden</p>
              </div>
            </div>
          ) : (
            <div ref={mapRef} style={{ height: '100%', width: '100%' }} />
          )}
        </div>

        {geocodedAddresses.length < validAddresses.length && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm text-yellow-800">
            ⚠️ {validAddresses.length - geocodedAddresses.length} adres(sen) konden niet worden gevonden op de kaart — controleer de adressen in klantbeheer.
          </div>
        )}

        {validAddresses.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-800 flex items-center gap-3">
            <span className="text-xl">💡</span>
            <span>Klik op <strong>Open route in Google Maps</strong> voor turn-by-turn navigatie met alle {validAddresses.length} stops.</span>
          </div>
        )}

        {/* Adressen lijst */}
        <div className="bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm">
          <h2 className="font-bold text-koffie-bruin mb-4">Bezorgadressen ({addresses.length})</h2>
          {addresses.length === 0 && (
            <p className="text-gray-500 text-center py-8">Geen actieve lokale abonnementen</p>
          )}
          <div className="space-y-0">
            {addresses.map((a, i) => (
              <div key={i} className="flex items-start gap-4 py-4 border-b border-koffie-licht last:border-0">
                <div className={`w-8 h-8 rounded-full text-white text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5 ${a.coords ? 'bg-koffie-bruin' : 'bg-gray-300'}`}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-koffie-bruin">{a.name}</p>
                  <p className="text-sm text-gray-600">{a.street}, {a.postal_code} {a.city}</p>
                  {a.phone && (
                    <a href={`tel:${a.phone}`} className="text-xs text-koffie-bruin hover:underline">
                      📞 {a.phone}
                    </a>
                  )}
                </div>
                <div className="text-right text-sm shrink-0">
                  <p className="font-medium text-koffie-bruin">{a.product_name || ''}</p>
                  {a.amount_label && <p className="text-xs text-gray-400">{a.amount_label}</p>}
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(`${a.street}, ${a.postal_code} ${a.city}`)}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-xs text-blue-500 hover:underline mt-1 inline-block"
                  >
                    📍 Navigeer
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
