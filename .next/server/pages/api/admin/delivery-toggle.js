"use strict";(()=>{var e={};e.id=251,e.ids=[251],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,E)=>{Object.defineProperty(E,"l",{enumerable:!0,get:function(){return function e(E,t){return t in E?E[t]:"then"in E&&"function"==typeof E.then?E.then(E=>e(E,t)):"function"==typeof E&&"default"===t?E:void 0}}})},4202:(e,E,t)=>{t.r(E),t.d(E,{config:()=>N,default:()=>o,routeModule:()=>u});var T={};t.r(T),t.d(T,{default:()=>a});var r=t(1802),i=t(7153),n=t(6249),s=t(6044),d=t(1004);async function a(e,E){if("POST"!==e.method)return E.status(405).end();let t=await (0,s.getUser)(e);if(!t||"admin"!==t.role)return E.status(401).json({error:"Niet geautoriseerd"});let{subscriptionId:T,done:r}=e.body,i=(0,d.getDb)(),n=new Date().toISOString().split("T")[0];r?i.prepare("UPDATE deliveries SET status='delivered', delivered_at=datetime('now') WHERE subscription_id=? AND delivery_date=?").run(T,n):i.prepare("UPDATE deliveries SET status='pending', delivered_at=NULL WHERE subscription_id=? AND delivery_date=?").run(T,n),E.json({ok:!0})}let o=(0,n.l)(T,"default"),N=(0,n.l)(T,"config"),u=new r.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/admin/delivery-toggle",pathname:"/api/admin/delivery-toggle",bundlePath:"",filename:""},userland:T})},6044:(e,E,t)=>{let{SignJWT:T,jwtVerify:r}=t(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new T(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function s(e){try{let{payload:E}=await r(e,i);return E}catch{return null}}function d(e){let E=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return E?E[1]:null}async function a(e){let E=d(e);return E?s(E):null}e.exports={createToken:n,verifyToken:s,getTokenFromCookies:d,getUser:a}},1004:(e,E,t)=>{let T;let r=t(5890),i=t(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return T||((T=new r(i)).pragma("journal_mode = WAL"),T.pragma("foreign_keys = ON"),T.exec(`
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
  `)),T}}},7153:(e,E)=>{var t;Object.defineProperty(E,"x",{enumerable:!0,get:function(){return t}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(t||(t={}))},1802:(e,E,t)=>{e.exports=t(145)}};var E=require("../../../webpack-api-runtime.js");E.C(e);var t=E(E.s=4202);module.exports=t})();