"use strict";(()=>{var e={};e.id=235,e.ids=[235],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,E){return E in t?t[E]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,E)):"function"==typeof t&&"default"===E?t:void 0}}})},6318:(e,t,E)=>{E.r(t),E.d(t,{config:()=>u,default:()=>o,routeModule:()=>N});var i={};E.r(i),E.d(i,{default:()=>a});var r=E(1802),T=E(7153),s=E(6249),n=E(6044),d=E(1004);async function a(e,t){if("POST"!==e.method)return t.status(405).end();let E=await (0,n.getUser)(e);if(!E||"admin"!==E.role)return t.status(401).json({error:"Niet geautoriseerd"});let i=(0,d.getDb)(),r=new Date().toISOString().split("T")[0],T=i.prepare(`
    SELECT d.id, d.subscription_id, s.frequency
    FROM deliveries d
    JOIN subscriptions s ON s.id = d.subscription_id
    WHERE d.delivery_date = ? AND d.status = 'pending' AND s.status = 'active'
  `).all(r);for(let e of T){let t=function(e){let t=new Date;return"weekly"===e?t.setDate(t.getDate()+7):"biweekly"===e?t.setDate(t.getDate()+14):t.setMonth(t.getMonth()+1),t.toISOString().split("T")[0]}(e.frequency);i.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?, ?, 'pending')").run(e.subscription_id,t),i.prepare("UPDATE subscriptions SET next_delivery_date=? WHERE id=?").run(t,e.subscription_id),i.prepare("UPDATE deliveries SET status='delivered', delivered_at=datetime('now') WHERE id=?").run(e.id)}t.json({ok:!0,processed:T.length})}let o=(0,s.l)(i,"default"),u=(0,s.l)(i,"config"),N=new r.PagesAPIRouteModule({definition:{kind:T.x.PAGES_API,page:"/api/admin/process-deliveries",pathname:"/api/admin/process-deliveries",bundlePath:"",filename:""},userland:i})},6044:(e,t,E)=>{let{SignJWT:i,jwtVerify:r}=E(1567),T=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function s(e){return new i(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(T)}async function n(e){try{let{payload:t}=await r(e,T);return t}catch{return null}}function d(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function a(e){let t=d(e);return t?n(t):null}e.exports={createToken:s,verifyToken:n,getTokenFromCookies:d,getUser:a}},1004:(e,t,E)=>{let i;let r=E(5890),T=E(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return i||((i=new r(T)).pragma("journal_mode = WAL"),i.pragma("foreign_keys = ON"),i.exec(`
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
  `)),i}}},7153:(e,t)=>{var E;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return E}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(E||(E={}))},1802:(e,t,E)=>{e.exports=E(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var E=t(t.s=6318);module.exports=E})();