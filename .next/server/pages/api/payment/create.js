"use strict";(()=>{var e={};e.id=561,e.ids=[561],e.modules={5890:e=>{e.exports=require("better-sqlite3")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},6113:e=>{e.exports=require("crypto")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,r){return r in t?t[r]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,r)):"function"==typeof t&&"default"===r?t:void 0}}})},6028:(e,t,r)=>{r.r(t),r.d(t,{config:()=>d,default:()=>c,routeModule:()=>p});var n={};r.r(n),r.d(n,{default:()=>u});var i=r(1802),E=r(7153),s=r(6249),T=r(1004),a=r(7564);let o=r(6113);async function u(e,t){if("POST"!==e.method)return t.status(405).end();let{cart:r,items_json:n,coffee_type:i,frequency:E,delivery_method:s,name:u,email:c,password:d,street:p,postal_code:l,city:N,phone:m,price_cents:R}=e.body;if(!E||!s||!u||!c||!d||!p||!l||!N)return t.status(400).json({error:"Vul alle verplichte velden in"});if(d.length<8)return t.status(400).json({error:"Wachtwoord minimaal 8 tekens"});let _=(0,T.getDb)();if(_.prepare("SELECT id FROM users WHERE email=?").get(c.toLowerCase().trim()))return t.status(400).json({error:"Dit e-mailadres is al in gebruik"});let L=_.prepare("SELECT value FROM settings WHERE key='shipping_costs_cents'").get(),A="shipping"===s?parseInt(L?.value||"495"):0,I=0,f=null,O="";if(r&&Object.keys(r).length>0){let e=Object.keys(r).map(Number);for(let n of e){let e=_.prepare("SELECT * FROM products WHERE id=? AND is_active=1").get(n);if(!e)return t.status(400).json({error:`Onbekend product: ${n}`});I+=e.price_cents*(r[n]||1),f||(f=e)}O=e.map(e=>{let t=_.prepare("SELECT name FROM products WHERE id=?").get(e);return`${r[e]}\xd7 ${t?.name||e}`}).join(", ")}else{if(!i)return t.status(400).json({error:"Selecteer minimaal \xe9\xe9n product"});let e=_.prepare("SELECT * FROM products WHERE id=? AND is_active=1").get(parseInt(i));if(!e)return t.status(400).json({error:"Onbekend product"});f=e,I=e.price_cents,O=e.name}let y=I+A,U=await (0,a.createCustomer)(u,c.toLowerCase().trim()),P=o.randomBytes(16).toString("hex"),S={...e.body,mollie_customer_id:U.id,product_name:O,coffee_type:i||(f?String(f.id):"mixed"),items_json:n||(r?JSON.stringify(r):null),price_cents:I,shipping_costs_cents:A};_.prepare("INSERT INTO pending_subscriptions (token, data) VALUES (?,?)").run(P,JSON.stringify(S));let g=process.env.NEXT_PUBLIC_BASE_URL||"https://abonnementen.marioskoffie.nl",h=await (0,a.createFirstPayment)({customerId:U.id,amount:y,description:`Mario's Koffie — ${O} (eerste betaling)`,redirectUrl:`${g}/payment/return?token=${P}`,webhookUrl:`${g}/api/payment/webhook`,metadata:{token:P,email:c.toLowerCase().trim()}});_.prepare("UPDATE pending_subscriptions SET mollie_payment_id=? WHERE token=?").run(h.id,P),t.json({checkoutUrl:h._links.checkout.href})}let c=(0,s.l)(n,"default"),d=(0,s.l)(n,"config"),p=new i.PagesAPIRouteModule({definition:{kind:E.x.PAGES_API,page:"/api/payment/create",pathname:"/api/payment/create",bundlePath:"",filename:""},userland:n})},1004:(e,t,r)=>{let n;let i=r(5890),E=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return n||((n=new i(E)).pragma("journal_mode = WAL"),n.pragma("foreign_keys = ON"),n.exec(`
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
  `)),n}}},7564:e=>{let t=process.env.MOLLIE_API_KEY||"test_PDK7uVyTWxQvQNQk9sGdNfn52mRjr4";async function r(e,r,n){let i=await fetch(`https://api.mollie.com/v2${r}`,{method:e,headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:n?JSON.stringify(n):void 0}),E=await i.json();if(!i.ok)throw Error(E.detail||E.title||"Mollie API error");return E}async function n(e,t){return r("POST","/customers",{name:e,email:t})}async function i(e){return r("GET",`/customers/${e}`)}async function E({customerId:e,amount:t,description:n,redirectUrl:i,webhookUrl:E,metadata:s}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"first",description:n,redirectUrl:i,webhookUrl:E,metadata:s,method:["ideal","creditcard","bancontact"],locale:"nl_NL"})}async function s({customerId:e,amount:t,description:n,webhookUrl:i,metadata:E}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"recurring",description:n,webhookUrl:i,metadata:E})}async function T(e){return r("GET",`/payments/${e}`)}async function a(e){return r("GET",`/customers/${e}/mandates`)}e.exports={createCustomer:n,getCustomer:i,createFirstPayment:E,createRecurringPayment:s,getPayment:T,getMandates:a}},7153:(e,t)=>{var r;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,t,r)=>{e.exports=r(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var r=t(t.s=6028);module.exports=r})();