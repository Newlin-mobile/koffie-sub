"use strict";(()=>{var e={};e.id=151,e.ids=[151],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,r){return r in t?t[r]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,r)):"function"==typeof t&&"default"===r?t:void 0}}})},5904:(e,t,r)=>{r.r(t),r.d(t,{config:()=>u,default:()=>d,routeModule:()=>N});var E={};r.r(E),r.d(E,{default:()=>a});var T=r(1802),i=r(7153),n=r(6249),s=r(6044),o=r(1004);async function a(e,t){let r=await (0,s.getUser)(e);if(!r||"admin"!==r.role)return t.status(401).json({error:"Niet geautoriseerd"});let E=(0,o.getDb)();if("GET"===e.method){let e=E.prepare("SELECT * FROM products ORDER BY sort_order, id").all();return t.json(e)}if("POST"===e.method){let{name:r,description:T,price_cents:i,sort_order:n,amount_label:s}=e.body;if(!r||!i)return t.status(400).json({error:"Naam en prijs verplicht"});let o=E.prepare("INSERT INTO products (name, description, price_cents, sort_order, amount_label) VALUES (?,?,?,?,?)").run(r,T||"",Math.round(100*i),n||0,s||"");return t.json({ok:!0,id:o.lastInsertRowid})}if("PUT"===e.method){let{id:r,name:T,description:i,price_cents:n,is_active:s,sort_order:o,amount_label:a}=e.body;return r?(E.prepare("UPDATE products SET name=?, description=?, price_cents=?, is_active=?, sort_order=?, amount_label=? WHERE id=?").run(T,i||"",Math.round(100*n),s?1:0,o||0,a||"",r),t.json({ok:!0})):t.status(400).json({error:"ID verplicht"})}if("DELETE"===e.method){let{id:r}=e.body;return E.prepare("UPDATE products SET is_active=0 WHERE id=?").run(r),t.json({ok:!0})}t.status(405).end()}let d=(0,n.l)(E,"default"),u=(0,n.l)(E,"config"),N=new T.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/admin/products",pathname:"/api/admin/products",bundlePath:"",filename:""},userland:E})},6044:(e,t,r)=>{let{SignJWT:E,jwtVerify:T}=r(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new E(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function s(e){try{let{payload:t}=await T(e,i);return t}catch{return null}}function o(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function a(e){let t=o(e);return t?s(t):null}e.exports={createToken:n,verifyToken:s,getTokenFromCookies:o,getUser:a}},1004:(e,t,r)=>{let E;let T=r(5890),i=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return E||((E=new T(i)).pragma("journal_mode = WAL"),E.pragma("foreign_keys = ON"),E.exec(`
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
  `)),E}}},7153:(e,t)=>{var r;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,t,r)=>{e.exports=r(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var r=t(t.s=5904);module.exports=r})();