"use strict";(()=>{var e={};e.id=95,e.ids=[95],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,E)=>{Object.defineProperty(E,"l",{enumerable:!0,get:function(){return function e(E,T){return T in E?E[T]:"then"in E&&"function"==typeof E.then?E.then(E=>e(E,T)):"function"==typeof E&&"default"===T?E:void 0}}})},4877:(e,E,T)=>{T.r(E),T.d(E,{config:()=>d,default:()=>u,routeModule:()=>N});var t={};T.r(t),T.d(t,{default:()=>o});var r=T(1802),i=T(7153),n=T(6249),s=T(6044),a=T(1004);async function o(e,E){if("POST"!==e.method)return E.status(405).end();let T=await (0,s.getUser)(e);if(!T)return E.status(401).json({error:"Niet ingelogd"});let t=(0,a.getDb)(),{subscription_id:r}=e.body;"admin"===T.role&&r?t.prepare("UPDATE subscriptions SET status='cancelled' WHERE id=? AND status IN ('active','paused')").run(r):t.prepare("UPDATE subscriptions SET status='cancelled' WHERE user_id=? AND status IN ('active','paused')").run(T.id),E.json({ok:!0})}let u=(0,n.l)(t,"default"),d=(0,n.l)(t,"config"),N=new r.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/subscription/cancel",pathname:"/api/subscription/cancel",bundlePath:"",filename:""},userland:t})},6044:(e,E,T)=>{let{SignJWT:t,jwtVerify:r}=T(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new t(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function s(e){try{let{payload:E}=await r(e,i);return E}catch{return null}}function a(e){let E=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return E?E[1]:null}async function o(e){let E=a(e);return E?s(E):null}e.exports={createToken:n,verifyToken:s,getTokenFromCookies:a,getUser:o}},1004:(e,E,T)=>{let t;let r=T(5890),i=T(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return t||((t=new r(i)).pragma("journal_mode = WAL"),t.pragma("foreign_keys = ON"),t.exec(`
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
  `)),t}}},7153:(e,E)=>{var T;Object.defineProperty(E,"x",{enumerable:!0,get:function(){return T}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(T||(T={}))},1802:(e,E,T)=>{e.exports=T(145)}};var E=require("../../../webpack-api-runtime.js");E.C(e);var T=E(E.s=4877);module.exports=T})();