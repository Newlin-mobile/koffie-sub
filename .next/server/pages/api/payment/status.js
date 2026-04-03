"use strict";(()=>{var e={};e.id=663,e.ids=[663],e.modules={5890:e=>{e.exports=require("better-sqlite3")},1567:e=>{e.exports=require("jose")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,r){return r in t?t[r]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,r)):"function"==typeof t&&"default"===r?t:void 0}}})},5098:(e,t,r)=>{r.r(t),r.d(t,{config:()=>d,default:()=>c,routeModule:()=>l});var n={};r.r(n),r.d(n,{default:()=>u});var E=r(1802),T=r(7153),i=r(6249),s=r(1004),a=r(7564),o=r(6044);async function u(e,t){let{token:r}=e.query;if(!r)return t.status(400).json({error:"Token verplicht"});let n=(0,s.getDb)(),E=n.prepare("SELECT * FROM pending_subscriptions WHERE token=?").get(r);if(!E)return t.json({status:"paid"});if(!E.mollie_payment_id)return t.json({status:"pending"});try{let e=await (0,a.getPayment)(E.mollie_payment_id);if("paid"===e.status){let e=JSON.parse(E.data),r=n.prepare("SELECT * FROM users WHERE email=?").get(e.email.toLowerCase().trim());if(r){let e=await (0,o.createToken)({id:r.id,email:r.email,name:r.name,role:r.role});t.setHeader("Set-Cookie",`koffie_token=${e}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`)}return t.json({status:"paid"})}return t.json({status:e.status})}catch{return t.json({status:"pending"})}}let c=(0,i.l)(n,"default"),d=(0,i.l)(n,"config"),l=new E.PagesAPIRouteModule({definition:{kind:T.x.PAGES_API,page:"/api/payment/status",pathname:"/api/payment/status",bundlePath:"",filename:""},userland:n})},6044:(e,t,r)=>{let{SignJWT:n,jwtVerify:E}=r(1567),T=new TextEncoder().encode(process.env.JWT_SECRET||"koffie-jwt-secret-mario-2026");async function i(e){return new n(e).setProtectedHeader({alg:"HS256"}).setExpirationTime("7d").sign(T)}async function s(e){try{let{payload:t}=await E(e,T);return t}catch{return null}}function a(e){let t=(e.headers.cookie||"").match(/koffie_token=([^;]+)/);return t?t[1]:null}async function o(e){let t=a(e);return t?s(t):null}e.exports={createToken:i,verifyToken:s,getTokenFromCookies:a,getUser:o}},1004:(e,t,r)=>{let n;let E=r(5890),T=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return n||((n=new E(T)).pragma("journal_mode = WAL"),n.pragma("foreign_keys = ON"),n.exec(`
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
  `)),n}}},7564:e=>{let t=process.env.MOLLIE_API_KEY||"test_PDK7uVyTWxQvQNQk9sGdNfn52mRjr4";async function r(e,r,n){let E=await fetch(`https://api.mollie.com/v2${r}`,{method:e,headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:n?JSON.stringify(n):void 0}),T=await E.json();if(!E.ok)throw Error(T.detail||T.title||"Mollie API error");return T}async function n(e,t){return r("POST","/customers",{name:e,email:t})}async function E(e){return r("GET",`/customers/${e}`)}async function T({customerId:e,amount:t,description:n,redirectUrl:E,webhookUrl:T,metadata:i}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"first",description:n,redirectUrl:E,webhookUrl:T,metadata:i,method:["ideal","creditcard","bancontact"],locale:"nl_NL"})}async function i({customerId:e,amount:t,description:n,webhookUrl:E,metadata:T}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"recurring",description:n,webhookUrl:E,metadata:T})}async function s(e){return r("GET",`/payments/${e}`)}async function a(e){return r("GET",`/customers/${e}/mandates`)}e.exports={createCustomer:n,getCustomer:E,createFirstPayment:T,createRecurringPayment:i,getPayment:s,getMandates:a}},7153:(e,t)=>{var r;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,t,r)=>{e.exports=r(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var r=t(t.s=5098);module.exports=r})();