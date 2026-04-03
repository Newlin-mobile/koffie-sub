(()=>{var e={};e.id=26,e.ids=[26,888,660],e.modules={6734:(e,t,s)=>{"use strict";s.r(t),s.d(t,{config:()=>v,default:()=>b,getServerSideProps:()=>j,getStaticPaths:()=>g,getStaticProps:()=>N,reportWebVitals:()=>k,routeModule:()=>S,unstable_getServerProps:()=>R,unstable_getServerSideProps:()=>I,unstable_getStaticParams:()=>L,unstable_getStaticPaths:()=>y,unstable_getStaticProps:()=>_});var r={};s.r(r),s.d(r,{default:()=>T,getServerSideProps:()=>E});var i=s(7093),n=s(5244),a=s(1323),l=s(1777),o=s.n(l),d=s(6719),c=s(997),u=s(5184),x=s(978),m=s(8920);let h={weekly:"Wekelijks",biweekly:"Tweewekelijks",monthly:"Maandelijks"},f={active:{label:"Actief",color:"bg-green-100 text-green-700"},paused:{label:"Gepauzeerd",color:"bg-yellow-100 text-yellow-700"},cancelled:{label:"Opgezegd",color:"bg-red-100 text-red-700"}};async function E({req:e}){let t=await (0,x.getUser)(e);if(!t)return{redirect:{destination:"/login",permanent:!1}};if("admin"===t.role)return{redirect:{destination:"/admin",permanent:!1}};let s=(0,m.getDb)(),r=s.prepare(`
    SELECT s.*, a.street, a.postal_code, a.city, a.phone
    FROM subscriptions s
    LEFT JOIN addresses a ON a.user_id = s.user_id
    WHERE s.user_id = ? ORDER BY s.created_at DESC LIMIT 1
  `).get(t.id),i=Object.fromEntries(s.prepare("SELECT key, value FROM settings").all().map(e=>[e.key,e.value])).shipping_carrier||"DPD",n=null;if(r){let e=parseInt(r.coffee_type);isNaN(e)||(n=s.prepare("SELECT name, amount_label FROM products WHERE id=?").get(e))}return{props:{user:t,sub:r||null,shippingCarrier:i,productInfo:n||null}}}function T({user:e,sub:t,shippingCarrier:s,productInfo:r}){return(0,c.jsxs)("div",{className:"min-h-screen",children:[c.jsx(u.Z,{user:e}),(0,c.jsxs)("div",{className:"max-w-2xl mx-auto px-4 py-10",children:[(0,c.jsxs)("div",{className:"flex justify-between items-start mb-2",children:[(0,c.jsxs)("h1",{className:"text-2xl font-bold text-koffie-bruin",children:["Hallo, ",e.name,"! ☕"]}),c.jsx("a",{href:"/dashboard/profile",className:"text-sm text-koffie-bruin hover:underline",children:"⚙️ Mijn gegevens"})]}),c.jsx("p",{className:"text-gray-500 mb-8",children:"Beheer jouw koffieabonnement"}),t?(0,c.jsxs)("div",{className:"space-y-4",children:[(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm",children:[(0,c.jsxs)("div",{className:"flex justify-between items-start mb-4",children:[c.jsx("h2",{className:"font-bold text-koffie-bruin text-lg",children:"Mijn abonnement"}),c.jsx("span",{className:`text-xs px-3 py-1 rounded-full font-medium ${f[t.status]?.color}`,children:f[t.status]?.label})]}),(0,c.jsxs)("div",{className:"space-y-3",children:[c.jsx(p,{label:"Koffie",value:r?.name||t.coffee_type}),r?.amount_label&&c.jsx(p,{label:"Hoeveelheid",value:r.amount_label}),c.jsx(p,{label:"Frequentie",value:h[t.frequency]}),c.jsx(p,{label:"Prijs per levering",value:`€${((t.price_cents+t.shipping_costs_cents)/100).toFixed(2).replace(".",",")} incl. BTW`}),"local"===t.delivery_method?c.jsx(p,{label:"Levering",value:"\uD83D\uDEB4 Bezorging aan huis (gratis)"}):c.jsx(p,{label:"Levering",value:`📦 Verzending per post via ${s}`}),t.next_delivery_date&&c.jsx(p,{label:"Volgende levering",value:new Date(t.next_delivery_date).toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long"})})]})]}),t.street&&(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm",children:[c.jsx("h2",{className:"font-bold text-koffie-bruin mb-3",children:"Bezorgadres"}),c.jsx("p",{className:"text-gray-700",children:t.street}),(0,c.jsxs)("p",{className:"text-gray-700",children:[t.postal_code," ",t.city]}),t.phone&&c.jsx("p",{className:"text-gray-500 text-sm mt-1",children:t.phone})]}),"active"===t.status&&(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm",children:[c.jsx("h2",{className:"font-bold text-koffie-bruin mb-4",children:"Abonnement beheren"}),(0,c.jsxs)("div",{className:"flex flex-col sm:flex-row gap-3",children:[c.jsx("a",{href:"/dashboard/edit",className:"flex-1 text-center bg-koffie-licht border-2 border-koffie-latte text-koffie-bruin py-3 rounded-xl font-semibold hover:bg-koffie-latte transition-colors",children:"✏️ Wijzigen"}),c.jsx("button",{onClick:()=>fetch("/api/subscription/pause",{method:"POST"}).then(()=>window.location.reload()),className:"flex-1 border-2 border-yellow-400 text-yellow-700 py-3 rounded-xl font-semibold hover:bg-yellow-50 transition-colors",children:"⏸️ Pauzeren"}),c.jsx("button",{onClick:()=>{confirm("Weet je zeker dat je wil opzeggen?")&&fetch("/api/subscription/cancel",{method:"POST"}).then(()=>window.location.reload())},className:"flex-1 border-2 border-red-300 text-red-600 py-3 rounded-xl font-semibold hover:bg-red-50 transition-colors",children:"✕ Opzeggen"})]})]}),"paused"===t.status&&(0,c.jsxs)("div",{className:"bg-yellow-50 rounded-2xl p-6 border border-yellow-200",children:[c.jsx("p",{className:"text-yellow-700 font-medium mb-3",children:"⏸️ Je abonnement is gepauzeerd"}),c.jsx("button",{onClick:()=>fetch("/api/subscription/resume",{method:"POST"}).then(()=>window.location.reload()),className:"bg-koffie-bruin text-white px-6 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors",children:"▶️ Hervatten"})]})]}):(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-8 text-center border border-koffie-licht shadow-sm",children:[c.jsx("div",{className:"text-5xl mb-4",children:"☕"}),c.jsx("h2",{className:"text-xl font-bold text-koffie-bruin mb-2",children:"Nog geen abonnement"}),c.jsx("p",{className:"text-gray-500 mb-6",children:"Start nu met verse koffiebonen van Mario!"}),c.jsx("a",{href:"/subscribe",className:"inline-block bg-koffie-bruin text-white px-8 py-3 rounded-xl font-semibold hover:bg-koffie-donker transition-colors",children:"Start abonnement"})]})]})]})}function p({label:e,value:t}){return(0,c.jsxs)("div",{className:"flex justify-between text-sm",children:[c.jsx("span",{className:"text-gray-500",children:e}),c.jsx("span",{className:"font-medium text-gray-800",children:t})]})}let b=(0,a.l)(r,"default"),N=(0,a.l)(r,"getStaticProps"),g=(0,a.l)(r,"getStaticPaths"),j=(0,a.l)(r,"getServerSideProps"),v=(0,a.l)(r,"config"),k=(0,a.l)(r,"reportWebVitals"),_=(0,a.l)(r,"unstable_getStaticProps"),y=(0,a.l)(r,"unstable_getStaticPaths"),L=(0,a.l)(r,"unstable_getStaticParams"),R=(0,a.l)(r,"unstable_getServerProps"),I=(0,a.l)(r,"unstable_getServerSideProps"),S=new i.PagesRouteModule({definition:{kind:n.x.PAGES,page:"/dashboard",pathname:"/dashboard",bundlePath:"",filename:""},components:{App:d.default,Document:o()},userland:r})},5184:(e,t,s)=>{"use strict";s.d(t,{Z:()=>d});var r=s(997),i=s(1664),n=s.n(i),a=s(5675),l=s.n(a),o=s(6689);function d({user:e}){let[t,s]=(0,o.useState)(!1);return(0,r.jsxs)("nav",{className:"bg-koffie-bruin text-white shadow-md no-print",children:[(0,r.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-3 flex items-center justify-between",children:[(0,r.jsxs)(n(),{href:"/",className:"flex items-center gap-3",children:[r.jsx(l(),{src:"/mario-logo.png",alt:"Mario's Koffie",width:40,height:40,className:"rounded-lg"}),r.jsx("span",{className:"font-bold text-lg tracking-wide hidden sm:inline",children:"Mario's Koffie"})]}),r.jsx("div",{className:"hidden sm:flex items-center gap-4 text-sm",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(n(),{href:"/admin",className:"hover:text-koffie-latte",children:"Dashboard"}),r.jsx(n(),{href:"/admin/deliveries",className:"hover:text-koffie-latte",children:"Bezorglijst"}),r.jsx(n(),{href:"/admin/customers",className:"hover:text-koffie-latte",children:"Klanten"}),r.jsx(n(),{href:"/admin/products",className:"hover:text-koffie-latte",children:"Producten"}),r.jsx(n(),{href:"/admin/settings",className:"hover:text-koffie-latte",children:"⚙️"})]}):r.jsx(n(),{href:"/dashboard",className:"hover:text-koffie-latte",children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"hover:text-koffie-latte",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(n(),{href:"/login",className:"hover:text-koffie-latte",children:"Inloggen"}),r.jsx(n(),{href:"/subscribe",className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors",children:"Start abonnement"})]})}),r.jsx("button",{className:"sm:hidden",onClick:()=>s(!t),children:r.jsx("span",{className:"text-2xl",children:t?"✕":"☰"})})]}),t&&r.jsx("div",{className:"sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(n(),{href:"/admin",onClick:()=>s(!1),children:"\uD83D\uDCCA Dashboard"}),r.jsx(n(),{href:"/admin/deliveries",onClick:()=>s(!1),children:"\uD83D\uDCCB Bezorglijst"}),r.jsx(n(),{href:"/admin/customers",onClick:()=>s(!1),children:"\uD83D\uDC64 Klanten"}),r.jsx(n(),{href:"/admin/products",onClick:()=>s(!1),children:"☕ Producten"}),r.jsx(n(),{href:"/admin/settings",onClick:()=>s(!1),children:"⚙️ Instellingen"})]}):r.jsx(n(),{href:"/dashboard",onClick:()=>s(!1),children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"text-red-300",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(n(),{href:"/login",onClick:()=>s(!1),children:"Inloggen"}),r.jsx(n(),{href:"/subscribe",onClick:()=>s(!1),className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center",children:"Start abonnement"})]})})]})}},978:(e,t,s)=>{"use strict";let{SignJWT:r,jwtVerify:i}=s(1567),n=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function a(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(n)}async function l(e){try{let{payload:t}=await i(e,n);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function d(e){let t=o(e);return t?l(t):null}e.exports={createToken:a,verifyToken:l,getTokenFromCookies:o,getUser:d}},8920:(e,t,s)=>{"use strict";let r;let i=s(5890),n=s(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new i(n)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},6719:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>a});var r=s(997);s(6764);var i=s(968),n=s.n(i);function a({Component:e,pageProps:t}){return(0,r.jsxs)(r.Fragment,{children:[r.jsx(n(),{children:r.jsx("script",{src:"https://fluister.dev/widget.js","data-project":"1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c","data-color":"#6B4423",defer:!0})}),r.jsx(e,{...t})]})}},6764:()=>{},5890:e=>{"use strict";e.exports=require("better-sqlite3")},1567:e=>{"use strict";e.exports=require("jose")},2785:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{"use strict";e.exports=require("next/head")},6689:e=>{"use strict";e.exports=require("react")},6405:e=>{"use strict";e.exports=require("react-dom")},997:e=>{"use strict";e.exports=require("react/jsx-runtime")},1017:e=>{"use strict";e.exports=require("path")}};var t=require("../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[777,637],()=>s(6734));module.exports=r})();