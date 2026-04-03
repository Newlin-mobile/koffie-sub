(()=>{var e={};e.id=600,e.ids=[600,888,660],e.modules={8353:(e,t,s)=>{"use strict";s.r(t),s.d(t,{config:()=>v,default:()=>g,getServerSideProps:()=>j,getStaticPaths:()=>b,getStaticProps:()=>N,reportWebVitals:()=>_,routeModule:()=>w,unstable_getServerProps:()=>I,unstable_getServerSideProps:()=>L,unstable_getStaticParams:()=>R,unstable_getStaticPaths:()=>y,unstable_getStaticProps:()=>k});var r={};s.r(r),s.d(r,{default:()=>T,getServerSideProps:()=>E});var n=s(7093),i=s(5244),a=s(1323),l=s(1777),o=s.n(l),d=s(6719),c=s(997),u=s(6689);s(968);var h=s(5184),m=s(978),p=s(8920);let x=[52.5094,6.2654];async function f(e,t,s){try{let r=`${e}, ${t} ${s}`,n=await fetch(`https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(r)}&fq=type:adres&rows=1`,{headers:{Accept:"application/json"}});if(!n.ok)return null;let i=await n.json(),a=i?.response?.docs?.[0];if(a?.centroide_ll){let e=a.centroide_ll.match(/POINT\(([\d.]+)\s+([\d.]+)\)/);if(e)return[parseFloat(e[2]),parseFloat(e[1])]}}catch{}return null}async function E({req:e}){let t=await (0,m.getUser)(e);if(!t||"admin"!==t.role)return{redirect:{destination:"/login",permanent:!1}};let s=(0,p.getDb)().prepare(`
    SELECT u.name, a.street, a.city, a.postal_code, a.phone,
           p.name as product_name, p.amount_label, s.frequency
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'local'
    ORDER BY u.name
  `).all();return{props:{user:t,addresses:await Promise.all(s.map(async e=>{let t=e.street&&e.postal_code?await f(e.street,e.postal_code,e.city):null;return{...e,coords:t}}))}}}function T({user:e,addresses:t}){let s=(0,u.useRef)(null),r=(0,u.useRef)(null),n=t.filter(e=>e.street&&e.city),i=t.filter(e=>e.coords),a=n.length>0?`https://www.google.com/maps/dir/${["Dalfsen",...n.map(e=>`${e.street}, ${e.postal_code} ${e.city}`),"Dalfsen"].map(encodeURIComponent).join("/")}`:"https://maps.google.com/?q=Dalfsen";return(0,u.useEffect)(()=>{r.current},[i]),(0,u.useEffect)(()=>{if(window.L){let e=new Event("leaflet-ready");window.dispatchEvent(e);return}let e=document.createElement("link");e.rel="stylesheet",e.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",document.head.appendChild(e);let t=document.createElement("script");t.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",t.onload=()=>{if(s.current&&!r.current){let e=window.L,t=e.map(s.current).setView(x,12);r.current=t,e.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:"\xa9 OpenStreetMap contributors",maxZoom:19}).addTo(t);let n=e.divIcon({html:`<div style="background:#6B4423;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:3px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3)">☕</div>`,iconSize:[36,36],iconAnchor:[18,18],className:""});if(e.marker(x,{icon:n}).addTo(t).bindPopup("<strong>Mario's Koffie</strong><br>Dalfsen — startpunt"),i.forEach((s,r)=>{let n=e.divIcon({html:`<div style="background:#C8956C;color:white;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:bold;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.25)">${r+1}</div>`,iconSize:[30,30],iconAnchor:[15,15],className:""});e.marker(s.coords,{icon:n}).addTo(t).bindPopup(`
              <strong>${s.name}</strong><br>
              ${s.street}, ${s.postal_code} ${s.city}<br>
              ${s.product_name?`<em>${s.product_name}${s.amount_label?` (${s.amount_label})`:""}</em>`:""}
              ${s.phone?`<br>📞 ${s.phone}`:""}
            `)}),i.length>0){let e=[x,...i.map(e=>e.coords)];t.fitBounds(e,{padding:[40,40]})}}},document.head.appendChild(t)},[]),(0,c.jsxs)("div",{className:"min-h-screen",children:[c.jsx(h.Z,{user:e}),(0,c.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-8",children:[(0,c.jsxs)("div",{className:"flex items-center justify-between mb-6",children:[(0,c.jsxs)("div",{children:[c.jsx("h1",{className:"text-2xl font-bold text-koffie-bruin",children:"Route plannen \uD83D\uDDFA️"}),(0,c.jsxs)("p",{className:"text-gray-500",children:[t.length," bezorgadressen \xb7 ",i.length," op kaart"]})]}),c.jsx("a",{href:a,target:"_blank",rel:"noopener noreferrer",className:"bg-koffie-bruin text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-koffie-donker transition-colors",children:"Open route in Google Maps →"})]}),c.jsx("div",{className:"rounded-2xl overflow-hidden border border-koffie-licht shadow-md mb-6",style:{height:"450px"},children:0===n.length?c.jsx("div",{className:"h-full flex items-center justify-center bg-koffie-licht",children:(0,c.jsxs)("div",{className:"text-center text-gray-500",children:[c.jsx("div",{className:"text-4xl mb-3",children:"\uD83D\uDDFA️"}),c.jsx("p",{children:"Geen bezorgadressen gevonden"})]})}):c.jsx("div",{ref:s,style:{height:"100%",width:"100%"}})}),i.length<n.length&&(0,c.jsxs)("div",{className:"bg-yellow-50 border border-yellow-200 rounded-xl p-3 mb-4 text-sm text-yellow-800",children:["⚠️ ",n.length-i.length," adres(sen) konden niet worden gevonden op de kaart — controleer de adressen in klantbeheer."]}),n.length>0&&(0,c.jsxs)("div",{className:"bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-800 flex items-center gap-3",children:[c.jsx("span",{className:"text-xl",children:"\uD83D\uDCA1"}),(0,c.jsxs)("span",{children:["Klik op ",c.jsx("strong",{children:"Open route in Google Maps"})," voor turn-by-turn navigatie met alle ",n.length," stops."]})]}),(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm",children:[(0,c.jsxs)("h2",{className:"font-bold text-koffie-bruin mb-4",children:["Bezorgadressen (",t.length,")"]}),0===t.length&&c.jsx("p",{className:"text-gray-500 text-center py-8",children:"Geen actieve lokale abonnementen"}),c.jsx("div",{className:"space-y-0",children:t.map((e,t)=>(0,c.jsxs)("div",{className:"flex items-start gap-4 py-4 border-b border-koffie-licht last:border-0",children:[c.jsx("div",{className:`w-8 h-8 rounded-full text-white text-sm font-bold flex items-center justify-center flex-shrink-0 mt-0.5 ${e.coords?"bg-koffie-bruin":"bg-gray-300"}`,children:t+1}),(0,c.jsxs)("div",{className:"flex-1",children:[c.jsx("p",{className:"font-medium text-koffie-bruin",children:e.name}),(0,c.jsxs)("p",{className:"text-sm text-gray-600",children:[e.street,", ",e.postal_code," ",e.city]}),e.phone&&(0,c.jsxs)("a",{href:`tel:${e.phone}`,className:"text-xs text-koffie-bruin hover:underline",children:["\uD83D\uDCDE ",e.phone]})]}),(0,c.jsxs)("div",{className:"text-right text-sm shrink-0",children:[c.jsx("p",{className:"font-medium text-koffie-bruin",children:e.product_name||""}),e.amount_label&&c.jsx("p",{className:"text-xs text-gray-400",children:e.amount_label}),c.jsx("a",{href:`https://maps.google.com/?q=${encodeURIComponent(`${e.street}, ${e.postal_code} ${e.city}`)}`,target:"_blank",rel:"noopener noreferrer",className:"text-xs text-blue-500 hover:underline mt-1 inline-block",children:"\uD83D\uDCCD Navigeer"})]})]},t))})]})]})]})}let g=(0,a.l)(r,"default"),N=(0,a.l)(r,"getStaticProps"),b=(0,a.l)(r,"getStaticPaths"),j=(0,a.l)(r,"getServerSideProps"),v=(0,a.l)(r,"config"),_=(0,a.l)(r,"reportWebVitals"),k=(0,a.l)(r,"unstable_getStaticProps"),y=(0,a.l)(r,"unstable_getStaticPaths"),R=(0,a.l)(r,"unstable_getStaticParams"),I=(0,a.l)(r,"unstable_getServerProps"),L=(0,a.l)(r,"unstable_getServerSideProps"),w=new n.PagesRouteModule({definition:{kind:i.x.PAGES,page:"/admin/route",pathname:"/admin/route",bundlePath:"",filename:""},components:{App:d.default,Document:o()},userland:r})},5184:(e,t,s)=>{"use strict";s.d(t,{Z:()=>d});var r=s(997),n=s(1664),i=s.n(n),a=s(5675),l=s.n(a),o=s(6689);function d({user:e}){let[t,s]=(0,o.useState)(!1);return(0,r.jsxs)("nav",{className:"bg-koffie-bruin text-white shadow-md no-print",children:[(0,r.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-3 flex items-center justify-between",children:[(0,r.jsxs)(i(),{href:"/",className:"flex items-center gap-3",children:[r.jsx(l(),{src:"/mario-logo.png",alt:"Mario's Koffie",width:40,height:40,className:"rounded-lg"}),r.jsx("span",{className:"font-bold text-lg tracking-wide hidden sm:inline",children:"Mario's Koffie"})]}),r.jsx("div",{className:"hidden sm:flex items-center gap-4 text-sm",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/admin",className:"hover:text-koffie-latte",children:"Dashboard"}),r.jsx(i(),{href:"/admin/deliveries",className:"hover:text-koffie-latte",children:"Bezorglijst"}),r.jsx(i(),{href:"/admin/customers",className:"hover:text-koffie-latte",children:"Klanten"}),r.jsx(i(),{href:"/admin/products",className:"hover:text-koffie-latte",children:"Producten"}),r.jsx(i(),{href:"/admin/settings",className:"hover:text-koffie-latte",children:"⚙️"})]}):r.jsx(i(),{href:"/dashboard",className:"hover:text-koffie-latte",children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"hover:text-koffie-latte",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/login",className:"hover:text-koffie-latte",children:"Inloggen"}),r.jsx(i(),{href:"/subscribe",className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors",children:"Start abonnement"})]})}),r.jsx("button",{className:"sm:hidden",onClick:()=>s(!t),children:r.jsx("span",{className:"text-2xl",children:t?"✕":"☰"})})]}),t&&r.jsx("div",{className:"sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/admin",onClick:()=>s(!1),children:"\uD83D\uDCCA Dashboard"}),r.jsx(i(),{href:"/admin/deliveries",onClick:()=>s(!1),children:"\uD83D\uDCCB Bezorglijst"}),r.jsx(i(),{href:"/admin/customers",onClick:()=>s(!1),children:"\uD83D\uDC64 Klanten"}),r.jsx(i(),{href:"/admin/products",onClick:()=>s(!1),children:"☕ Producten"}),r.jsx(i(),{href:"/admin/settings",onClick:()=>s(!1),children:"⚙️ Instellingen"})]}):r.jsx(i(),{href:"/dashboard",onClick:()=>s(!1),children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"text-red-300",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/login",onClick:()=>s(!1),children:"Inloggen"}),r.jsx(i(),{href:"/subscribe",onClick:()=>s(!1),className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center",children:"Start abonnement"})]})})]})}},978:(e,t,s)=>{"use strict";let{SignJWT:r,jwtVerify:n}=s(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function a(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function l(e){try{let{payload:t}=await n(e,i);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function d(e){let t=o(e);return t?l(t):null}e.exports={createToken:a,verifyToken:l,getTokenFromCookies:o,getUser:d}},8920:(e,t,s)=>{"use strict";let r;let n=s(5890),i=s(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new n(i)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      street TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      city TEXT NOT NULL,
      phone TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      coffee_type TEXT NOT NULL,
      amount_grams INTEGER NOT NULL,
      frequency TEXT NOT NULL,
      delivery_method TEXT DEFAULT 'local',
      delivery_day TEXT,
      price_cents INTEGER NOT NULL,
      shipping_costs_cents INTEGER DEFAULT 0,
      status TEXT DEFAULT 'active',
      next_delivery_date TEXT,
      mollie_customer_id TEXT,
      mollie_mandate_id TEXT,
      payment_status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS deliveries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      subscription_id INTEGER NOT NULL,
      delivery_date TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      delivered_at DATETIME,
      notes TEXT,
      FOREIGN KEY (subscription_id) REFERENCES subscriptions(id)
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price_cents INTEGER NOT NULL,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `)),r}}},6719:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>a});var r=s(997);s(6764);var n=s(968),i=s.n(n);function a({Component:e,pageProps:t}){return(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{children:r.jsx("script",{src:"https://fluister.dev/widget.js","data-project":"1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c","data-color":"#6B4423",defer:!0})}),r.jsx(e,{...t})]})}},6764:()=>{},5890:e=>{"use strict";e.exports=require("better-sqlite3")},1567:e=>{"use strict";e.exports=require("jose")},2785:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{"use strict";e.exports=require("next/head")},6689:e=>{"use strict";e.exports=require("react")},6405:e=>{"use strict";e.exports=require("react-dom")},997:e=>{"use strict";e.exports=require("react/jsx-runtime")},1017:e=>{"use strict";e.exports=require("path")}};var t=require("../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[777,637],()=>s(8353));module.exports=r})();