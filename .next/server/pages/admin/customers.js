(()=>{var e={};e.id=939,e.ids=[939,888,660],e.modules={4204:(e,t,s)=>{"use strict";s.r(t),s.d(t,{config:()=>_,default:()=>N,getServerSideProps:()=>b,getStaticPaths:()=>j,getStaticProps:()=>g,reportWebVitals:()=>R,routeModule:()=>A,unstable_getServerProps:()=>k,unstable_getServerSideProps:()=>S,unstable_getStaticParams:()=>I,unstable_getStaticPaths:()=>v,unstable_getStaticProps:()=>L});var r={};s.r(r),s.d(r,{default:()=>p,getServerSideProps:()=>h});var i=s(7093),a=s(5244),n=s(1323),l=s(1777),d=s.n(l),c=s(6719),o=s(997),u=s(1664),E=s.n(u),m=s(5184),T=s(978),x=s(8920);async function h({req:e}){let t=await (0,T.getUser)(e);return t&&"admin"===t.role?{props:{user:t,customers:(0,x.getDb)().prepare(`
    SELECT u.id, u.name, u.email, u.created_at,
           s.coffee_type, s.frequency, s.delivery_method,
           s.price_cents, s.shipping_costs_cents, s.status,
           a.street, a.postal_code, a.city, a.phone
    FROM users u
    LEFT JOIN subscriptions s ON s.user_id = u.id AND s.id = (SELECT MAX(id) FROM subscriptions WHERE user_id = u.id)
    LEFT JOIN addresses a ON a.user_id = u.id
    WHERE u.role = 'customer'
    ORDER BY u.created_at DESC
  `).all()}}:{redirect:{destination:"/login",permanent:!1}}}let f={weekly:"Wekelijks",biweekly:"Tweewekelijks",monthly:"Maandelijks"};function p({user:e,customers:t}){let s=t.filter(e=>"active"===e.status).length,r=t.filter(e=>"paused"===e.status).length;return(0,o.jsxs)("div",{className:"min-h-screen",children:[o.jsx(m.Z,{user:e}),(0,o.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-8",children:[o.jsx("h1",{className:"text-2xl font-bold text-koffie-bruin mb-1",children:"Klanten"}),(0,o.jsxs)("p",{className:"text-gray-500 mb-6",children:[t.length," klanten totaal — ",s," actief, ",r," gepauzeerd"]}),o.jsx("div",{className:"space-y-3",children:t.map(e=>o.jsx(E(),{href:`/admin/customers/${e.id}`,className:"block bg-white rounded-xl p-5 border border-koffie-licht shadow-sm hover:border-koffie-latte transition-colors",children:(0,o.jsxs)("div",{className:"flex flex-col sm:flex-row sm:items-center justify-between gap-3",children:[(0,o.jsxs)("div",{className:"flex-1",children:[(0,o.jsxs)("div",{className:"flex items-center gap-3 mb-1",children:[o.jsx("p",{className:"font-bold text-koffie-bruin",children:e.name}),e.status&&o.jsx("span",{className:`text-xs px-2 py-0.5 rounded-full font-medium ${"active"===e.status?"bg-green-100 text-green-700":"paused"===e.status?"bg-yellow-100 text-yellow-700":"bg-red-100 text-red-700"}`,children:"active"===e.status?"Actief":"paused"===e.status?"Gepauzeerd":"Opgezegd"})]}),o.jsx("p",{className:"text-sm text-gray-500",children:e.email}),e.street&&(0,o.jsxs)("p",{className:"text-sm text-gray-500",children:[e.street,", ",e.postal_code," ",e.city]}),e.phone&&(0,o.jsxs)("p",{className:"text-sm text-gray-500",children:["\uD83D\uDCDE ",e.phone]})]}),e.coffee_type&&(0,o.jsxs)("div",{className:"text-right text-sm",children:[o.jsx("p",{className:"font-medium text-koffie-bruin",children:e.coffee_type}),o.jsx("p",{className:"text-gray-500",children:f[e.frequency]}),o.jsx("p",{className:"text-gray-500",children:"local"===e.delivery_method?"\uD83D\uDEB4":"\uD83D\uDCE6"}),(0,o.jsxs)("p",{className:"font-medium text-koffie-bruin mt-1",children:["€",(((e.price_cents||0)+(e.shipping_costs_cents||0))/100).toFixed(2).replace(".",",")]})]})]})},e.id))})]})]})}let N=(0,n.l)(r,"default"),g=(0,n.l)(r,"getStaticProps"),j=(0,n.l)(r,"getStaticPaths"),b=(0,n.l)(r,"getServerSideProps"),_=(0,n.l)(r,"config"),R=(0,n.l)(r,"reportWebVitals"),L=(0,n.l)(r,"unstable_getStaticProps"),v=(0,n.l)(r,"unstable_getStaticPaths"),I=(0,n.l)(r,"unstable_getStaticParams"),k=(0,n.l)(r,"unstable_getServerProps"),S=(0,n.l)(r,"unstable_getServerSideProps"),A=new i.PagesRouteModule({definition:{kind:a.x.PAGES,page:"/admin/customers",pathname:"/admin/customers",bundlePath:"",filename:""},components:{App:c.default,Document:d()},userland:r})},5184:(e,t,s)=>{"use strict";s.d(t,{Z:()=>c});var r=s(997),i=s(1664),a=s.n(i),n=s(5675),l=s.n(n),d=s(6689);function c({user:e}){let[t,s]=(0,d.useState)(!1);return(0,r.jsxs)("nav",{className:"bg-koffie-bruin text-white shadow-md no-print",children:[(0,r.jsxs)("div",{className:"max-w-5xl mx-auto px-4 py-3 flex items-center justify-between",children:[(0,r.jsxs)(a(),{href:"/",className:"flex items-center gap-3",children:[r.jsx(l(),{src:"/mario-logo.png",alt:"Mario's Koffie",width:40,height:40,className:"rounded-lg"}),r.jsx("span",{className:"font-bold text-lg tracking-wide hidden sm:inline",children:"Mario's Koffie"})]}),r.jsx("div",{className:"hidden sm:flex items-center gap-4 text-sm",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/admin",className:"hover:text-koffie-latte",children:"Dashboard"}),r.jsx(a(),{href:"/admin/deliveries",className:"hover:text-koffie-latte",children:"Bezorglijst"}),r.jsx(a(),{href:"/admin/customers",className:"hover:text-koffie-latte",children:"Klanten"}),r.jsx(a(),{href:"/admin/products",className:"hover:text-koffie-latte",children:"Producten"}),r.jsx(a(),{href:"/admin/settings",className:"hover:text-koffie-latte",children:"⚙️"})]}):r.jsx(a(),{href:"/dashboard",className:"hover:text-koffie-latte",children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"hover:text-koffie-latte",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/login",className:"hover:text-koffie-latte",children:"Inloggen"}),r.jsx(a(),{href:"/subscribe",className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold hover:bg-yellow-200 transition-colors",children:"Start abonnement"})]})}),r.jsx("button",{className:"sm:hidden",onClick:()=>s(!t),children:r.jsx("span",{className:"text-2xl",children:t?"✕":"☰"})})]}),t&&r.jsx("div",{className:"sm:hidden px-4 pb-4 flex flex-col gap-3 text-sm border-t border-koffie-donker pt-3",children:e?(0,r.jsxs)(r.Fragment,{children:["admin"===e.role?(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/admin",onClick:()=>s(!1),children:"\uD83D\uDCCA Dashboard"}),r.jsx(a(),{href:"/admin/deliveries",onClick:()=>s(!1),children:"\uD83D\uDCCB Bezorglijst"}),r.jsx(a(),{href:"/admin/customers",onClick:()=>s(!1),children:"\uD83D\uDC64 Klanten"}),r.jsx(a(),{href:"/admin/products",onClick:()=>s(!1),children:"☕ Producten"}),r.jsx(a(),{href:"/admin/settings",onClick:()=>s(!1),children:"⚙️ Instellingen"})]}):r.jsx(a(),{href:"/dashboard",onClick:()=>s(!1),children:"Mijn abonnement"}),r.jsx("a",{href:"/api/auth/logout",className:"text-red-300",children:"Uitloggen"})]}):(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{href:"/login",onClick:()=>s(!1),children:"Inloggen"}),r.jsx(a(),{href:"/subscribe",onClick:()=>s(!1),className:"bg-koffie-latte text-koffie-donker px-4 py-2 rounded-lg font-semibold text-center",children:"Start abonnement"})]})})]})}},978:(e,t,s)=>{"use strict";let{SignJWT:r,jwtVerify:i}=s(1567),a=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(a)}async function l(e){try{let{payload:t}=await i(e,a);return t}catch{return null}}function d(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function c(e){let t=d(e);return t?l(t):null}e.exports={createToken:n,verifyToken:l,getTokenFromCookies:d,getUser:c}},8920:(e,t,s)=>{"use strict";let r;let i=s(5890),a=s(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new i(a)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},6719:(e,t,s)=>{"use strict";s.r(t),s.d(t,{default:()=>n});var r=s(997);s(6764);var i=s(968),a=s.n(i);function n({Component:e,pageProps:t}){return(0,r.jsxs)(r.Fragment,{children:[r.jsx(a(),{children:r.jsx("script",{src:"https://fluister.dev/widget.js","data-project":"1d7c6a3815f7e7cda48312ed04be47b2618622a132f21d4c","data-color":"#6B4423",defer:!0})}),r.jsx(e,{...t})]})}},6764:()=>{},5890:e=>{"use strict";e.exports=require("better-sqlite3")},1567:e=>{"use strict";e.exports=require("jose")},2785:e=>{"use strict";e.exports=require("next/dist/compiled/next-server/pages.runtime.prod.js")},968:e=>{"use strict";e.exports=require("next/head")},6689:e=>{"use strict";e.exports=require("react")},6405:e=>{"use strict";e.exports=require("react-dom")},997:e=>{"use strict";e.exports=require("react/jsx-runtime")},1017:e=>{"use strict";e.exports=require("path")}};var t=require("../../webpack-runtime.js");t.C(e);var s=e=>t(t.s=e),r=t.X(0,[777,637],()=>s(4204));module.exports=r})();