"use strict";(()=>{var e={};e.id=572,e.ids=[572],e.modules={8432:e=>{e.exports=require("bcryptjs")},5890:e=>{e.exports=require("better-sqlite3")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,r){return r in t?t[r]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,r)):"function"==typeof t&&"default"===r?t:void 0}}})},8916:(e,t,r)=>{r.r(t),r.d(t,{config:()=>l,default:()=>c,routeModule:()=>p});var n={};r.r(n),r.d(n,{config:()=>u,default:()=>d});var s=r(1802),i=r(7153),a=r(6249),E=r(1004),T=r(7564);let o=r(8432);async function d(e,t){if("POST"!==e.method)return t.status(405).end();let{id:r}=e.body;if(!r)return t.status(400).end();try{let e=await (0,T.getPayment)(r),s=(0,E.getDb)(),i=s.prepare("SELECT * FROM pending_subscriptions WHERE mollie_payment_id=?").get(r);if(!i)return t.status(200).end();if("paid"===e.status){let e=JSON.parse(i.data),t=null;try{let r=await (0,T.getMandates)(e.mollie_customer_id),n=r._embedded?.mandates?.find(e=>"valid"===e.status);t=n?.id||null}catch{}function n(e){let t=new Date;return"weekly"===e?t.setDate(t.getDate()+7):"biweekly"===e?t.setDate(t.getDate()+14):t.setMonth(t.getMonth()+1),t.toISOString().split("T")[0]}let r=await o.hash(e.password,10),a=s.prepare("INSERT INTO users (email, password_hash, name, role) VALUES (?,?,?,?)").run(e.email.toLowerCase().trim(),r,e.name,"customer").lastInsertRowid;s.prepare("INSERT INTO addresses (user_id, street, postal_code, city, phone) VALUES (?,?,?,?,?)").run(a,e.street,e.postal_code,e.city,e.phone||null);let E=s.prepare(`INSERT INTO subscriptions
        (user_id, coffee_type, amount_grams, frequency, delivery_method, delivery_day, price_cents, shipping_costs_cents,
         status, next_delivery_date, mollie_customer_id, mollie_mandate_id, payment_status, items_json)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      `).run(a,e.coffee_type||e.product_name,1500,e.frequency,e.delivery_method,e.delivery_day||null,e.price_cents,e.shipping_costs_cents,"active",n(e.frequency),e.mollie_customer_id,t,"paid",e.items_json||null);s.prepare("INSERT INTO deliveries (subscription_id, delivery_date, status) VALUES (?,?,'pending')").run(E.lastInsertRowid,n(e.frequency)),s.prepare("DELETE FROM pending_subscriptions WHERE id=?").run(i.id)}else["expired","canceled","failed"].includes(e.status)&&s.prepare('DELETE FROM pending_subscriptions WHERE mollie_payment_id=? AND created_at < datetime("now","-1 day")').run(r);t.status(200).end()}catch(e){console.error("Webhook error:",e.message),t.status(200).end()}}let u={api:{bodyParser:{type:["application/x-www-form-urlencoded","application/json"]}}},c=(0,a.l)(n,"default"),l=(0,a.l)(n,"config"),p=new s.PagesAPIRouteModule({definition:{kind:i.x.PAGES_API,page:"/api/payment/webhook",pathname:"/api/payment/webhook",bundlePath:"",filename:""},userland:n})},1004:(e,t,r)=>{let n;let s=r(5890),i=r(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return n||((n=new s(i)).pragma("journal_mode = WAL"),n.pragma("foreign_keys = ON"),n.exec(`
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
  `)),n}}},7564:e=>{let t=process.env.MOLLIE_API_KEY||"test_PDK7uVyTWxQvQNQk9sGdNfn52mRjr4";async function r(e,r,n){let s=await fetch(`https://api.mollie.com/v2${r}`,{method:e,headers:{Authorization:`Bearer ${t}`,"Content-Type":"application/json"},body:n?JSON.stringify(n):void 0}),i=await s.json();if(!s.ok)throw Error(i.detail||i.title||"Mollie API error");return i}async function n(e,t){return r("POST","/customers",{name:e,email:t})}async function s(e){return r("GET",`/customers/${e}`)}async function i({customerId:e,amount:t,description:n,redirectUrl:s,webhookUrl:i,metadata:a}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"first",description:n,redirectUrl:s,webhookUrl:i,metadata:a,method:["ideal","creditcard","bancontact"],locale:"nl_NL"})}async function a({customerId:e,amount:t,description:n,webhookUrl:s,metadata:i}){return r("POST","/payments",{amount:{currency:"EUR",value:(t/100).toFixed(2)},customerId:e,sequenceType:"recurring",description:n,webhookUrl:s,metadata:i})}async function E(e){return r("GET",`/payments/${e}`)}async function T(e){return r("GET",`/customers/${e}/mandates`)}e.exports={createCustomer:n,getCustomer:s,createFirstPayment:i,createRecurringPayment:a,getPayment:E,getMandates:T}},7153:(e,t)=>{var r;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return r}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(r||(r={}))},1802:(e,t,r)=>{e.exports=r(145)}};var t=require("../../../webpack-api-runtime.js");t.C(e);var r=t(t.s=8916);module.exports=r})();