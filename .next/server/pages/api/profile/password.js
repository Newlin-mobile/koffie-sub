"use strict";(()=>{var e={};e.id=475,e.ids=[475],e.modules={8432:e=>{e.exports=require("bcryptjs")},5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,E){return E in t?t[E]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,E)):"function"==typeof t&&"default"===E?t:void 0}}})},1694:(e,t,E)=>{E.r(t),E.d(t,{config:()=>N,default:()=>u,routeModule:()=>l});var r={};E.r(r),E.d(r,{default:()=>d});var T=E(1802),s=E(7153),i=E(6249),n=E(6044),o=E(1004);let a=E(8432);async function d(e,t){if("POST"!==e.method)return t.status(405).end();let E=await (0,n.getUser)(e);if(!E)return t.status(401).json({error:"Niet ingelogd"});let{current:r,password:T}=e.body;if(!r||!T)return t.status(400).json({error:"Vul alle velden in"});if(T.length<6)return t.status(400).json({error:"Minimaal 6 tekens"});let s=(0,o.getDb)(),i=s.prepare("SELECT password_hash FROM users WHERE id=?").get(E.id);if(!await a.compare(r,i.password_hash))return t.status(401).json({error:"Huidig wachtwoord onjuist"});let d=await a.hash(T,10);s.prepare("UPDATE users SET password_hash=? WHERE id=?").run(d,E.id),t.json({ok:!0})}let u=(0,i.l)(r,"default"),N=(0,i.l)(r,"config"),l=new T.PagesAPIRouteModule({definition:{kind:s.x.PAGES_API,page:"/api/profile/password",pathname:"/api/profile/password",bundlePath:"",filename:""},userland:r})},6044:(e,t,E)=>{let{SignJWT:r,jwtVerify:T}=E(1567),s=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function i(e){return new r(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(s)}async function n(e){try{let{payload:t}=await T(e,s);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function a(e){let t=o(e);return t?n(t):null}e.exports={createToken:i,verifyToken:n,getTokenFromCookies:o,getUser:a}},1004:(e,t,E)=>{let r;let T=E(5890),s=E(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return r||((r=new T(s)).pragma("journal_mode = WAL"),r.pragma("foreign_keys = ON"),r.exec(`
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
  `)),r}}},7153:(e,t)=>{var E;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return E}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(E||(E={}))},1802:(e,t,E)=>{e.exports=E(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var E=t(t.s=1694);module.exports=E})();