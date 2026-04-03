import Link from 'next/link';
import Image from 'next/image';
import Nav from '../components/Nav';
import { getUser } from '../lib/auth';

export async function getServerSideProps({ req }) {
  const user = await getUser(req);
  const { getDb } = require('../lib/db');
  const db = getDb();
  const products = db.prepare('SELECT * FROM products WHERE is_active=1 ORDER BY sort_order, id').all();
  const shippingRow = db.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get();
  const shippingCostsCents = parseInt(shippingRow?.value || '495');
  const carrierRow = db.prepare("SELECT value FROM settings WHERE key='shipping_carrier'").get();
  const shippingCarrier = carrierRow?.value || 'PostNL';
  const radiusRow = db.prepare("SELECT value FROM settings WHERE key='free_delivery_radius_km'").get();
  const deliveryRadiusKm = parseInt(radiusRow?.value || '5');
  return { props: { user: user || null, products, shippingCostsCents, shippingCarrier, deliveryRadiusKm } };
}

export default function Home({ user, products, shippingCostsCents, shippingCarrier, deliveryRadiusKm }) {
  return (
    <div className="min-h-screen">
      <Nav user={user} />

      {/* Hero */}
      <section className="bg-gradient-to-b from-koffie-bruin to-koffie-donker text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="flex justify-center mb-6">
            <Image src="/mario-logo.png" alt="Mario's Koffie" width={100} height={100} className="rounded-2xl shadow-lg" />
          </div>
          <p className="text-koffie-latte font-medium mb-3 tracking-widest text-sm uppercase">Mario&apos;s Koffie · Dalfsen</p>
          <h1 className="text-3xl sm:text-5xl font-bold mb-6 leading-tight">
            Verse koffiebonen,<br />bezorgd aan huis in Dalfsen
          </h1>
          <p className="text-lg sm:text-xl text-gray-200 mb-8 max-w-xl mx-auto">
            Ambachtelijk slow roast, gecertificeerd gebrand, rechtstreeks van de brander naar jou
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/subscribe" className="bg-koffie-latte text-koffie-donker px-8 py-4 rounded-xl font-bold text-lg hover:bg-yellow-200 transition-colors">
              Start mijn abonnement
            </Link>
            <a href="#producten" className="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white hover:text-koffie-bruin transition-colors">
              Bekijk producten
            </a>
          </div>
        </div>
      </section>

      {/* USP's */}
      <section className="py-12 px-4 bg-koffie-licht">
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-5 gap-4 text-center">
          {[
            { icon: '☕', title: 'Slow Roast', desc: 'Maximale smaak, nooit verbrand' },
            { icon: '⚡', title: 'Elektrisch gebrand', desc: 'Schoner proces, betere kwaliteit' },
            { icon: '☀️', title: 'Zonnepanelen', desc: 'Duurzame energiebron' },
            { icon: '🏠', title: 'Bezorging Dalfsen', desc: `Mario brengt het persoonlijk (${deliveryRadiusKm}km)` },
            { icon: '🎓', title: 'SCA Gecertificeerd', desc: 'Professioneel koffiebrander' },
          ].map((usp) => (
            <div key={usp.title} className="bg-white rounded-xl p-4 shadow-sm">
              <div className="text-3xl mb-2">{usp.icon}</div>
              <div className="font-bold text-koffie-bruin text-sm">{usp.title}</div>
              <div className="text-xs text-gray-500 mt-1">{usp.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Over Mario */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-koffie-bruin mb-6 text-center">Over Mario&apos;s Koffie</h2>
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-koffie-licht">
            <p className="text-gray-700 leading-relaxed mb-4">
              Mario&apos;s Koffie is een kleinschalige koffiebranderij in Dalfsen. Mario is gecertificeerd koffiebrander
              (Roasting Intermediate van The Specialty Coffee Association) en roostert de koffiebonen volgens het
              <strong> slow roast principe</strong> op een elektrische koffiebrander.
            </p>
            <p className="text-gray-700 leading-relaxed mb-4">
              Elektrisch branden komt de smaak van de koffiebonen ten goede, omdat dit een schonere manier van verwarmen is.
              Daarnaast komt de energie hiervoor van de <strong>zonnepanelen</strong> om de productie zo duurzaam mogelijk te maken.
            </p>
            <p className="text-gray-700 leading-relaxed">
              Mario neemt de tijd om de koffiebonen mooi, gelijkmatig te roosteren (slow roast) en verbrand ze niet.
              Hierdoor komt de smaak zo volledig mogelijk naar voren en wordt de koffie <strong>niet bitter</strong>.
            </p>
          </div>
        </div>
      </section>

      {/* Producten */}
      <section id="producten" className="py-16 px-4 bg-koffie-cream">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-koffie-bruin mb-2 text-center">Kies jouw koffie</h2>
          <p className="text-center text-gray-500 mb-10">Kies jouw koffiesoort en sluit een abonnement af</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {products.map((product, i) => (
              <div key={product.id} className={`bg-white rounded-2xl p-8 shadow-md border-2 ${i === 0 ? 'border-koffie-latte' : 'border-koffie-bruin'}`}>
                <div className="text-4xl mb-3">{i === 0 ? '🏠' : '🌍'}</div>
                <h3 className="text-xl font-bold text-koffie-bruin mb-2">{product.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{product.description}</p>
                <div className="text-3xl font-bold text-koffie-bruin mb-1">€{(product.price_cents / 100).toFixed(0)},-</div>
                <div className="text-sm text-gray-500 mb-1">{product.amount_label ? `per ${product.amount_label}` : 'per levering'}</div>
                <div className="text-xs text-gray-400 mb-5">incl. BTW</div>
                <Link href={`/subscribe?type=${product.id}`} className="block text-center bg-koffie-bruin text-white px-6 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors">
                  Kies {product.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Hoe het werkt */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-koffie-bruin mb-10 text-center">Hoe het werkt</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: '1', title: 'Kies je koffie', desc: 'Huismixen of Pure Landen, in jouw gewenste hoeveelheid en frequentie.' },
              { step: '2', title: 'Kies levering', desc: `Gratis bezorging (binnen ${deliveryRadiusKm}km Dalfsen) of verzending per post voor €${(shippingCostsCents / 100).toFixed(2).replace('.', ',')}.` },
              { step: '3', title: 'Mario bezorgt', desc: 'Rechtstreeks bij jou thuis. Altijd vers, nooit verbrand.' },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-koffie-bruin text-white text-xl font-bold flex items-center justify-center mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="font-bold text-koffie-bruin mb-2">{s.title}</h3>
                <p className="text-sm text-gray-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Levering */}
      <section className="py-12 px-4 bg-koffie-licht">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-koffie-bruin mb-6 text-center">Levering</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">🚴</div>
              <h3 className="font-bold text-koffie-bruin mb-1">Gratis bezorging</h3>
              <p className="text-sm text-gray-600 mb-2">Binnen {deliveryRadiusKm}km van Dalfsen</p>
              <p className="text-xs text-gray-500">Mario brengt persoonlijk op jouw voorkeursdag (ma–za)</p>
              <div className="mt-3 text-lg font-bold text-green-600">Gratis</div>
            </div>
            <div className="bg-white rounded-xl p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">📦</div>
              <h3 className="font-bold text-koffie-bruin mb-1">Verzending per post</h3>
              <p className="text-sm text-gray-600 mb-2">Heel Nederland</p>
              <p className="text-xs text-gray-500">Geleverd via {shippingCarrier}, geen bezorgdag nodig</p>
              <div className="mt-3 text-lg font-bold text-koffie-bruin">+€{(shippingCostsCents / 100).toFixed(2).replace('.', ',')} per levering</div>
              <div className="text-xs text-gray-400 mt-1">incl. BTW</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-koffie-bruin text-white text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-4">Nieuwsgierig geworden?</h2>
          <p className="text-gray-200 mb-8">Kies jouw koffie en start vandaag nog een abonnement. Altijd vers, altijd lekker.</p>
          <Link href="/subscribe" className="inline-block bg-koffie-latte text-koffie-donker px-10 py-4 rounded-xl font-bold text-lg hover:bg-yellow-200 transition-colors">
            Start mijn abonnement →
          </Link>
        </div>
      </section>

      <footer className="bg-koffie-donker text-gray-400 text-center py-6 text-sm">
        © {new Date().getFullYear()} Mario&apos;s Koffie · Dalfsen
      </footer>
    </div>
  );
}
