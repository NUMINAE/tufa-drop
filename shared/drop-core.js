// TUFA Drop 01: shared drop logic for the drop page and the Telegram Mini App.
// Photos: originals stay in img/; pages load the WebP copies in img/web/ (640 and 1024 px wide) through pic().
// One file so the countdown, the three drop states, stock per size, early access and saved orders
// always match on both. Concept store: nothing is for sale, charged, sent or shipped.
const PRODUCTS=[
  {id:'basalt',name:'Basalt Hoodie',colour:'Washed black',price:120,img:'img/product-hoodie.jpg',desc:'480 GSM brushed fleece, dropped shoulder, double-layer hood.',sizes:['S','M','L','XL']},
  {id:'tuff',name:'Tuff Tee',colour:'Dusty rose',price:55,img:'img/product-tee.jpg',desc:'Boxy heavyweight jersey, garment-dyed to the colour of the stone.',sizes:['S','M','L','XL']},
  {id:'cascade',name:'Cascade Cargo',colour:'Concrete grey',price:110,img:'img/product-cargo.jpg',desc:'Wide-leg ripstop with bellows pockets and ankle cords.',sizes:['S','M','L','XL']},
  {id:'arch',name:'Arch Cap',colour:'Washed black',price:40,img:'img/product-cap.jpg',desc:'Unstructured six-panel canvas with a signal-orange tab.',sizes:['ONE']},
  {id:'signal',name:'Signal Bag',colour:'Signal orange',price:75,img:'img/product-bag.jpg',desc:'Technical nylon crossbody for keys, phone and the rest.',sizes:['ONE']},
];

// The drop runs on a weekly loop so the page never goes stale:
//   before : countdown to the next Friday, 20:00 in Yerevan (UTC+4, no daylight saving)
//   live   : the 2 hours after 20:00, stock falling
//   sold   : until Saturday 20:00, then the next countdown starts
// The demo switch (or ?state=before|live|sold) overrides the real clock until the page is reloaded.
const YER=4*36e5,WEEK=7*864e5,LIVE_MS=2*36e5,SOLD_MS=24*36e5,DEMO_LIVE_AT=45*6e4;
function nextDrop(now){
  const d=new Date(now+YER),add=(5-d.getUTCDay()+7)%7;
  let t=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+add,20)-YER;
  if(t<=now)t+=WEEK;
  return t;
}
// Simulated sales: each piece has 300 units and sells out at its own point in the live window.
// Stock per size: [units at the drop, point in the 2-hour live window where that size runs out].
// Hoodie S and Cargo XL went in early access, so they start at 0. Each piece adds up to 300.
const SIZE_STOCK={
  basalt:{S:[0,0],M:[90,.7],L:[120,.95],XL:[90,1]},
  tuff:{S:[60,.4],M:[90,.6],L:[90,.75],XL:[60,.95]},
  cascade:{S:[70,.9],M:[110,.42],L:[120,1],XL:[0,0]},
  arch:{ONE:[300,.74]},
  signal:{ONE:[300,.52]}};
const PIECES=[{id:'basalt',n:'Hoodie'},{id:'tuff',n:'Tee'},{id:'cascade',n:'Cargo'},{id:'arch',n:'Cap'},{id:'signal',n:'Bag'}];
const leftAt=(id,sz,ms)=>{const [b,end]=SIZE_STOCK[id][sz];if(!b)return 0;const x=Math.min(1,Math.max(0,ms/LIVE_MS));return Math.round(b*Math.pow(Math.max(0,1-x/end),1.5))};
const stockAt=ms=>PIECES.map(p=>Object.keys(SIZE_STOCK[p.id]).reduce((a,sz)=>a+leftAt(p.id,sz,ms),0));
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');

let forced=new URLSearchParams(location.search).get('state');
if(!['before','live','sold'].includes(forced))forced=null;
let demoT0=Date.now(),shown=null;
function drop(){
  const now=Date.now(),next=nextDrop(now),since=now-(next-WEEK);
  const real=since<LIVE_MS?'live':since<SOLD_MS?'sold':'before';
  if(forced==='live'&&real!=='live'&&DEMO_LIVE_AT+now-demoT0>=LIVE_MS)forced='sold';
  const state=forced||real;
  return {state,next,since:state==='live'?(real==='live'?since:DEMO_LIVE_AT+now-demoT0):0};
}
const fmt=n=>n.toLocaleString('en-US');
// stock for the state on screen right now
function stockNow(id,sz){const d=drop();return d.state==='sold'?0:d.state==='before'?SIZE_STOCK[id][sz][0]:leftAt(id,sz,d.since)}
const isOut=(id,sz)=>stockNow(id,sz)===0;
function stockLabel(id,sz){const n=stockNow(id,sz),st=shown;
  if(st==='sold')return {t:'Sold out',k:'out'};
  if(n===0)return {t:SIZE_STOCK[id][sz][0]?'Sold out':'Gone in early access',k:'out'};
  if(st==='before')return {t:n+' at the drop',k:''};
  if(n===1)return {t:'Last one',k:'low'};
  if(n<=5)return {t:'Low: '+n+' left',k:'low'};
  return {t:n+' left',k:''};}
// waitlist per size and early access, kept on this device only
let WL=[];try{WL=JSON.parse(localStorage.getItem('tufa-waitlist')||'[]')}catch(e){}
const onWL=(id,sz)=>WL.includes(id+':'+sz);
let EA=false;try{EA=localStorage.getItem('tufa-ea')==='1'}catch(e){}
const EA_CODE='PINKCITY';
const dateOf=t=>{const d=new Date(t+YER);return pad(d.getUTCDate())+'.'+pad(d.getUTCMonth()+1)};
function parts(next){
  let d=Math.max(0,next-Date.now());
  const D=Math.floor(d/864e5);d-=D*864e5;const H=Math.floor(d/36e5);d-=H*36e5;const M=Math.floor(d/6e4);d-=M*6e4;const S=Math.floor(d/1e3);
  return {D:pad(D),H:pad(H),M:pad(M),S:pad(S)};
}

// ---------- saved orders (this device; inside Telegram also Telegram's cloud storage for this bot) ----------
// Stages follow the drop clock. A demo skip moves an order on by one stage so every stage can be seen now.
const ORDER_KEY='tufa-orders';
function loadOrders(){let list=[];try{list=JSON.parse(localStorage.getItem(ORDER_KEY)||'[]')}catch(e){}
  try{const one=JSON.parse(localStorage.getItem('tufa-order')||'null');if(one&&!list.some(o=>o.no===one.no))list.push(one)}catch(e){}
  return list.sort((a,b)=>b.at-a.at)}
function saveOrder(o){const list=loadOrders().filter(x=>x.no!==o.no);list.unshift(o);
  try{localStorage.setItem(ORDER_KEY,JSON.stringify(list.slice(0,10)));localStorage.setItem('tufa-order',JSON.stringify(o))}catch(e){}
  return list}
function newOrderNo(){return 'TF-'+dateOf(drop().next).replace('.','')+'-'+String(Math.floor(1000+Math.random()*9000))}
// when the order's drop opens: the live drop if it was placed during one, otherwise the next drop
function orderDropAt(o){if(o.dropAt)return o.dropAt;const next=nextDrop(o.at);return next}
const STAGES={
  courier:[['Paid','Your order is in.'],['Packed','Packed at the TUFA studio.'],['Out for delivery','The courier is on the way.'],['Delivered','Delivered. Wear it on the stairs.']],
  pickup:[['Paid','Your order is in.'],['Packed','Packed at the TUFA studio.'],['Ready for pickup','Ready at the TUFA stairs pop-up, 12:00 to 20:00.'],['Picked up','Picked up. Wear it on the stairs.']],
  world:[['Paid','Your order is in.'],['Packed','Packed at the TUFA studio.'],['Shipped','On its way. 5 to 9 days.'],['Delivered','Delivered. Wear it on the stairs.']]};
// times for each stage, in ms
function stageTimes(o){const d=Math.max(orderDropAt(o),o.at),m=6e4,h=36e5;
  return o.ship==='pickup'?[o.at,d+20*m,d+16*h,null]:o.ship==='world'?[o.at,d+24*h,d+48*h,d+7*24*h]:[o.at,d+20*m,d+45*m,d+2*h]}
function orderStage(o,now=Date.now()){const t=stageTimes(o);let i=0;t.forEach((x,k)=>{if(x!==null&&now>=x)i=k});return Math.min(3,i+(o.skip||0))}
const timeOf=t=>{const d=new Date(t+YER);return pad(d.getUTCHours())+':'+pad(d.getUTCMinutes())};

// ---------- photos: pick the lighter web copy ----------
// path is the original ('img/product-tee.jpg'); sizes says how wide the image is shown, so the browser can take the 640 px copy.
const ASSET=location.pathname.includes('/miniapp/')?'../':'';
function pic(path,sizes='100vw'){const a=ASSET+'img/web/'+path.replace(/^.*\//,'').replace(/\.jpg$/,'');
  return `src="${a}-1024.webp" srcset="${a}-640.webp 640w, ${a}-1024.webp 1024w" sizes="${sizes}"`}
