const DALFSEN_LAT = 52.5094;
const DALFSEN_LNG = 6.2654;

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default async function handler(req, res) {
  const { postcode, housenumber } = req.query;
  if (!postcode) return res.status(400).json({ error: 'Postcode verplicht' });

  const clean = postcode.replace(/\s/g, '').toUpperCase();
  if (!/^\d{4}[A-Z]{2}$/.test(clean)) return res.status(400).json({ error: 'Ongeldig formaat' });

  const { getDb } = require('../../lib/db');
  const db = getDb();
  const radiusRow = db.prepare("SELECT value FROM settings WHERE key='free_delivery_radius_km'").get();
  const radiusKm = parseInt(radiusRow?.value || '5');

  let city = '';
  let street = '';
  let lat = null;
  let lng = null;
  let distanceKm = null;
  let withinRadius = false;

  try {
    // PDOK Locatieserver — gratis NL adresopzoek (postcode + huisnummer)
    const query = housenumber ? `${clean} ${housenumber}` : clean;
    const pdokResp = await fetch(
      `https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(query)}&fq=type:adres&rows=1`,
      { headers: { 'Accept': 'application/json' } }
    );
    if (pdokResp.ok) {
      const pdokData = await pdokResp.json();
      const doc = pdokData?.response?.docs?.[0];
      if (doc) {
        city = doc.woonplaatsnaam || doc.gemeentenaam || '';
        street = doc.straatnaam || '';
        if (doc.centroide_ll) {
          // format: "POINT(lon lat)"
          const match = doc.centroide_ll.match(/POINT\(([\d.]+)\s+([\d.]+)\)/);
          if (match) {
            lng = parseFloat(match[1]);
            lat = parseFloat(match[2]);
          }
        }
      }
    }
  } catch {}

  // Fallback: Nominatim als PDOK geen coords geeft
  if (lat === null) {
    try {
      const geoResp = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${clean}&country=NL&format=json&limit=1`,
        { headers: { 'User-Agent': 'MarioskoffieAbonnement/1.0 contact@newlin.nl' } }
      );
      if (geoResp.ok) {
        const geoData = await geoResp.json();
        if (geoData[0]) {
          lat = parseFloat(geoData[0].lat);
          lng = parseFloat(geoData[0].lon);
          if (!city) city = geoData[0].display_name?.split(',')[0] || '';
        }
      }
    } catch {}
  }

  if (lat !== null) {
    distanceKm = Math.round(haversineKm(lat, lng, DALFSEN_LAT, DALFSEN_LNG) * 10) / 10;
    withinRadius = distanceKm <= radiusKm;
  }

  return res.json({ city, street, lat, lng, distanceKm, withinRadius, radiusKm });
}
