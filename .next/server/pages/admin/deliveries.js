(()=>{var e={};e.id=875,e.ids=[875,888,660],e.modules={8641:(e,t,s)=>{"use strict";s.r(t),s.d(t,{config:()=>j,default:()=>T,getServerSideProps:()=>b,getStaticPaths:()=>g,getStaticProps:()=>N,reportWebVitals:()=>_,routeModule:()=>I,unstable_getServerProps:()=>k,unstable_getServerSideProps:()=>L,unstable_getStaticParams:()=>R,unstable_getStaticPaths:()=>v,unstable_getStaticProps:()=>y});var r={};s.r(r),s.d(r,{default:()=>f,getServerSideProps:()=>E});var i=s(7093),a=s(5244),n=s(1323),l=s(1777),o=s.n(l),d=s(6719),c=s(997),u=s(6689),p=s(5184),m=s(978),x=s(8920);let h={ma:"Maandag",di:"Dinsdag",wo:"Woensdag",do:"Donderdag",vr:"Vrijdag",za:"Zaterdag"};async function E({req:e}){let t=await (0,m.getUser)(e);if(!t||"admin"!==t.role)return{redirect:{destination:"/login",permanent:!1}};let s=(0,x.getDb)();return{props:{user:t,local:s.prepare(`
    SELECT s.id, s.coffee_type, s.frequency, s.delivery_day, s.price_cents, s.shipping_costs_cents,
           u.name, a.street, a.postal_code, a.city, a.phone,
           p.name as product_name, p.amount_label
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'local'
    ORDER BY s.delivery_day, u.name
  `).all(),shipping:s.prepare(`
    SELECT s.id, s.coffee_type, s.frequency, s.price_cents, s.shipping_costs_cents,
           u.name, a.street, a.postal_code, a.city, a.phone,
           p.name as product_name, p.amount_label
    FROM subscriptions s
    JOIN users u ON u.id = s.user_id
    LEFT JOIN addresses a ON a.user_id = s.user_id
    LEFT JOIN products p ON p.id = CAST(s.coffee_type AS INTEGER)
    WHERE s.status = 'active' AND s.delivery_method = 'shipping'
    ORDER BY u.name
  `).all(),carrier:Object.fromEntries(s.prepare("SELECT key, value FROM settings").all().map(e=>[e.key,e.value])).shipping_carrier||"PostNL"}}}function f({user:e,local:t,shipping:s,carrier:r}){let[i,a]=(0,u.useState)("local"),[n,l]=(0,u.useState)({});function o(e){l(t=>({...t,[e]:!t[e]}))}let d=new Date().toLocaleDateString("nl-NL",{weekday:"long",day:"numeric",month:"long",year:"numeric"});return(0,c.jsxs)("div",{className:"min-h-screen",children:[c.jsx(p.Z,{user:e}),(0,c.jsxs)("div",{className:"max-w-4xl mx-auto px-4 py-8",children:[(0,c.jsxs)("div",{className:"flex items-center justify-between mb-6 no-print",children:[(0,c.jsxs)("div",{children:[c.jsx("h1",{className:"text-2xl font-bold text-koffie-bruin",children:"Bezorglijst"}),c.jsx("p",{className:"text-gray-500 text-sm",children:d})]}),c.jsx("button",{onClick:()=>window.print(),className:"bg-koffie-bruin text-white px-5 py-2 rounded-lg font-medium hover:bg-koffie-donker transition-colors",children:"\uD83D\uDDA8️ Print"})]}),(0,c.jsxs)("div",{className:"flex gap-2 mb-6 no-print",children:[(0,c.jsxs)("button",{onClick:()=>a("local"),className:`px-5 py-2 rounded-lg font-medium transition-colors ${"local"===i?"bg-koffie-bruin text-white":"bg-white border border-koffie-latte text-koffie-bruin"}`,children:["\uD83D\uDEB4 Bezorgen (",t.length,")"]}),(0,c.jsxs)("button",{onClick:()=>a("shipping"),className:`px-5 py-2 rounded-lg font-medium transition-colors ${"shipping"===i?"bg-koffie-bruin text-white":"bg-white border border-koffie-latte text-koffie-bruin"}`,children:["\uD83D\uDCE6 Verzenden (",s.length,")"]})]}),(0,c.jsxs)("div",{className:"print-only hidden",children:[(0,c.jsxs)("h1",{style:{fontSize:"24px",fontWeight:"bold",marginBottom:"4px"},children:["Mario's Koffie — ","local"===i?"Bezorglijst":"Verzendlijst"]}),c.jsx("p",{style:{fontSize:"14px",color:"#666",marginBottom:"20px"},children:d})]}),"local"===i&&(0,c.jsxs)("div",{className:"space-y-3",children:[0===t.length&&c.jsx("p",{className:"text-gray-500 text-center py-8",children:"Geen bezorgingen gepland"}),t.map((e,t)=>c.jsx("div",{className:`bg-white rounded-xl p-5 border-2 transition-all ${n[e.id]?"border-green-300 bg-green-50 opacity-60":"border-koffie-licht"}`,children:(0,c.jsxs)("div",{className:"flex items-start gap-4",children:[c.jsx("input",{type:"checkbox",checked:!!n[e.id],onChange:()=>o(e.id),className:"mt-1 w-6 h-6 accent-koffie-bruin cursor-pointer no-print",style:{accentColor:"#6B4423"}}),c.jsx("div",{className:"flex-1",children:(0,c.jsxs)("div",{className:"flex justify-between items-start",children:[(0,c.jsxs)("div",{children:[(0,c.jsxs)("p",{className:"font-bold text-lg text-koffie-bruin",children:[t+1,". ",e.name]}),c.jsx("p",{className:"text-gray-700",children:e.street}),(0,c.jsxs)("p",{className:"text-gray-700",children:[e.postal_code," ",e.city]}),e.phone&&(0,c.jsxs)("p",{className:"text-gray-500 text-sm mt-1",children:["\uD83D\uDCDE ",e.phone]})]}),(0,c.jsxs)("div",{className:"text-right text-sm",children:[c.jsx("p",{className:"font-bold text-koffie-bruin",children:e.product_name||e.coffee_type}),e.amount_label&&c.jsx("p",{className:"text-gray-500",children:e.amount_label}),e.delivery_day&&c.jsx("p",{className:"text-gray-400 mt-1",children:h[e.delivery_day]})]})]})})]})},e.id)),t.length>0&&(0,c.jsxs)("div",{className:"text-sm text-gray-500 pt-2",children:["Totaal te bezorgen: ",c.jsx("strong",{children:t.length})," klanten"]})]}),"shipping"===i&&(0,c.jsxs)("div",{className:"space-y-3",children:[0===s.length&&c.jsx("p",{className:"text-gray-500 text-center py-8",children:"Geen verzendingen gepland"}),s.map((e,t)=>c.jsx("div",{className:`bg-white rounded-xl p-5 border-2 transition-all ${n[`s${e.id}`]?"border-green-300 bg-green-50 opacity-60":"border-koffie-licht"}`,children:(0,c.jsxs)("div",{className:"flex items-start gap-4",children:[c.jsx("input",{type:"checkbox",checked:!!n[`s${e.id}`],onChange:()=>o(`s${e.id}`),className:"mt-1 w-6 h-6 cursor-pointer no-print",style:{accentColor:"#6B4423"}}),c.jsx("div",{className:"flex-1",children:(0,c.jsxs)("div",{className:"flex justify-between items-start",children:[(0,c.jsxs)("div",{children:[(0,c.jsxs)("p",{className:"font-bold text-lg text-koffie-bruin",children:[t+1,". ",e.name]}),c.jsx("p",{className:"text-gray-700",children:e.street}),(0,c.jsxs)("p",{className:"text-gray-700",children:[e.postal_code," ",e.city]}),e.phone&&(0,c.jsxs)("p",{className:"text-gray-500 text-sm mt-1",children:["\uD83D\uDCDE ",e.phone]})]}),(0,c.jsxs)("div",{className:"text-right text-sm",children:[c.jsx("p",{className:"font-bold text-koffie-bruin",children:e.product_name||e.coffee_type}),e.amount_label&&c.jsx("p",{className:"text-gray-500",children:e.amount_label}),(0,c.jsxs)("p",{className:"text-blue-500 mt-1",children:["\uD83D\uDCE6 ",r]})]})]})})]})},e.id))]})]})]})}let T=(0,n.l)(r,"default"),N=(0,n.l)(r,"getStaticProps"),g=(0,n.l)(r,"getStaticPaths"),b=(0,n.l)(r,"getServerSideProps"),j=(0,n.l)(r,"config"),_=(0,n.l)(r,"reportWebVitals"),y=(0,n.l)(r,"unstable_getStaticProps"),v=(0,n.l)(r,"unstable_getStaticPaths"),R=(0,n.l)(r,"unstable_getStaticParams"),k=(0,n.l)(r,"unstable_getServerProps"),L=(0,n.l)(r,"unstable_getServerSideProps"),I=new i.PagesRouteModule({definition:{kind:a.x.PAGES,page:"/admin/deliveries",pathname:"/admin/deliveries",bundlePath:"",filename:""},components:{App:d.default,Document:o()},userland:r})},5184:(e,t,s)=>{"use strict";s.d(t,{Z:()=>d});var r=s(997),i=s(1664),a=s.n(i),n=s(5675),l=s.n(n),o=s(6689);function d({user:e}){let[t,s]=(0,o.useState)(!1);return(0,r.jsxs)("nav",{className:"bg-koffie-bruin text-white shadow-md no-print",children:[(0,r.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-3 flex items-center justify-between",children:[(0,r.jsxs)(a(),{href:"/",className:"flex items-center gap-3",children:[r.jsx(l(),{src:"/mario-logo.png",alt:"Mario's Koffie",width:40,height:40,className:"rounded-lg"}),r.jsx("span",{className:"font-bold text-lg tracking-wide hidden sm:inline",children:"Mario's Koffie"})]}),r.jsx("div",{className:"hidden sm:flex items-center gap-4 text-sm",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/admin",className:"hover:text-koffie-latte",children:"Dashboard"}),r.jsx(a(),{href:"/admin/deliveries",className:"hover:text-koffie-latte",children:"Bezorglijst"}),r.jsx(a(),{href:"/admin/customers",className:"hover:text-koffie-latte",children:"Klanten"}),r.jsx(a(),{href:"/admin/products",className:"hover:text-koffie-latte",children:"Producten"}),r.jsx(a(),{href:"/admin/settings",className:"hover:text-koffie-latte",children:"⚙️"})]}):r.jsx(a(),{href:"/dashboard",className:"hover:text-koffie-latte",children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"hover:text-koffie-latte",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/login",className:"hover:text-koffie-latte",children:"Inloggen"}),r.jsx(a(),{href:"/subscribe",className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors",children:"Start abonnement"})]})}),r.jsx("button",{className:"sm:hidden",onClick:()=>s(!t),children:r.jsx("span",{className:"text-2xl",children:t?"✕":"☰"})})]}),t&&r.jsx("div",{className:"sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/admin",onClick:()=>s(!1),children:"\uD83D\uDCCA Dashboard"}),r.jsx(a(),{href:"/admin/deliveries",onClick:()=>s(!1),children:"\uD83D\uDCCB Bezorglijst"}),r.jsx(a(),{href:"/admin/customers",onClick:()=>s(!1),children:"\uD83D\uDC64 Klanten"}),r.jsx(a(),{href:"/admin/products",onClick:()=>s(!1),children:"☕ Producten"}),r.jsx(a(),{href:"/admin/settings",onClick:()=>s(!1),children:"⚙️ Instellingen"})]}):r.jsx(a(),{href:"/dashboard",onClick:()=>s(!1),children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"text-red-300",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/login",onClick:()=>s(!1),children:"Inloggen"}),r.jsx(a(),{href:"/subscribe",onClick:()=>s(!1),className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center",children:"Start abonnement"})]})})]})}},978:(e,t,s)=>{"use strict";let{SignJWT:r,jwtVerify:i}=s(1567),a=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(a)}async function l(e){try{let{payload:t}=await i(e,a);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function d(e){let t=o(e);return t?l(t):null}e.exports={createToken:n,verifyToken:l,getTokenFromCookies:o,getUser:d}},8920:(e,t,s)=>{"use strict";let r;let i=s(5890),a=s(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new i(a)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},6719:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>n});var r=s(997);s(6764);var i=s(968),a=s.n(i);function n({Component:e,pageProps:t}){return(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{children:r.jsx("script",{src:"https://fluister.dev/widget.js","data-project":"1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c","data-color":"#6B4423",defer:!0})}),r.jsx(e,{...t})]})}},6764:()=>{},5890:e=>{"use strict";e.exports=require("better-sqlite3")},1567:e=>{"use strict";e.exports=require("jose")},2785:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{"use strict";e.exports=require("next/head")},6689:e=>{"use strict";e.exports=require("react")},6405:e=>{"use strict";e.exports=require("react-dom")},997:e=>{"use strict";e.exports=require("react/jsx-runtime")},1017:e=>{"use strict";e.exports=require("path")}};var t=require("../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[777,637],()=>s(8641));module.exports=r})();