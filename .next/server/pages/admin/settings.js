(()=>{var e={};e.id=577,e.ids=[577,888,660],e.modules={525:(e,t,s)=>{"use strict";s.r(t),s.d(t,{config:()=>b,default:()=>h,getServerSideProps:()=>N,getStaticPaths:()=>f,getStaticProps:()=>p,reportWebVitals:()=>j,routeModule:()=>R,unstable_getServerProps:()=>y,unstable_getServerSideProps:()=>L,unstable_getStaticParams:()=>_,unstable_getStaticPaths:()=>k,unstable_getStaticProps:()=>v});var r={};s.r(r),s.d(r,{default:()=>g,getServerSideProps:()=>E});var n=s(7093),i=s(5244),a=s(1323),l=s(1777),o=s.n(l),d=s(6719),c=s(997),u=s(6689),m=s(5184),x=s(978),T=s(8920);async function E({req:e}){let t=await (0,x.getUser)(e);return t&&"admin"===t.role?{props:{user:t,settings:Object.fromEntries((0,T.getDb)().prepare("SELECT * FROM settings").all().map(e=>[e.key,e.value]))}}:{redirect:{destination:"/login",permanent:!1}}}function g({user:e,settings:t}){let[s,r]=(0,u.useState)(((parseInt(t.shipping_costs_cents)||495)/100).toFixed(2)),[n,i]=(0,u.useState)(t.free_delivery_radius_km||"5"),[a,l]=(0,u.useState)(t.shipping_carrier||"PostNL"),[o,d]=(0,u.useState)(!1),[x,T]=(0,u.useState)("");async function E(e,t){await fetch("/api/admin/settings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({key:e,value:t})})}async function g(){d(!0),await E("shipping_costs_cents",Math.round(100*parseFloat(s))),await E("free_delivery_radius_km",n),await E("shipping_carrier",a.trim()),T("Instellingen opgeslagen ✓"),d(!1),setTimeout(()=>T(""),3e3)}return(0,c.jsxs)("div",{className:"min-h-screen",children:[c.jsx(m.Z,{user:e}),(0,c.jsxs)("div",{className:"max-w-xl mx-auto px-4 py-8",children:[c.jsx("h1",{className:"text-2xl font-bold text-koffie-bruin mb-2",children:"Instellingen"}),c.jsx("p",{className:"text-gray-500 mb-8",children:"Platform instellingen voor Mario's Koffie"}),x&&c.jsx("div",{className:"bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6",children:x}),(0,c.jsxs)("div",{className:"bg-white rounded-2xl p-6 border border-koffie-licht shadow-sm space-y-6",children:[(0,c.jsxs)("div",{children:[c.jsx("h2",{className:"font-bold text-koffie-bruin mb-4",children:"\uD83D\uDCE6 Verzending"}),(0,c.jsxs)("div",{className:"space-y-4",children:[(0,c.jsxs)("div",{children:[c.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-1",children:"Vervoerder naam"}),c.jsx("input",{type:"text",value:a,onChange:e=>l(e.target.value),placeholder:"bijv. FOD, PostNL, DHL, DPD...",className:"w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"}),c.jsx("p",{className:"text-xs text-gray-400 mt-1",children:"Wordt getoond aan klanten die kiezen voor verzending per post"})]}),(0,c.jsxs)("div",{children:[c.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-1",children:"Verzendkosten per levering (€)"}),(0,c.jsxs)("div",{className:"flex items-center gap-2",children:[c.jsx("span",{className:"text-gray-500",children:"€"}),c.jsx("input",{type:"number",step:"0.01",min:"0",value:s,onChange:e=>r(e.target.value),className:"w-32 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"}),c.jsx("span",{className:"text-sm text-gray-500",children:"per levering"})]}),c.jsx("p",{className:"text-xs text-gray-400 mt-1",children:"Wordt getoond aan klanten bij keuze voor verzending per post"})]}),(0,c.jsxs)("div",{children:[c.jsx("label",{className:"block text-sm font-medium text-gray-700 mb-1",children:"Gratis bezorgstraal (km)"}),(0,c.jsxs)("div",{className:"flex items-center gap-2",children:[c.jsx("input",{type:"number",step:"1",min:"0",value:n,onChange:e=>i(e.target.value),className:"w-24 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-koffie-bruin focus:outline-none"}),c.jsx("span",{className:"text-sm text-gray-500",children:"km rondom Dalfsen"})]}),c.jsx("p",{className:"text-xs text-gray-400 mt-1",children:"Klanten binnen deze straal kunnen kiezen voor gratis bezorging"})]})]})]}),c.jsx("hr",{className:"border-koffie-licht"}),(0,c.jsxs)("div",{className:"flex items-center justify-between",children:[(0,c.jsxs)("div",{className:"text-sm text-gray-500",children:["Vervoerder: ",c.jsx("strong",{children:a})," \xb7 €",s," \xb7 ",n,"km"]}),c.jsx("button",{onClick:g,disabled:o,className:"bg-koffie-bruin text-white px-6 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors disabled:opacity-40",children:o?"Opslaan...":"Opslaan"})]})]})]})]})}let h=(0,a.l)(r,"default"),p=(0,a.l)(r,"getStaticProps"),f=(0,a.l)(r,"getStaticPaths"),N=(0,a.l)(r,"getServerSideProps"),b=(0,a.l)(r,"config"),j=(0,a.l)(r,"reportWebVitals"),v=(0,a.l)(r,"unstable_getStaticProps"),k=(0,a.l)(r,"unstable_getStaticPaths"),_=(0,a.l)(r,"unstable_getStaticParams"),y=(0,a.l)(r,"unstable_getServerProps"),L=(0,a.l)(r,"unstable_getServerSideProps"),R=new n.PagesRouteModule({definition:{kind:i.x.PAGES,page:"/admin/settings",pathname:"/admin/settings",bundlePath:"",filename:""},components:{App:d.default,Document:o()},userland:r})},5184:(e,t,s)=>{"use strict";s.d(t,{Z:()=>d});var r=s(997),n=s(1664),i=s.n(n),a=s(5675),l=s.n(a),o=s(6689);function d({user:e}){let[t,s]=(0,o.useState)(!1);return(0,r.jsxs)("nav",{className:"bg-koffie-bruin text-white shadow-md no-print",children:[(0,r.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-3 flex items-center justify-between",children:[(0,r.jsxs)(i(),{href:"/",className:"flex items-center gap-3",children:[r.jsx(l(),{src:"/mario-logo.png",alt:"Mario's Koffie",width:40,height:40,className:"rounded-lg"}),r.jsx("span",{className:"font-bold text-lg tracking-wide hidden sm:inline",children:"Mario's Koffie"})]}),r.jsx("div",{className:"hidden sm:flex items-center gap-4 text-sm",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/admin",className:"hover:text-koffie-latte",children:"Dashboard"}),r.jsx(i(),{href:"/admin/deliveries",className:"hover:text-koffie-latte",children:"Bezorglijst"}),r.jsx(i(),{href:"/admin/customers",className:"hover:text-koffie-latte",children:"Klanten"}),r.jsx(i(),{href:"/admin/products",className:"hover:text-koffie-latte",children:"Producten"}),r.jsx(i(),{href:"/admin/settings",className:"hover:text-koffie-latte",children:"⚙️"})]}):r.jsx(i(),{href:"/dashboard",className:"hover:text-koffie-latte",children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"hover:text-koffie-latte",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/login",className:"hover:text-koffie-latte",children:"Inloggen"}),r.jsx(i(),{href:"/subscribe",className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors",children:"Start abonnement"})]})}),r.jsx("button",{className:"sm:hidden",onClick:()=>s(!t),children:r.jsx("span",{className:"text-2xl",children:t?"✕":"☰"})})]}),t&&r.jsx("div",{className:"sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/admin",onClick:()=>s(!1),children:"\uD83D\uDCCA Dashboard"}),r.jsx(i(),{href:"/admin/deliveries",onClick:()=>s(!1),children:"\uD83D\uDCCB Bezorglijst"}),r.jsx(i(),{href:"/admin/customers",onClick:()=>s(!1),children:"\uD83D\uDC64 Klanten"}),r.jsx(i(),{href:"/admin/products",onClick:()=>s(!1),children:"☕ Producten"}),r.jsx(i(),{href:"/admin/settings",onClick:()=>s(!1),children:"⚙️ Instellingen"})]}):r.jsx(i(),{href:"/dashboard",onClick:()=>s(!1),children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"text-red-300",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{href:"/login",onClick:()=>s(!1),children:"Inloggen"}),r.jsx(i(),{href:"/subscribe",onClick:()=>s(!1),className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center",children:"Start abonnement"})]})})]})}},978:(e,t,s)=>{"use strict";let{SignJWT:r,jwtVerify:n}=s(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function a(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function l(e){try{let{payload:t}=await n(e,i);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function d(e){let t=o(e);return t?l(t):null}e.exports={createToken:a,verifyToken:l,getTokenFromCookies:o,getUser:d}},8920:(e,t,s)=>{"use strict";let r;let n=s(5890),i=s(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new n(i)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},6719:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>a});var r=s(997);s(6764);var n=s(968),i=s.n(n);function a({Component:e,pageProps:t}){return(0,r.jsxs)(r.Fragment,{children:[r.jsx(i(),{children:r.jsx("script",{src:"https://fluister.dev/widget.js","data-project":"1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c","data-color":"#6B4423",defer:!0})}),r.jsx(e,{...t})]})}},6764:()=>{},5890:e=>{"use strict";e.exports=require("better-sqlite3")},1567:e=>{"use strict";e.exports=require("jose")},2785:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{"use strict";e.exports=require("next/head")},6689:e=>{"use strict";e.exports=require("react")},6405:e=>{"use strict";e.exports=require("react-dom")},997:e=>{"use strict";e.exports=require("react/jsx-runtime")},1017:e=>{"use strict";e.exports=require("path")}};var t=require("../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[777,637],()=>s(525));module.exports=r})();