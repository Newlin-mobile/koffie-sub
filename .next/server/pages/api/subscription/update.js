"use strict";(()=>{var e={};e.id=817,e.ids=[817],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,E){return E in t?t[E]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,E)):"function"==typeof t&&"default"===E?t:void 0}}})},1338:(e,t,E)=>{E.r(t),E.d(t,{config:()=>d,default:()=>u,routeModule:()=>N});var r={};E.r(r),E.d(r,{default:()=>a});var T=E(1802),i=E(7153),n=E(6249),s=E(6044),o=E(1004);async function a(e,t){if("POST"!==e.method)return t.status(405).end();let E=await (0,s.getUser)(e);if(!E)return t.status(401).json({error:"Niet ingelogd"});let{coffee_type:r,frequency:T,delivery_method:i,delivery_day:n}=e.body;if(!r||!T||!i)return t.status(400).json({error:"Vul alle velden in"});if("local"===i&&!n)return t.status(400).json({error:"Kies een bezorgdag"});let a=(0,o.getDb)(),u=a.prepare("SELECT * FROM products WHERE id=? AND is_active=1").get(parseInt(r));if(!u)return t.status(400).json({error:"Onbekend product"});let d=a.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get(),N="shipping"===i?parseInt(d?.value||"495"):0;a.prepare(`UPDATE subscriptions SET 
    coffee_type=?, frequency=?, delivery_method=?, delivery_day=?,
    price_cents=?, shipping_costs_cents=?
    WHERE user_id=? AND status='active'`).run(u.name,T,i,n||null,u.price_cents,N,E.id),t.json({ok:!0})}let u=(0,n.l)(r,"default"),d=(0,n.l)(r,"config"),N=new T.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/subscription/update",pathname:"/api/subscription/update",bundlePath:"",filename:""},userland:r})},6044:(e,t,E)=>{let{SignJWT:r,jwtVerify:T}=E(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function s(e){try{let{payload:t}=await T(e,i);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function a(e){let t=o(e);return t?s(t):null}e.exports={createToken:n,verifyToken:s,getTokenFromCookies:o,getUser:a}},1004:(e,t,E)=>{let r;let T=E(5890),i=E(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new T(i)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},7153:(e,t)=>{var E;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return E}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(E||(E={}))},1802:(e,t,E)=>{e.exports=E(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var E=t(t.s=1338);module.exports=E})();