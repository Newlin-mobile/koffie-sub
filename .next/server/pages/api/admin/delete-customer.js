"use strict";(()=>{var e={};e.id=339,e.ids=[339],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,E)=>{Object.defineProperty(E,"l",{enumerable:!0,get:function(){return function e(E,r){return r in E?E[r]:"then"in E&&"function"==typeof E.then?E.then(E=>e(E,r)):"function"==typeof E&&"default"===r?E:void 0}}})},8503:(e,E,r)=>{r.r(E),r.d(E,{config:()=>u,default:()=>a,routeModule:()=>N});var t={};r.r(t),r.d(t,{default:()=>d});var T=r(1802),i=r(7153),n=r(6249),s=r(6044),o=r(1004);async function d(e,E){if("DELETE"!==e.method)return E.status(405).end();let r=await (0,s.getUser)(e);if(!r||"admin"!==r.role)return E.status(401).json({error:"Niet geautoriseerd"});let{customer_id:t}=e.body;if(!t)return E.status(400).json({error:"customer_id verplicht"});let T=(0,o.getDb)().prepare("SELECT role FROM users WHERE id=?").get(t);if(!T)return E.status(404).json({error:"Klant niet gevonden"});if("admin"===T.role)return E.status(403).json({error:"Admin kan niet verwijderd worden"});let i=(0,o.getDb)();i.prepare("DELETE FROM deliveries WHERE subscription_id IN (SELECT id FROM subscriptions WHERE user_id=?)").run(t),i.prepare("DELETE FROM subscriptions WHERE user_id=?").run(t),i.prepare("DELETE FROM addresses WHERE user_id=?").run(t),i.prepare("DELETE FROM pending_subscriptions WHERE data LIKE ?").run('%"email"%'),i.prepare('DELETE FROM users WHERE id=? AND role != "admin"').run(t),E.json({ok:!0})}let a=(0,n.l)(t,"default"),u=(0,n.l)(t,"config"),N=new T.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/admin/delete-customer",pathname:"/api/admin/delete-customer",bundlePath:"",filename:""},userland:t})},6044:(e,E,r)=>{let{SignJWT:t,jwtVerify:T}=r(1567),i=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function n(e){return new t(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(i)}async function s(e){try{let{payload:E}=await T(e,i);return E}catch{return null}}function o(e){let E=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return E?E[1]:null}async function d(e){let E=o(e);return E?s(E):null}e.exports={createToken:n,verifyToken:s,getTokenFromCookies:o,getUser:d}},1004:(e,E,r)=>{let t;let T=r(5890),i=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return t||((t=new T(i)).pragma("journal_mode = WAL"),t.pragma("foreign_keys = ON"),t.exec(`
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
  `)),t}}},7153:(e,E)=>{var r;Object.defineProperty(E,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,E,r)=>{e.exports=r(145)}};var E=require("../../../webpack-api-runtime.js");E.C(e);var r=E(E.s=8503);module.exports=r})();