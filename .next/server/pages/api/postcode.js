"use strict";(()=>{var e={};e.id=335,e.ids=[335],e.modules={5890:e=>{e.exports=require("better-sqlite3")},145:e=>{e.exports=require("next/dist/compiled/next-server/pages-api.runtime.prod.js")},1017:e=>{e.exports=require("path")},6249:(e,t)=>{Object.defineProperty(t,"l",{enumerable:!0,get:function(){return function e(t,E){return E in t?t[E]:"then"in t&&"function"==typeof t.then?t.then(t=>e(t,E)):"function"==typeof t&&"default"===E?t:void 0}}})},5795:(e,t,E)=>{E.r(t),E.d(t,{config:()=>o,default:()=>i,routeModule:()=>d});var T={};E.r(T),E.d(T,{default:()=>n});var r=E(1802),a=E(7153),s=E(6249);async function n(e,t){let{postcode:T,housenumber:r}=e.query;if(!T)return t.status(400).json({error:"Postcode verplicht"});let a=T.replace(/\s/g,"").toUpperCase();if(!/^\d{4}[A-Z]{2}$/.test(a))return t.status(400).json({error:"Ongeldig formaat"});let{getDb:s}=E(1004),n=s().prepare("SELECT value FROM settings WHERE key='free_delivery_radius_km'").get(),i=parseInt(n?.value||"5"),o="",d="",l=null,N=null,c=null,u=!1;try{let e=r?`${a} ${r}`:a,t=await fetch(`https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=${encodeURIComponent(e)}&fq=type:adres&rows=1`,{headers:{Accept:"application/json"}});if(t.ok){let e=await t.json(),E=e?.response?.docs?.[0];if(E&&(o=E.woonplaatsnaam||E.gemeentenaam||"",d=E.straatnaam||"",E.centroide_ll)){let e=E.centroide_ll.match(/POINT\(([\d.]+)\s+([\d.]+)\)/);e&&(N=parseFloat(e[1]),l=parseFloat(e[2]))}}}catch{}if(null===l)try{let e=await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${a}&country=NL&format=json&limit=1`,{headers:{"User-Agent":"MarioskoffieAbonnement/1.0 contact@newlin.nl"}});if(e.ok){let t=await e.json();t[0]&&(l=parseFloat(t[0].lat),N=parseFloat(t[0].lon),o||(o=t[0].display_name?.split(",")[0]||""))}}catch{}return null!==l&&(u=(c=Math.round(10*function(e,t,E,T){let r=Math.sin((E-e)*Math.PI/180/2)**2+Math.cos(e*Math.PI/180)*Math.cos(E*Math.PI/180)*Math.sin((6.2654-t)*Math.PI/180/2)**2;return 12742*Math.atan2(Math.sqrt(r),Math.sqrt(1-r))}(l,N,52.5094,0))/10)<=i),t.json({city:o,street:d,lat:l,lng:N,distanceKm:c,withinRadius:u,radiusKm:i})}let i=(0,s.l)(T,"default"),o=(0,s.l)(T,"config"),d=new r.PagesAPIRouteModule({definition:{kind:a.x.PAGES_API,page:"/api/postcode",pathname:"/api/postcode",bundlePath:"",filename:""},userland:T})},1004:(e,t,E)=>{let T;let r=E(5890),a=E(1017).join(process.cwd(),"koffie.db");e.exports={getDb:function(){return T||((T=new r(a)).pragma("journal_mode = WAL"),T.pragma("foreign_keys = ON"),T.exec(`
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
  `)),T}}},7153:(e,t)=>{var E;Object.defineProperty(t,"x",{enumerable:!0,get:function(){return E}}),function(e){e.PAGES="PAGES",e.PAGES_API="PAGES_API",e.APP_PAGE="APP_PAGE",e.APP_ROUTE="APP_ROUTE"}(E||(E={}))},1802:(e,t,E)=>{e.exports=E(145)}};var t=require("../../webpack-api-runtime.js");t.C(e);var E=t(t.s=5795);module.exports=E})();