"use strict";(()=>{var e={};e.id=631,e.ids=[631],e.modules={8432:e=>{e.exports=require("bcryptjs")},5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,r){return r in t?t[r]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,r)):"function"==typeof t&&"default"===r?t:void 0}}})},4635:(e,t,r)=>{r.r(t),r.d(t,{config:()=>c,default:()=>d,routeModule:()=>l});var E={};r.r(E),r.d(E,{default:()=>u});var s=r(1802),T=r(7153),i=r(6249),n=r(1004),a=r(6044);let o=r(8432);async function u(e,t){if("POST"!==e.method)return t.status(405).end();let{coffee_type:r,frequency:E,delivery_method:s,delivery_day:T,name:i,email:u,password:d,street:c,postal_code:l,city:N,phone:p}=e.body;if(!r||!E||!s||!i||!u||!d||!c||!l||!N)return t.status(400).json({error:"Vul alle verplichte velden in"});if("local"===s&&!T)return t.status(400).json({error:"Kies een voorkeursbezorgdag"});if(d.length<6)return t.status(400).json({error:"Wachtwoord minimaal 6 tekens"});let R=(0,n.getDb)();if(R.prepare("SELECT id FROM users WHERE email = ?").get(u.toLowerCase().trim()))return t.status(400).json({error:"Dit e-mailadres is al in gebruik"});let A=(0,n.getDb)(),I=A.prepare("SELECT * FROM products WHERE id=? AND is_active=1").get(parseInt(r)),L=I?I.price_cents:2500,_=A.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get(),f="shipping"===s?parseInt(_?.value||"495"):0,m=await o.hash(d,10),{lastInsertRowid:O}=R.prepare("INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)").run(u.toLowerCase().trim(),m,i,"customer");R.prepare("INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?, ?, ?, ?, ?)").run(O,c,l,N,p||null),R.prepare(`INSERT INTO subscriptions 
    (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents, next_delivery_date) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(O,I?.name||r,1500,E,s,T||null,L,f,function(e){let t=new Date;return"weekly"===e?t.setDate(t.getDate()+7):"biweekly"===e?t.setDate(t.getDate()+14):t.setMonth(t.getMonth()+1),t.toISOString().split("T")[0]}(E));let U=await (0,a.createToken)({id:O,email:u.toLowerCase().trim(),name:i,role:"customer"});t.setHeader("Set-Cookie",`koffie_token=${U}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`),t.json({ok:!0})}let d=(0,i.l)(E,"default"),c=(0,i.l)(E,"config"),l=new s.PagesAPIRouteModule({definition:{kind:T.x.PAGES_API,page:"/api/subscription/create",pathname:"/api/subscription/create",bundlePath:"",filename:""},userland:E})},6044:(e,t,r)=>{let{SignJWT:E,jwtVerify:s}=r(1567),T=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function i(e){return new E(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(T)}async function n(e){try{let{payload:t}=await s(e,T);return t}catch{return null}}function a(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function o(e){let t=a(e);return t?n(t):null}e.exports={createToken:i,verifyToken:n,getTokenFromCookies:a,getUser:o}},1004:(e,t,r)=>{let E;let s=r(5890),T=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return E||((E=new s(T)).pragma("journal_mode = WAL"),E.pragma("foreign_keys = ON"),E.exec(`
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
  `)),E}}},7153:(e,t)=>{var r;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,t,r)=>{e.exports=r(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var r=t(t.s=4635);module.exports=r})();