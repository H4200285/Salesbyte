'use strict';
/* Salesbyte - visit plan, order booking (cartons + boxes), DSR Excel/PDF */
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DOW=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const GROUPS={M:'MATCH DIVISION',O:'OLL CLEAN',X:'OTHER PRODUCTS'};
const GORDER=['M','O','X'];
const DEF_PRODUCTS=[
  {id:'sh',name:'Super Hockey',g:'M'},{id:'ch',name:'Classic Hockey',g:'M'},{id:'fl',name:'Flame',g:'M'},
  {id:'g60',name:'60gm',g:'O'},{id:'g90',name:'90gm',g:'O'},{id:'g155',name:'155gm',g:'O'},{id:'g255',name:'255gm',g:'O'},
  {id:'g290',name:'290gm',g:'O'},{id:'ml20',name:'20ml',g:'O'},{id:'ml275',name:'275ml',g:'O'},{id:'ml475',name:'475ml',g:'O'}
].map(p=>Object.assign({bpc:20,rate:0,on:true},p));
const DEF_SET={name:'',station:'',zone:'',area:'',dsrNo:'',discPct:1.5,targets:{op:60,cp:70,cc:5,sk:3,dc:25}};
const LK='salesbyte.v1',OLDK='orderbooking.v1';
const SAMPLE=[{"n":"Zain Nafees K S","rw":"W.S","a":"Daal Bazaar","q":{"g155":8,"g290":2},"d":true,"v":""},{"n":"Mohsin Hassan K S","rw":"W.S","a":"Daal Bazaar","q":{"g155":10,"g255":10,"g290":10,"ml275":1,"ml475":1},"d":true,"v":""},{"n":"Gulzar Sheikh K S","rw":"R","a":"Daal Bazaar","q":{"sh":1,"g155":1},"d":false,"v":""},{"n":"Abdul Waheed K S","rw":"W.S","a":"Daal Bazaar","q":{"sh":5,"g155":10},"d":true,"v":""},{"n":"Gulshan K S","rw":"R","a":"Daal Bazaar","q":{"g155":2},"d":false,"v":""},{"n":"Haji Yousaf K S","rw":"W.S","a":"Daal Bazaar","q":{"g155":18,"g255":1,"g290":1},"d":true,"v":"2026-10-25"},{"n":"Ahmad K S","rw":"R","a":"Daal Bazaar","q":{"sh":1},"d":false,"v":""},{"n":"Irfan K S","rw":"R","a":"Daal Bazaar","q":{"sh":1},"d":false,"v":""},{"n":"Khurram Shehzad K S","rw":"R","a":"Daal Bazaar","q":{"g155":2},"d":false,"v":""},{"n":"Arif K S (Faizan)","rw":"W.S","a":"Daal Bazaar","q":{"g155":10},"d":true,"v":"2026-11-01"},{"n":"Sheih Arshad K S","rw":"W.S","a":"Daal Bazaar","q":{"sh":5},"d":false,"v":""},{"n":"Abdul Rasheed K S","rw":"R","a":"Daal Bazaar","q":{"g155":2},"d":false,"v":""},{"n":"Sohail K S","rw":"W.S","a":"Daal Bazaar","q":{"g155":10},"d":true,"v":""},{"n":"A D K S","rw":"R","a":"Faisal Bazaar","q":{"g155":1},"d":false,"v":""},{"n":"Maqsood K S","rw":"W.S","a":"Faisal Bazaar","q":{"g155":8,"g255":1,"g290":1},"d":true,"v":""},{"n":"Saif Ullah K S","rw":"R","a":"Faisal Bazaar","q":{"g155":1},"d":false,"v":""},{"n":"Haji Sohail K S","rw":"R","a":"Faisal Bazaar","q":{"g155":2},"d":false,"v":""},{"n":"Sheikh Imran K S","rw":"R","a":"Faisal Bazaar","q":{"g155":1},"d":false,"v":""},{"n":"M Shareef K S","rw":"R","a":"Faisal Bazaar","q":{"g155":1},"d":false,"v":""},{"n":"Khalid K S","rw":"W.S","a":"Vanike Chowk","q":{"g290":10},"d":true,"v":""},{"n":"Shangrilla K S","rw":"R","a":"Vanike Chowk","q":{"g155":1,"g290":1},"d":false,"v":""},{"n":"Nanha K S","rw":"R","a":"Ali Pur Road","q":{"g155":1},"d":false,"v":""}];

const IC={
 home:'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
 ops:'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
 plan:'M19 3h-4.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 0a1 1 0 110 2 1 1 0 010-2zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z',
 gps:'M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0013 3.06V1h-2v2.06A8.994 8.994 0 003.06 11H1v2h2.06A8.994 8.994 0 0011 20.94V23h2v-2.06A8.994 8.994 0 0020.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z',
 more:'M6 10a2 2 0 100 4 2 2 0 000-4zm12 0a2 2 0 100 4 2 2 0 000-4zm-6 0a2 2 0 100 4 2 2 0 000-4z',
 back:'M15.41 7.41L14 6l-6 6 6 6 1.41-1.41L10.83 12z',
 phone:'M6.62 10.79a15.05 15.05 0 006.59 6.59l2.2-2.2a1 1 0 011.02-.24c1.12.37 2.33.57 3.57.57a1 1 0 011 1V20a1 1 0 01-1 1A17 17 0 013 4a1 1 0 011-1h3.5a1 1 0 011 1c0 1.25.2 2.45.57 3.57a1 1 0 01-.25 1.02l-2.2 2.2z',
 pin:'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z',
 plus:'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
 chart:'M3.5 18.5l6-6 4 4L22 6.92 20.59 5.5l-7.09 8-4-4L2 17z',
 trophy:'M19 5h-2V3H7v2H5a2 2 0 00-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5 5 0 0011 15.9V19H7v2h10v-2h-4v-3.1a5 5 0 003.61-2.96C19.08 12.63 21 10.55 21 8V7a2 2 0 00-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z',
 list:'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
 store:'M20 4H4v2h16V4zm1 10v-2l-1-5H4l-1 5v2h1v6h10v-6h4v6h2v-6h1zm-9 4H6v-4h6v4z',
 box:'M20 2H4a1 1 0 00-1 1v4h18V3a1 1 0 00-1-1zM4 9v12a1 1 0 001 1h14a1 1 0 001-1V9H4zm11 5H9v-2h6v2z',
 edit:'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 000-1.41l-2.34-2.34a1 1 0 00-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
 down:'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
 cog:'M19.14 12.94a7.07 7.07 0 000-1.88l2.03-1.58a.5.5 0 00.12-.64l-1.92-3.32a.5.5 0 00-.6-.22l-2.39.96a7 7 0 00-1.62-.94l-.36-2.54a.5.5 0 00-.5-.42h-3.84a.5.5 0 00-.5.42l-.36 2.54a7 7 0 00-1.62.94l-2.39-.96a.5.5 0 00-.6.22L2.71 8.84a.5.5 0 00.12.64l2.03 1.58a7.07 7.07 0 000 1.88l-2.03 1.58a.5.5 0 00-.12.64l1.92 3.32a.5.5 0 00.6.22l2.39-.96c.5.38 1.04.7 1.62.94l.36 2.54a.5.5 0 00.5.42h3.84a.5.5 0 00.5-.42l.36-2.54c.58-.24 1.12-.56 1.62-.94l2.39.96a.5.5 0 00.6-.22l1.92-3.32a.5.5 0 00-.12-.64l-2.03-1.58zM12 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z',
 info:'M12 2a10 10 0 100 20 10 10 0 000-20zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z',
 save:'M17 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V7l-4-4zm-5 16a3 3 0 110-6 3 3 0 010 6zm3-10H5V5h10v4z'
};
const ic=(n,s)=>'<svg class="ic" width="'+(s||22)+'" height="'+(s||22)+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+IC[n]+'"/></svg>';

const $=(s,r)=>(r||document).querySelector(s);
const p2=n=>String(n).padStart(2,'0');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const clone=x=>JSON.parse(JSON.stringify(x));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function todayStr(){const d=new Date();return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());}
function pd(s){const a=String(s).split('-').map(Number);return {y:a[0],m:a[1],d:a[2]};}
function fmtLong(s){const p=pd(s);return p.d+' '+MONTHS[p.m-1]+' '+p.y;}
function fmtShort(s){const p=pd(s);return p.d+' '+MONTHS[p.m-1].slice(0,3)+' '+p.y;}
function addDays(s,n){const p=pd(s);const d=new Date(p.y,p.m-1,p.d+n);return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());}
function daysBetween(a,b){const x=pd(a),y=pd(b);return Math.round((new Date(y.y,y.m-1,y.d)-new Date(x.y,x.m-1,x.d))/864e5);}
function dow(s){const p=pd(s);return DOW[new Date(p.y,p.m-1,p.d).getDay()];}
function fmtC(n){n=Math.round((Number(n)||0)*100)/100;return n%1?n.toFixed(2):String(n);}
function fmt1(n){return (Math.round((Number(n)||0)*10)/10).toFixed(1);}
function fmtMoney(n){return Math.round(n).toLocaleString('en-US');}

/* ---------- data ---------- */
function norm(j){
  j.settings=Object.assign(clone(DEF_SET),j.settings||{});
  j.settings.targets=Object.assign(clone(DEF_SET.targets),j.settings.targets||{});
  if(!Array.isArray(j.products)||!j.products.length)j.products=clone(DEF_PRODUCTS);
  j.products=j.products.map(p=>Object.assign({bpc:20,rate:0,on:true,g:'X'},p));
  j.orders=(j.orders||[]).map(o=>{
    const q={};
    for(const k in (o.qty||{})){const v=o.qty[k];
      if(v&&typeof v==='object'){const c=+v.c||0,b=+v.b||0;if(c||b)q[k]={c,b};}
      else if(+v>0)q[k]={c:+v,b:0};}
    return Object.assign({},o,{qty:q,st:o.st||'P'});
  });
  j.shops=(j.shops||[]).map(s=>Object.assign({owner:'',phone:'',landmark:'',locality:'',lat:null,lng:null},s));
  return j;
}
function load(){
  let j=null;
  try{j=JSON.parse(localStorage.getItem(LK)||'null');}catch(e){}
  if(!j){try{j=JSON.parse(localStorage.getItem(OLDK)||'null');}catch(e){}}
  if(!j||!Array.isArray(j.shops))j={shops:[],orders:[],settings:{},products:null};
  return norm(j);
}
let DB=load();
function save(){try{localStorage.setItem(LK,JSON.stringify(DB));}catch(e){toast('Storage full or blocked');}}
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true;},2800);}
function ask(msg,fn,label){
  ST.modalFn=fn;const m=$('#modal');
  m.innerHTML='<div class="mbox" role="dialog" aria-modal="true"><div class="ttl">'+esc(msg)+'</div><div class="two"><button class="btn" data-act="mNo">Cancel</button><button class="btn p" data-act="mYes">'+esc(label||'Yes')+'</button></div></div>';
  m.hidden=false;
}

const ST={screen:'home',root:'home',stack:[],date:todayStr(),planDate:todayStr(),q:'',tab:'a',htab:'today',shop:null,draft:null,prod:null,modalFn:null};
function go(screen){ST.stack.push(ST.screen);ST.screen=screen;render();window.scrollTo(0,0);}
function back(){ST.screen=ST.stack.pop()||ST.root;render();window.scrollTo(0,0);}
function tab(screen){ST.stack=[];ST.screen=screen;ST.root=screen;ST.q='';ST.tab='a';render();window.scrollTo(0,0);}

const shopById=id=>DB.shops.find(s=>s.id===id);
const prodById=id=>DB.products.find(p=>p.id===id);
const visitsOn=d=>DB.orders.filter(o=>o.date===d&&(!ST.sid||stOf(o)===ST.sid)).sort((a,b)=>(a.ts||0)-(b.ts||0));
const visitOf=(shopId,d)=>DB.orders.find(o=>o.shopId===shopId&&o.date===d);
const isProd=o=>o.st==='P';
function ctn(o,p){const v=o.qty[p.id];if(!v)return 0;return (v.c||0)+(v.b||0)/(p.bpc||20);}
function orderCtn(o){return DB.products.reduce((s,p)=>s+ctn(o,p),0);}
function orderValue(o){return DB.products.reduce((s,p)=>s+ctn(o,p)*(Number(p.rate)||0),0);}
function stats(list){
  const prod=list.filter(isProd);
  const sku=prod.reduce((s,o)=>s+Object.keys(o.qty).length,0);
  return {total:list.length,prod:prod.length,np:list.length-prod.length,
    ctns:prod.reduce((s,o)=>s+orderCtn(o),0),sku,skuPerCall:prod.length?sku/prod.length:0,
    value:prod.reduce((s,o)=>s+orderValue(o),0),pct:list.length?prod.length/list.length*100:0};
}
function cellText(v){
  if(!v)return '';
  if(v.c&&v.b)return v.c+' + '+v.b+' Box';
  if(v.b)return v.b+' Box';
  return v.c?String(v.c):'';
}
function remarksOf(o){
  const a=[];
  if(o.st==='N')a.push('Non Productive');
  if(o.delivery)a.push('Delivery: '+fmtShort(o.delivery));
  if(o.disc)a.push('Discount '+(DB.settings.discPct||1.5)+'%');
  if(o.remarks)a.push(o.remarks);
  return a.join(', ');
}
function lastVisit(shopId,before){
  let d='';for(const o of DB.orders)if(o.shopId===shopId&&o.date<before&&o.date>d)d=o.date;
  if(!d)return 'No previous visit';
  const n=daysBetween(d,before);return 'Last visit: '+(n===1?'yesterday':n+' days ago');
}
const hasRates=()=>DB.products.some(p=>Number(p.rate)>0);

function scoring(){
  const mo=todayStr().slice(0,7);const vs=DB.orders.filter(o=>o.date.slice(0,7)===mo);
  const st=stats(vs);const prodShops=new Set(vs.filter(isProd).map(o=>o.shopId)).size;
  const days=new Set(vs.map(o=>o.date)).size;const T=DB.settings.targets;
  const items=[
    {name:'Outlet Productivity',icon:'store',c:'var(--blue)',unit:'%',t:+T.op,a:DB.shops.length?prodShops/DB.shops.length*100:0},
    {name:'Call Productivity',icon:'phone',c:'var(--red)',unit:'%',t:+T.cp,a:st.pct},
    {name:'Cartons Per Call',icon:'box',c:'var(--green)',unit:'',t:+T.cc,a:st.prod?st.ctns/st.prod:0},
    {name:'SKU Per Call',icon:'list',c:'var(--orange)',unit:'',t:+T.sk,a:st.skuPerCall},
    {name:'Daily Calls',icon:'pin',c:'var(--purple)',unit:'',t:+T.dc,a:days?st.total/days:0}];
  let pts=0;items.forEach(i=>{i.w=20;i.pts=i.t>0?Math.min(i.w,i.a/i.t*i.w):0;pts+=i.pts;});
  return {items,pts,pct:Math.round(pts)};
}

/* ---------- small graphics ---------- */
function donut(p,t){
  const r=40,c=2*Math.PI*r,f=t?p/t:0;
  return '<svg class="donut" viewBox="0 0 100 100" role="img" aria-label="Productive '+p+' of '+t+'"><circle class="dtrack" cx="50" cy="50" r="'+r+'"/><circle class="dfill" cx="50" cy="50" r="'+r+'" stroke-dasharray="'+(c*f)+' '+c+'" transform="rotate(-90 50 50)"/><text class="dtext" x="50" y="55">'+p+' / '+t+'</text></svg>';
}
function chartSvg(vals,labels){
  const W=320,H=160,pl=14,pr=14,pt=24,pb=26,n=vals.length,max=Math.max(1,...vals);
  const x=i=>pl+(W-pl-pr)*(n===1?.5:i/(n-1)),y=v=>pt+(H-pt-pb)*(1-v/max);
  let s='<svg class="chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Cartons per day"><line class="cg" x1="'+pl+'" x2="'+(W-pr)+'" y1="'+(H-pb)+'" y2="'+(H-pb)+'"/>';
  s+='<polyline class="cl" points="'+vals.map((v,i)=>x(i).toFixed(1)+','+y(v).toFixed(1)).join(' ')+'"/>';
  vals.forEach((v,i)=>{s+='<circle class="cd" cx="'+x(i).toFixed(1)+'" cy="'+y(v).toFixed(1)+'" r="4"/><text class="cv" x="'+x(i).toFixed(1)+'" y="'+(y(v)-9).toFixed(1)+'">'+fmtC(v)+'</text><text class="ct" x="'+x(i).toFixed(1)+'" y="'+(H-8)+'">'+esc(labels[i])+'</text>';});
  return s+'</svg>';
}

/* ---------- views ---------- */
function hdr(title,o){
  o=o||{};
  return '<header class="hdr">'+(o.back?'<button class="hb" data-act="back" aria-label="Back">'+ic('back',26)+'</button>':'<span class="hb"></span>')+
  '<div class="ht">'+(o.brand?'<div class="brand"><span class="logo">S</span>'+esc(title)+'</div>':'<h1>'+esc(title)+'</h1>')+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</div>'+(o.right||'<span class="hb"></span>')+'</header>';
}
function dayLabel(d){const n=daysBetween(d,todayStr());return n===0?'Today':n===1?'Yesterday':dow(d)+' '+pd(d).d;}

function vHome(){
  const s=DB.settings,t=stats(visitsOn(todayStr())),sc=scoring();
  const ini=(s.name||'Salesbyte').trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
  let h=hdr('Salesbyte',{brand:true})+
  '<div class="prof"><div class="prof-top"><div class="avatar">'+esc(ini)+'</div><div class="grow"><div class="pname">'+esc(s.name||'Set your name in More > Settings')+'</div><div class="mut">'+esc([s.station,s.zone,s.area].filter(Boolean).join(' · ')||fmtLong(todayStr()))+'</div></div></div>'+
  '<div><div class="pbar"><i style="width:'+Math.min(100,sc.pct)+'%"></i></div><div class="prow"><span>Monthly score</span><b>'+sc.pct+'%</b></div></div></div>'+
  '<div class="tabs3">'+[['today','chart'],['score','trophy'],['trend','list']].map(x=>'<button data-act="htab" data-t="'+x[0]+'" class="'+(ST.htab===x[0]?'on':'')+'" aria-label="'+x[0]+'">'+ic(x[1],24)+'</button>').join('')+'</div><div class="body">';
  if(ST.htab==='today'){
    h+='<div class="sec" style="margin-top:4px">Today · '+fmtLong(todayStr())+'</div><div class="kpis">'+
      '<div class="kpi"><b>'+t.total+'</b><span>Total Calls</span></div>'+
      '<div class="kpi" style="--c:var(--green)"><b>'+t.prod+'</b><span>Productive</span></div>'+
      '<div class="kpi" style="--c:var(--orange)"><b>'+t.np+'</b><span>Un Productive</span></div>'+
      '<div class="kpi" style="--c:var(--purple)"><b>'+fmt1(t.skuPerCall)+'</b><span>SKU / Call</span></div>'+
      '<div class="kpi"><b>'+fmtC(t.ctns)+'</b><span>Cartons</span></div>'+
      '<div class="kpi" style="--c:var(--green)"><b>'+Math.round(t.pct)+'%</b><span>Productivity</span></div></div>'+
      (hasRates()?'<div class="card" style="margin-top:10px"><div class="row"><div class="grow mut">Booking value today</div><b>Rs '+fmtMoney(t.value)+'</b></div></div>':'')+
      '<div class="sec">Visit Productivity</div><div class="card">'+donut(t.prod,t.total)+'<div class="mut" style="text-align:center;margin-top:6px">Productive calls out of total visits</div></div>'+
      '<button class="btn p full" data-act="tab" data-t="plan">'+ic('plan',20)+' Start Visit Plan</button>';
  }else if(ST.htab==='score'){
    h+='<div class="sec" style="margin-top:4px">Scoring Criteria (This Month)</div>'+sc.items.map(i=>
      '<div class="crit"><div class="row"><span class="chip-ic" style="--c:'+i.c+'">'+ic(i.icon,22)+'</span><div class="grow ttl">'+esc(i.name)+'</div><div class="mut" style="text-align:right">Weightage<br><b>'+i.w+'</b></div></div>'+
      '<div class="cm"><div><span>Target</span><b>'+fmt1(i.t)+i.unit+'</b></div><div><span>Achievement</span><b>'+fmt1(i.a)+i.unit+'</b></div><div><span>Points</span><b>'+fmt1(i.pts)+'</b></div></div></div>').join('')+
      '<div class="card row"><div class="grow ttl">Total points</div><b style="font-size:20px;color:var(--blue)">'+fmt1(sc.pts)+' / 100</b></div>';
  }else{
    const days=[];for(let i=6;i>=0;i--)days.push(addDays(todayStr(),-i));
    const ss=days.map(d=>stats(visitsOn(d)));
    h+='<div class="sec" style="margin-top:4px">Average SKU / Call</div><div class="card">'+
      days.slice().reverse().slice(0,6).map(d=>{const x=ss[days.indexOf(d)];return '<div class="dayrow"><span>'+esc(dayLabel(d))+'</span><div class="dbar"><i style="width:'+Math.min(100,x.skuPerCall/8*100)+'%"></i></div><b>'+fmt1(x.skuPerCall)+'</b></div>';}).join('')+'</div>'+
      '<div class="sec">Sales Trend (Cartons)</div><div class="card">'+chartSvg(ss.map(x=>x.ctns),days.map(d=>pd(d).d))+'</div>';
  }
  return h+'</div>';
}

function vPlan(){
  const d=ST.planDate,vs=visitsOn(d),t=stats(vs),vmap=new Map(vs.map(o=>[o.shopId,o]));
  const q=ST.q.trim().toLowerCase();
  let list=DB.shops.filter(s=>!q||(s.name+' '+s.address+' '+s.owner).toLowerCase().includes(q));
  if(ST.tab==='p')list=list.filter(s=>vmap.get(s.id)&&vmap.get(s.id).st==='P');
  else if(ST.tab==='n')list=list.filter(s=>vmap.get(s.id)&&vmap.get(s.id).st==='N');
  list.sort((a,b)=>a.name.localeCompare(b.name));
  const rows=list.map(s=>{
    const v=vmap.get(s.id);
    const status=v?(v.st==='P'?'<span class="badge g">Productive · '+fmtC(orderCtn(v))+' ctn</span>':'<span class="badge n">Non Productive</span>'):'<span class="mut sm">'+esc(lastVisit(s.id,d))+'</span>';
    const pin=(s.lat!=null&&s.lng!=null)?'<a class="rb" data-act="noop" target="_blank" rel="noopener" href="https://www.google.com/maps?q='+s.lat+','+s.lng+'" aria-label="Open map">'+ic('pin',20)+'</a>':'<button class="rb off" data-act="needGps" aria-label="No GPS">'+ic('pin',20)+'</button>';
    const call=s.phone?'<a class="rb" data-act="noop" href="tel:'+esc(s.phone)+'" aria-label="Call">'+ic('phone',20)+'</a>':'<button class="rb off" data-act="needPhone" aria-label="No phone">'+ic('phone',20)+'</button>';
    return '<div class="srow" data-act="book" data-id="'+s.id+'"><div class="sav">'+esc((s.name||'?')[0].toUpperCase())+'</div><div class="grow"><div class="ttl">'+esc(s.name)+' <span class="badge '+(s.rw==='R'?'':'w')+'">'+esc(s.rw)+'</span></div><div class="mut">'+esc(s.address||'-')+'</div><div style="margin-top:3px">'+status+'</div></div>'+pin+call+'</div>';
  }).join('');
  return hdr('Visit Plan',{sub:(d===todayStr()?'Today · ':'')+fmtLong(d)})+
  '<div class="strip"><div><small>Productive Calls</small><b>'+t.prod+' / '+t.total+'</b></div><div><small>Non Productive</small><b>'+t.np+'</b></div><div><small>Cartons</small><b>'+fmtC(t.ctns)+'</b></div></div>'+
  '<div class="ptabs">'+[['a','All ('+DB.shops.length+')'],['p','Productive ('+t.prod+')'],['n','Non-Productive ('+t.np+')']].map(x=>'<button data-act="ptab" data-t="'+x[0]+'" class="'+(ST.tab===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div>'+
  '<div class="body"><div class="two"><input class="search" data-f="q" placeholder="Search store" value="'+esc(ST.q)+'" aria-label="Search store"><input class="search" type="date" data-f="pdate" value="'+esc(d)+'" aria-label="Visit date"></div>'+
  (rows||'<div class="empty">'+(DB.shops.length?'No stores here.':'No stores yet. Tap + to add your first store.')+'</div>')+'</div>'+
  '<button class="fab" data-act="addShop" aria-label="Add store">'+ic('plus',28)+'</button>';
}

function vGeo(){
  const q=ST.q.trim().toLowerCase();
  const list=DB.shops.filter(s=>!q||(s.name+' '+s.address).toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name));
  const tagged=DB.shops.filter(s=>s.lat!=null).length;
  return hdr('Geo Tagging',{sub:tagged+' of '+DB.shops.length+' stores tagged'})+'<div class="body"><input class="search" data-f="q" placeholder="Search store" value="'+esc(ST.q)+'" aria-label="Search store">'+
  (list.length?list.map(s=>'<div class="card"><div class="row"><div class="grow"><div class="ttl">'+esc(s.name)+'</div><div class="mut">'+esc(s.address||'-')+'</div><div class="mut sm">'+(s.lat!=null?'GPS: '+Number(s.lat).toFixed(5)+', '+Number(s.lng).toFixed(5):'Not tagged')+'</div></div>'+
    '<button class="btn sm" data-act="tagShop" data-id="'+s.id+'">'+ic('gps',18)+' '+(s.lat!=null?'Update':'Tag')+'</button><button class="btn sm" data-act="editShop" data-id="'+s.id+'" aria-label="Edit">'+ic('edit',18)+'</button></div></div>').join(''):'<div class="empty">No stores yet. Tap + to add one.</div>')+'</div>'+
  '<button class="fab" data-act="addShop" aria-label="Add store">'+ic('plus',28)+'</button>';
}
function vShopForm(){
  const s=ST.shop;
  const f=(k,l,ph,type)=>'<div class="fld"><label for="s-'+k+'">'+l+'</label><input class="in" id="s-'+k+'" data-s="'+k+'" '+(type?'type="'+type+'" inputmode="tel" ':'')+'value="'+esc(s[k])+'" placeholder="'+ph+'"></div>';
  return hdr(s.id?'Edit Store':'Add New Store',{back:true})+'<div class="body">'+
  f('name','Store Name','Please type')+f('owner','Owner Name','Please type')+f('phone','Owner Phone Number','03xx xxxxxxx','tel')+
  '<div class="fld"><label>R / W</label><div class="seg"><button data-act="rw" data-v="R" class="'+(s.rw==='R'?'on':'')+'">R · Retail</button><button data-act="rw" data-v="W.S" class="'+(s.rw==='W.S'?'on':'')+'">W.S · Wholesale</button></div></div>'+
  f('address','Store Address','e.g. Daal Bazaar')+f('landmark','Landmark','Please type')+f('locality','Locality','Please type')+
  '<div class="fld"><label>Store Location</label><div class="card row"><div class="grow mut" id="gpsTxt">'+(s.lat!=null?'GPS: '+Number(s.lat).toFixed(5)+', '+Number(s.lng).toFixed(5):'Not tagged')+'</div><button class="btn sm" data-act="gps">'+ic('gps',18)+' Update GPS</button></div></div>'+
  '<button class="btn p full" data-act="saveShop">'+ic('save',20)+' Save Store</button>'+(s.id?'<div style="height:10px"></div><button class="btn d full" data-act="delShop">Delete Store</button>':'')+'</div>';
}

function stepBox(p,k,label,v){
  return '<div class="qb"><label for="q-'+p.id+'-'+k+'">'+label+'</label><div class="step"><button data-act="dec" data-id="'+p.id+'" data-k="'+k+'" aria-label="Less '+label+'">−</button>'+
  '<input id="q-'+p.id+'-'+k+'" type="number" inputmode="numeric" min="0" data-q="'+p.id+'" data-k="'+k+'" class="'+(v?'has':'')+'" value="'+(v||'')+'" placeholder="0"><button data-act="inc" data-id="'+p.id+'" data-k="'+k+'" aria-label="More '+label+'">+</button></div></div>';
}
function hint(p,v){const c=v?(v.c||0)+(v.b||0)/(p.bpc||20):0;return (p.bpc||20)+' box = 1 ctn'+(c?' · '+fmtC(c)+' ctn':'');}
function vOrder(){
  const d=ST.draft,sh=shopById(d.shopId)||{name:'Store',rw:'',address:''};
  const list=DB.products.filter(p=>p.on||d.qty[p.id]);
  let body='';
  GORDER.forEach(g=>{
    const ps=list.filter(p=>p.g===g);if(!ps.length)return;
    body+='<div class="sec">'+GROUPS[g]+'</div>'+ps.map(p=>{const v=d.qty[p.id]||{c:0,b:0};
      return '<div class="pcard"><div class="row"><div class="grow pn">'+esc(p.name)+'</div><div class="mut sm" id="h-'+p.id+'">'+hint(p,d.qty[p.id])+'</div></div><div class="pq">'+stepBox(p,'c','Carton',v.c)+stepBox(p,'b','Box',v.b)+'</div></div>';}).join('');
  });
  if(!list.length)body='<div class="empty">No products yet. Add products from More > Products.</div>';
  return hdr(sh.name,{back:true,sub:(sh.rw?sh.rw+' · ':'')+(sh.address||'')})+'<div class="body">'+
  '<div class="fld"><label for="d-date">Visit date</label><input class="in" id="d-date" type="date" data-d="date" value="'+esc(d.date)+'"></div>'+body+
  '<div class="sec">Remarks</div><label class="card row" style="gap:10px"><input type="checkbox" data-d="disc" '+(d.disc?'checked':'')+' style="width:22px;height:22px"><span class="grow ttl">Discount '+esc(DB.settings.discPct||1.5)+'%</span></label>'+
  '<div class="fld"><label for="d-delivery">Delivery date (optional)</label><input class="in" id="d-delivery" type="date" data-d="delivery" value="'+esc(d.delivery||'')+'"></div>'+
  '<div class="fld"><label for="d-remarks">Remarks</label><textarea class="in" id="d-remarks" data-d="remarks" placeholder="Remarks">'+esc(d.remarks||'')+'</textarea></div>'+
  (d.id?'<button class="btn d full" data-act="delVisit">Delete this visit</button>':'')+'<div style="height:90px"></div></div>'+
  '<div class="bar"><div class="in2"><div class="grow mut sm">Total cartons<br><b id="tot">'+fmtC(orderCtn(d))+'</b></div><button class="btn o" data-act="nonProd">Non Productive</button><button class="btn p" data-act="saveOrder">Save Order</button></div></div>';
}

function vOrders(){
  const vs=visitsOn(ST.date),t=stats(vs);
  return hdr('Orders',{back:ST.stack.length>0,sub:t.total+' visits · '+fmtC(t.ctns)+' cartons'})+'<div class="body"><div class="fld"><label for="od">Date</label><input class="in" id="od" type="date" data-f="date" value="'+esc(ST.date)+'"></div>'+
  (vs.length?vs.map(o=>{const sh=shopById(o.shopId)||{name:'(deleted store)',address:'',rw:''};const r=remarksOf(o);
    return '<div class="card" data-act="editVisit" data-id="'+o.id+'" style="cursor:pointer"><div class="row"><div class="grow"><div class="ttl">'+esc(sh.name)+' <span class="badge '+(sh.rw==='R'?'':'w')+'">'+esc(sh.rw)+'</span></div><div class="mut">'+esc(sh.address||'-')+'</div></div>'+(o.st==='P'?'<b>'+fmtC(orderCtn(o))+' ctn</b>':'<span class="badge n">Non Productive</span>')+'</div>'+
    '<div class="chips">'+DB.products.filter(p=>o.qty[p.id]).map(p=>'<i>'+esc(p.name)+': <b>'+esc(cellText(o.qty[p.id]))+'</b></i>').join('')+'</div>'+(r?'<span class="note">'+esc(r)+'</span>':'')+'</div>';}).join(''):'<div class="empty">No visits on this date.</div>')+'</div>';
}

/* ---------- DSR data ---------- */
function colsFor(date){
  const used=new Set();visitsOn(date).forEach(o=>Object.keys(o.qty).forEach(k=>used.add(k)));
  const act=DB.products.filter(p=>p.on||used.has(p.id));const out=[];
  GORDER.forEach(g=>act.filter(p=>p.g===g).forEach(p=>out.push(p)));return out;
}
function dsrData(date){
  const vs=visitsOn(date),rows=vs.map(o=>{const sh=shopById(o.shopId)||{name:'(deleted store)',address:'',rw:'',phone:''};
    return {shop:sh.name,rw:sh.rw,addr:(sh.address||'')+(sh.phone?' / '+sh.phone:''),cells:o.qty,st:o.st,remarks:remarksOf(o),o};});
  const cols=colsFor(date);
  const sums=cols.map(p=>rows.reduce((s,r)=>s+(r.st==='P'?ctn(r.o,p):0),0));
  return {cols,rows,sums,...stock(date,cols,sums),total:sums.reduce((a,b)=>a+b,0),stat:stats(vs)};
}
function vDsr(){
  const D=dsrData(ST.date),n=Math.max(25,D.rows.length);let body='';
  for(let i=0;i<n;i++){const r=D.rows[i];
    body+='<tr><td><b>'+(i+1)+'</b></td><td class="l">'+esc(r?r.shop:'')+'</td><td>'+esc(r?r.rw:'')+'</td><td class="l">'+esc(r?r.addr:'')+'</td>'+D.cols.map(p=>'<td>'+esc(r?cellText(r.cells[p.id]):'')+'</td>').join('')+'<td class="l">'+esc(r?r.remarks:'')+'</td></tr>';}
  return hdr('DSR Report',{back:ST.stack.length>0,sub:D.stat.total+' visits'})+'<div class="body">'+
  '<div class="fld"><label for="dd">Date</label><input class="in" id="dd" type="date" data-f="date" value="'+esc(ST.date)+'"></div>'+
  '<div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>'+D.stat.total+'</b><span>Total Visits</span></div><div class="kpi" style="--c:var(--green)"><b>'+D.stat.prod+'</b><span>Productive</span></div><div class="kpi" style="--c:var(--orange)"><b>'+D.stat.np+'</b><span>Non Productive</span></div></div>'+
  '<div class="two"><button class="btn p" data-act="xlsx">'+ic('down',20)+' Excel</button><button class="btn p" data-act="pdf">'+ic('down',20)+' PDF</button></div><div style="height:8px"></div><button class="btn full" data-act="share">Share Excel</button><div style="height:12px"></div>'+
  '<div class="scroll"><table class="dsr"><thead><tr><th>#</th><th>Name shop keepers</th><th>R/W</th><th>Address/Phone No.</th>'+D.cols.map(p=>'<th>'+esc(p.name)+'</th>').join('')+'<th>Remarks</th></tr></thead><tbody><tr class="sum"><td colspan="4" class="l">Opening:</td>'+D.open.map((v,i)=>'<td id="open'+i+'">'+v+'</td>').join('')+'<td></td></tr>'+body+
  '<tr class="sum"><td colspan="4" class="l">Sales (Cartons):</td>'+D.sums.map(v=>'<td>'+(v?fmtC(v):'')+'</td>').join('')+'<td class="l">Total: '+fmtC(D.total)+' Ctn</td></tr>'+
  '<tr class="sum"><td colspan="4" class="l">Closing:</td>'+D.close.map((v,i)=>'<td id="close'+i+'">'+v+'</td>').join('')+'<td></td></tr>'+
  '<tr class="sum"><td colspan="4" class="l">Total Visits: '+D.stat.total+'</td><td colspan="'+(D.cols.length+1)+'" class="l">Productive: '+D.stat.prod+' &nbsp;|&nbsp; Non Productive: '+D.stat.np+' &nbsp;|&nbsp; Productivity: '+Math.round(D.stat.pct)+'%</td></tr></tbody></table></div></div>';
}

function vOps(){
  const t=stats(visitsOn(todayStr()));
  return hdr('Operations')+'<div class="body"><div class="tiles">'+
  '<button class="tile" data-act="tab" data-t="plan"><span class="chip-ic" style="--c:var(--blue)">'+ic('plan',26)+'</span>Book Order<small>'+t.total+' visits today</small></button>'+
  '<button class="tile" data-act="go" data-s="orders"><span class="chip-ic" style="--c:var(--green)">'+ic('list',26)+'</span>Orders<small>Day wise</small></button>'+
  '<button class="tile" data-act="go" data-s="dsr"><span class="chip-ic" style="--c:var(--orange)">'+ic('chart',26)+'</span>DSR Report<small>Excel / PDF</small></button>'+
  '<button class="tile" data-act="go" data-s="products"><span class="chip-ic" style="--c:var(--purple)">'+ic('box',26)+'</span>Products<small>'+DB.products.filter(p=>p.on).length+' active</small></button>'+
  '<button class="tile" data-act="tab" data-t="geo"><span class="chip-ic" style="--c:var(--red)">'+ic('gps',26)+'</span>Stores<small>'+DB.shops.length+' stores</small></button>'+
  '<button class="tile" data-act="addShop"><span class="chip-ic" style="--c:var(--blue)">'+ic('plus',26)+'</span>Add Store<small>New outlet</small></button></div></div>';
}

function vProducts(){
  let h=hdr('Products',{back:ST.stack.length>0,sub:DB.products.length+' products'})+'<div class="body">';
  GORDER.forEach(g=>{
    const ps=DB.products.filter(p=>p.g===g);if(!ps.length)return;
    h+='<div class="sec">'+GROUPS[g]+'</div>'+ps.map(p=>'<div class="card row" data-act="editProd" data-id="'+p.id+'" style="cursor:pointer"><span class="chip-ic" style="--c:var(--blue)">'+ic('box',22)+'</span><div class="grow"><div class="ttl">'+esc(p.name)+'</div><div class="mut">'+p.bpc+' box = 1 carton'+(Number(p.rate)>0?' · Rs '+fmtMoney(p.rate)+' / ctn':'')+'</div></div>'+(p.on?'<span class="badge g">Active</span>':'<span class="badge n">Off</span>')+'</div>').join('');
  });
  return h+'</div><button class="fab" data-act="addProd" aria-label="Add product">'+ic('plus',28)+'</button>';
}
function vProdForm(){
  const p=ST.prod;
  return hdr(p.id?'Edit Product':'Add Product',{back:true})+'<div class="body">'+
  '<div class="fld"><label for="p-name">Product name</label><input class="in" id="p-name" data-p="name" value="'+esc(p.name)+'" placeholder="e.g. Super Hockey 2"></div>'+
  '<div class="fld"><label>Section in DSR</label><div class="seg">'+GORDER.map(g=>'<button data-act="pg" data-v="'+g+'" class="'+(p.g===g?'on':'')+'">'+(g==='M'?'Match':g==='O'?'Oll Clean':'Other')+'</button>').join('')+'</div></div>'+
  '<div class="fld"><label for="p-bpc">Boxes in 1 carton</label><input class="in" id="p-bpc" type="number" inputmode="numeric" min="1" data-p="bpc" value="'+esc(p.bpc)+'"></div>'+
  '<div class="fld"><label for="p-rate">Rate per carton (optional)</label><input class="in" id="p-rate" type="number" inputmode="decimal" min="0" data-p="rate" value="'+(Number(p.rate)>0?esc(p.rate):'')+'" placeholder="0"></div>'+
  '<label class="card row" style="gap:10px"><input type="checkbox" data-p="on" '+(p.on?'checked':'')+' style="width:22px;height:22px"><span class="grow ttl">Active (show in order entry and DSR)</span></label>'+
  '<button class="btn p full" data-act="saveProd">'+ic('save',20)+' Save Product</button>'+(p.id?'<div style="height:10px"></div><button class="btn d full" data-act="delProd">Delete Product</button>':'')+'</div>';
}

function vMore(){
  const mi=(s,i,t,sub,c)=>'<button class="mi" data-act="go" data-s="'+s+'"><span class="chip-ic" style="--c:'+c+'">'+ic(i,22)+'</span><span class="grow"><span class="ttl">'+t+'</span><br><span class="mut">'+sub+'</span></span></button>';
  return hdr('More')+'<div class="body"><div class="menu">'+
  mi('products','box','Products',DB.products.length+' products',  'var(--purple)')+mi('settings','cog','Settings','Name, DSR header, targets','var(--blue)')+mi('orders','list','Orders','Day wise visits','var(--green)')+mi('dsr','chart','DSR Report','Excel and PDF','var(--orange)')+'</div>'+
  '<div class="sec">Backup</div><div class="two"><button class="btn" data-act="backup">Download backup</button><button class="btn" data-act="restore">Restore backup</button></div><input type="file" id="rf" accept=".json,application/json" hidden>'+
  '<div class="sec">Test data</div><button class="btn full" data-act="sample">Load sample data (19 Oct 2026)</button><div class="mut" style="margin-top:6px">Adds sample stores and visits, including boxes and Non Productive examples, to test Excel and PDF.</div>'+
  '<div class="sec">About</div><div class="card row"><span class="logo">S</span><div class="grow"><div class="ttl">Salesbyte</div><div class="mut">Visit plan, order booking and DSR. Data stays on this phone.</div></div></div></div>';
}
function vSettings(){
  const s=DB.settings,T=s.targets;
  const f=(k,l,ph)=>'<div class="fld"><label for="st-'+k+'">'+l+'</label><input class="in" id="st-'+k+'" data-st="'+k+'" value="'+esc(s[k])+'" placeholder="'+ph+'"></div>';
  const tg=(k,l)=>'<div class="fld"><label for="tg-'+k+'">'+l+'</label><input class="in" id="tg-'+k+'" type="number" inputmode="decimal" data-tg="'+k+'" value="'+esc(T[k])+'"></div>';
  return hdr('Settings',{back:true,sub:'DSR header and targets'})+'<div class="body">'+f('name','Name','Your name')+f('station','Station','Sheikhupura')+f('zone','Zone','Sheikhupura')+f('area','Area / Sales Person','Main Market')+f('dsrNo','DSR No.','')+f('discPct','Discount %','1.5')+
  '<div class="sec">Monthly targets</div><div class="two">'+tg('op','Outlet productivity %')+tg('cp','Call productivity %')+tg('cc','Cartons per call')+tg('sk','SKU per call')+tg('dc','Daily calls')+'</div></div>';
}

function render(){
  const sc=ST.screen;let h='';
  if(sc==='home')h=vHome();else if(sc==='plan')h=vPlan();else if(sc==='geo')h=vGeo();else if(sc==='more')h=vMore();else if(sc==='ops')h=vOps();
  else if(sc==='shopForm')h=vShopForm();else if(sc==='order')h=vOrder();else if(sc==='orders')h=vOrders();else if(sc==='dsr')h=vDsr();
  else if(sc==='products')h=vProducts();else if(sc==='prodForm')h=vProdForm();else if(sc==='settings')h=vSettings();
  $('#app').innerHTML=h;
  $('#nav').innerHTML=[['home','home','Home'],['ops','ops','Operations'],['plan','plan','Visit Plan'],['geo','gps','Geo Tagging'],['more','more','More']]
   .map(x=>'<button data-act="tab" data-t="'+x[0]+'" class="'+(ST.root===x[0]?'on':'')+(x[0]==='plan'?' mid':'')+'">'+(x[0]==='plan'?'<span>'+ic(x[1],26)+'</span>':ic(x[1],24))+x[2]+'</button>').join('');
}

/* ---------- actions ---------- */
function startVisit(shopId){
  const ex=visitOf(shopId,ST.planDate);
  ST.draft=ex?clone(ex):{id:'',shopId,date:ST.planDate,qty:{},st:'P',disc:false,delivery:'',remarks:''};
  go('order');
}
function setQty(pid,k,v,fromInput){
  v=Math.max(0,Math.floor(Number(v)||0));
  const q=ST.draft.qty;const cur=q[pid]||{c:0,b:0};cur[k]=v;
  if(!cur.c&&!cur.b)delete q[pid];else q[pid]=cur;
  const i=$('#q-'+pid+'-'+k);if(i){if(!fromInput)i.value=v||'';i.classList.toggle('has',v>0);}
  const p=prodById(pid),hh=$('#h-'+pid);if(hh&&p)hh.textContent=hint(p,q[pid]);
  const tt=$('#tot');if(tt)tt.textContent=fmtC(orderCtn(ST.draft));
}
function upsertVisit(d){
  if(d.id){const i=DB.orders.findIndex(o=>o.id===d.id);if(i>=0)DB.orders[i]=d;else DB.orders.push(d);}
  else{d.id=uid();d.ts=Date.now();DB.orders.push(d);}
  save();ST.planDate=d.date;ST.date=d.date;ST.stack=[];ST.screen='plan';ST.root='plan';ST.tab='a';ST.q='';render();window.scrollTo(0,0);
}
function getGps(done){
  if(!navigator.geolocation){toast('GPS is not available here');return;}
  toast('Getting location...');
  navigator.geolocation.getCurrentPosition(p=>done(+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6)),()=>toast('Could not get GPS. Allow location and try again.'),{enableHighAccuracy:true,timeout:15000,maximumAge:0});
}

document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
  if(a==='noop')return;
  if(a==='mNo'){$('#modal').hidden=true;ST.modalFn=null;}
  else if(a==='mYes'){$('#modal').hidden=true;const f=ST.modalFn;ST.modalFn=null;if(f)f();}
  else if(a==='back')back();
  else if(a==='tab')tab(t.dataset.t);
  else if(a==='go')go(t.dataset.s);
  else if(a==='htab'){ST.htab=t.dataset.t;render();}
  else if(a==='ptab'){ST.tab=t.dataset.t;render();}
  else if(a==='needGps')toast('This store has no GPS yet. Tag it from Geo Tagging.');
  else if(a==='needPhone')toast('No phone number saved for this store.');
  else if(a==='addShop'){ST.shop={id:'',name:'',owner:'',phone:'',rw:'R',address:'',landmark:'',locality:'',lat:null,lng:null};go('shopForm');}
  else if(a==='editShop'){ST.shop=Object.assign({},shopById(t.dataset.id));go('shopForm');}
  else if(a==='rw'){ST.shop.rw=t.dataset.v;render();}
  else if(a==='gps'){getGps((la,ln)=>{ST.shop.lat=la;ST.shop.lng=ln;const g=$('#gpsTxt');if(g)g.textContent='GPS: '+la.toFixed(5)+', '+ln.toFixed(5);toast('Location updated');});}
  else if(a==='tagShop'){const s=shopById(t.dataset.id);getGps((la,ln)=>{s.lat=la;s.lng=ln;save();toast('Location saved');render();});}
  else if(a==='saveShop'){
    const s=ST.shop;s.name=s.name.trim();if(!s.name){toast('Enter store name');return;}
    if(s.id){const i=DB.shops.findIndex(x=>x.id===s.id);DB.shops[i]=s;}else{s.id=uid();DB.shops.push(s);}
    save();toast('Store saved');back();
  }
  else if(a==='delShop'){
    if(DB.orders.some(o=>o.shopId===ST.shop.id)){toast('This store has visits, cannot delete');return;}
    ask('Delete this store?',()=>{DB.shops=DB.shops.filter(x=>x.id!==ST.shop.id);save();back();},'Delete');
  }
  else if(a==='book')startVisit(t.dataset.id);
  else if(a==='inc'){const q=ST.draft.qty[t.dataset.id];setQty(t.dataset.id,t.dataset.k,((q&&q[t.dataset.k])||0)+1);}
  else if(a==='dec'){const q=ST.draft.qty[t.dataset.id];setQty(t.dataset.id,t.dataset.k,((q&&q[t.dataset.k])||0)-1);}
  else if(a==='saveOrder'){
    const d=ST.draft;if(orderCtn(d)<=0){toast('Enter at least one carton or box, or tap Non Productive');return;}
    d.st='P';upsertVisit(d);toast('Order saved');
  }
  else if(a==='nonProd'){
    const d=ST.draft;const doIt=()=>{d.st='N';d.qty={};upsertVisit(d);toast('Marked Non Productive');};
    if(orderCtn(d)>0)ask('Quantities entered for this store will be removed. Mark as Non Productive?',doIt,'Mark'); else doIt();
  }
  else if(a==='editVisit'){const o=DB.orders.find(x=>x.id===t.dataset.id);if(o){ST.planDate=o.date;ST.draft=clone(o);go('order');}}
  else if(a==='delVisit')ask('Delete this visit?',()=>{DB.orders=DB.orders.filter(o=>o.id!==ST.draft.id);save();ST.stack=[];ST.screen='plan';ST.root='plan';render();toast('Visit deleted');},'Delete');
  else if(a==='addProd'){ST.prod={id:'',name:'',g:'X',bpc:20,rate:0,on:true};go('prodForm');}
  else if(a==='editProd'){ST.prod=Object.assign({},prodById(t.dataset.id));go('prodForm');}
  else if(a==='pg'){ST.prod.g=t.dataset.v;render();}
  else if(a==='saveProd'){
    const p=ST.prod;p.name=p.name.trim();p.bpc=Math.floor(Number(p.bpc))||0;p.rate=Number(p.rate)||0;
    if(!p.name){toast('Enter product name');return;}if(p.bpc<1){toast('Boxes in 1 carton must be 1 or more');return;}
    if(p.id){const i=DB.products.findIndex(x=>x.id===p.id);DB.products[i]=p;}else{p.id='p'+uid();DB.products.push(p);}
    save();toast('Product saved');back();
  }
  else if(a==='delProd'){
    if(DB.orders.some(o=>o.qty[ST.prod.id])){toast('Used in orders. Turn off Active instead.');return;}
    ask('Delete this product?',()=>{DB.products=DB.products.filter(x=>x.id!==ST.prod.id);save();back();},'Delete');
  }
  else if(a==='xlsx')downloadXlsx(false);
  else if(a==='share')downloadXlsx(true);
  else if(a==='pdf')downloadPdf();
  else if(a==='sample')loadSample();
  else if(a==='backup')saveBlob(new Blob([JSON.stringify(DB)],{type:'application/json'}),'Salesbyte_backup_'+todayStr()+'.json');
  else if(a==='restore')$('#rf').click();
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.f==='q'){ST.q=t.value;const pos=t.selectionStart;render();const n=$('[data-f="q"]');if(n){n.focus();try{n.setSelectionRange(pos,pos);}catch(x){}}}
  else if(t.dataset.q)setQty(t.dataset.q,t.dataset.k,t.value,true);
  else if(t.dataset.s)ST.shop[t.dataset.s]=t.value;
  else if(t.dataset.p){const k=t.dataset.p;ST.prod[k]=t.type==='checkbox'?t.checked:t.value;}
  else if(t.dataset.st){DB.settings[t.dataset.st]=t.dataset.st==='discPct'?(Number(t.value)||0):t.value;save();}
  else if(t.dataset.tg){DB.settings.targets[t.dataset.tg]=Number(t.value)||0;save();}
  else if(t.dataset.d){const k=t.dataset.d;ST.draft[k]=t.type==='checkbox'?t.checked:t.value;}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.f==='date'){ST.date=t.value||todayStr();render();}
  else if(t.dataset.f==='pdate'){ST.planDate=t.value||todayStr();render();}
  else if(t.id==='rf'&&t.files[0]){
    const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);if(!Array.isArray(j.shops)||!Array.isArray(j.orders))throw 0;
      ask('Replace current data with this backup?',()=>{DB=norm(j);save();toast('Backup restored');render();},'Restore');}
      catch(x){toast('Invalid backup file');}};r.readAsText(t.files[0]);
  }
});

/* ---------- files ---------- */
async function saveBlob(blob,name){
  try{
    if(window.claude&&window.claude.use){
      const dl=await window.claude.use('downloads');
      if(dl){await dl.save({filename:name,data:blob});return 'saved';}
    }
  }catch(e){if(e&&e.code==='declined')return 'declined';}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);
  return 'saved';
}
function fileStamp(date){const p=pd(date);return p.d+MONTHS[p.m-1].slice(0,3)+p.y;}
const NOTES=['① کتنے آرڈر لیے گئے۔','② کتنی نئی شاپس پر مال کیا گیا۔','③ اسٹاک پوزیشن خود چیک کرکے تحریر کریں۔','④ کتنے سپر اسٹور/ڈیپارٹمنٹل اسٹور وزٹ کیے۔'];

async function buildXlsx(date){
  if(!window.ExcelJS)throw new Error('Excel tool did not load. Check internet and reopen.');
  const D=dsrData(date),s=DB.settings,rows=D.rows;
  const cols=D.cols.slice();let pi=0;while(cols.length<6)cols.push({id:'__pad'+(pi++),name:'',g:'P'});
  const P=cols.length,T=5+P,n=Math.max(25,rows.length),r0=7;
  const wb=new ExcelJS.Workbook();
  const ws=wb.addWorksheet('DSR',{views:[{showGridLines:false}],pageSetup:{orientation:'landscape',paperSize:9,fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.3,right:.3,top:.4,bottom:.4,header:.2,footer:.2}}});
  ws.getColumn(1).width=6;ws.getColumn(2).width=34;ws.getColumn(3).width=8;ws.getColumn(4).width=30;
  for(let i=0;i<P;i++)ws.getColumn(5+i).width=10;ws.getColumn(T).width=36;
  const thin={style:'thin',color:{argb:'FF000000'}},B={top:thin,left:thin,bottom:thin,right:thin};
  const DARK='FF404040',LIGHT='FFE4E4E4',WHITE='FFFFFFFF';
  const put=(r,c,val,o)=>{o=o||{};const x=ws.getCell(r,c);x.value=val;
    x.font={name:'Arial',size:o.sz||9,bold:!!o.b,color:{argb:o.color||'FF000000'}};
    x.alignment={horizontal:o.al||'center',vertical:'middle',wrapText:true,readingOrder:o.rtl?'rtl':undefined};
    if(o.fill)x.fill={type:'pattern',pattern:'solid',fgColor:{argb:o.fill}};
    if(o.fmt)x.numFmt=o.fmt;return x;};
  const mg=(r1,c1,r2,c2)=>{if(r1===r2&&c1===c2)return;ws.mergeCells(r1,c1,r2,c2);};
  const box=(r1,c1,r2,c2)=>{for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)ws.getCell(r,c).border=B;};
  const numFmt=v=>v%1?'0.00':'0';
  // header rows 1-2
  const titleEnd=4+Math.min(4,Math.max(3,Math.floor(P/2)));
  const nr=T-titleEnd,sEnd=titleEnd+Math.max(1,Math.round(nr*0.55));
  mg(1,1,1,3);put(1,1,'Name: '+(s.name||''),{al:'left'});
  put(1,4,'Date: '+fmtLong(date),{al:'left'});
  mg(1,5,2,titleEnd);put(1,5,'D.S.R.',{b:true,sz:20,color:WHITE,fill:DARK});
  mg(1,titleEnd+1,1,sEnd);put(1,titleEnd+1,'Station: '+hStation(),{al:'left'});
  mg(1,sEnd+1,1,T);put(1,sEnd+1,'Zone: '+hZone(),{al:'left'});
  mg(2,1,2,4);put(2,1,'',{});
  mg(2,titleEnd+1,2,T-2);put(2,titleEnd+1,'Area / Sales Person: '+(s.area||''),{al:'left'});
  mg(2,T-1,2,T);put(2,T-1,'No.: '+(s.dsrNo||''),{al:'left'});
  box(1,1,2,T);
  // header rows 3-5
  mg(3,1,4,2);put(3,1,'Name shop keepers',{b:true,sz:11,color:WHITE,fill:DARK});
  mg(5,1,5,2);put(5,1,'',{});
  mg(3,3,5,3);put(3,3,'R/W',{b:true,sz:11,color:WHITE,fill:DARK});
  mg(3,4,5,4);put(3,4,'Address/Phone No.',{b:true,sz:11,color:WHITE,fill:DARK});
  mg(3,T,5,T);put(3,T,'Remarks',{b:true,sz:11,color:WHITE,fill:DARK});
  let ci=0;
  while(ci<cols.length){
    const g=cols[ci].g;let cj=ci;while(cj+1<cols.length&&cols[cj+1].g===g)cj++;
    const c1=5+ci,c2=5+cj;
    if(g==='M'){mg(3,c1,3,c2);put(3,c1,'MATCH DIVISION',{b:true,sz:9,fill:LIGHT});mg(4,c1,4,c2);put(4,c1,'SALES & POSITION',{b:true,sz:7,fill:LIGHT});}
    else{mg(3,c1,4,c2);put(3,c1,g==='P'?'':GROUPS[g],{b:true,sz:10,color:WHITE,fill:DARK});}
    ci=cj+1;
  }
  cols.forEach((p,i)=>put(5,5+i,p.name,{b:true,sz:7,fill:p.g==='P'?DARK:LIGHT}));
  box(3,1,5,T);
  ws.getRow(1).height=22;ws.getRow(2).height=22;ws.getRow(3).height=18;ws.getRow(4).height=14;ws.getRow(5).height=28;
  put(6,1,'Opening:',{b:true});mg(6,1,6,4);for(let c=5;c<=T;c++)put(6,c,D.open[c-5]||null,{b:true});box(6,1,6,T);
  // data
  for(let i=0;i<n;i++){
    const r=r0+i,x=rows[i];
    put(r,1,i+1,{b:true});put(r,2,x?x.shop:'',{});put(r,3,x?x.rw:'',{});put(r,4,x?x.addr:'',{});
    cols.forEach((p,k)=>{
      const v=x?x.cells[p.id]:null;
      if(v&&v.c&&!v.b)put(r,5+k,v.c,{fmt:'0'});else put(r,5+k,v?cellText(v):null,{});
    });
    put(r,T,x?x.remarks:'',{});
    ws.getRow(r).height=19;
  }
  box(r0,1,r0+n-1,T);
  // totals
  const rs=r0+n,rc=rs+1,rv=rc+1;
  mg(rs,1,rs,4);put(rs,1,'Sales (Cartons):',{b:true,al:'left',fill:LIGHT});
  cols.forEach((p,k)=>{const v=D.sums[k]||0;put(rs,5+k,v?Math.round(v*100)/100:null,{b:true,fill:LIGHT,fmt:numFmt(v)});});
  put(rs,T,'Total: '+fmtC(D.total)+' Ctn',{b:true,fill:LIGHT});
  mg(rc,1,rc,4);put(rc,1,'Closing:',{b:true,al:'left'});
  for(let c=5;c<=T;c++)put(rc,c,D.close[c-5]||null,{b:true});
  // visit summary
  const t=D.stat,a=Math.floor(P/3);
  mg(rv,1,rv,4);put(rv,1,'Visit Summary:',{b:true,al:'left',fill:LIGHT});
  const parts=[[5,4+a,'Total Visits: '+t.total],[5+a,4+2*a,'Productive: '+t.prod],[5+2*a,4+P,'Non Productive: '+t.np]];
  parts.forEach(x=>{mg(rv,x[0],rv,x[1]);put(rv,x[0],x[2],{b:true,fill:LIGHT});});
  put(rv,T,'Productivity: '+Math.round(t.pct)+'%  |  SKU/Call: '+fmt1(t.skuPerCall),{b:true,fill:LIGHT});
  box(rs,1,rv,T);
  ws.getRow(rs).height=20;ws.getRow(rc).height=24;ws.getRow(rv).height=22;
  // Urdu notes
  const rn=rv+2,half=4+Math.ceil(P/2);
  mg(rn,2,rn,4);put(rn,2,NOTES[3],{al:'right',rtl:true});
  mg(rn,5,rn,half);put(rn,5,NOTES[2],{al:'right',rtl:true});
  mg(rn,half+1,rn,4+P);put(rn,half+1,NOTES[1],{al:'right',rtl:true});
  put(rn,T,NOTES[0],{al:'right',rtl:true});
  ws.getRow(rn).height=24;
  return wb.xlsx.writeBuffer();
}
async function downloadXlsx(share){
  const date=ST.date;
  if(!visitsOn(date).length){toast('No visits on this date');return;}
  try{
    const buf=await buildXlsx(date);
    const name='DSR_'+(ST.sid?hStation().replace(/[^\w]+/g,'_')+'_':'')+fileStamp(date)+'.xlsx';
    const type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    const blob=new Blob([buf],{type});
    if(share&&navigator.canShare){
      const f=new File([blob],name,{type});
      if(navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:name});return;}catch(e){if(e&&e.name==='AbortError')return;}}
    }
    const r=await saveBlob(blob,name);if(r==='saved')toast('Excel ready: '+name);
  }catch(e){toast(String(e.message||e));}
}

function buildPdf(date){
  if(!(window.jspdf&&window.jspdf.jsPDF))throw new Error('PDF tool did not load. Check internet and reopen.');
  const doc=new window.jspdf.jsPDF({orientation:'landscape',unit:'mm',format:'a4'});
  const D=dsrData(date),rows=D.rows,s=DB.settings,cols=D.cols,P=cols.length;
  const W=297,H=210,mx=10,tw=W-2*mx;
  const base=[8,44,11,36],baseSum=99,remMin=40;
  const pw=P?Math.min(14,(tw-baseSum-remMin)/P):12;
  const wd=base.concat(cols.map(()=>pw));wd.push(tw-wd.reduce((a,b)=>a+b,0));
  const xs=[];let ax=mx;for(const w of wd){xs.push(ax);ax+=w;}
  const LAST=wd.length-1,DARK=[64,64,64],LIGHT=[228,228,228],WH=[255,255,255];
  doc.setLineWidth(0.2);doc.setDrawColor(40);
  function box(x,y,w,h,fill){if(fill){doc.setFillColor(fill[0],fill[1],fill[2]);doc.rect(x,y,w,h,'FD');}else doc.rect(x,y,w,h,'S');}
  function put(t,x,y,w,h,o){
    o=o||{};box(x,y,w,h,o.fill);if(t===''||t==null)return;
    const sz=o.sz||7.5;doc.setFont('helvetica',o.b?'bold':'normal');doc.setFontSize(sz);
    const c=o.color||[0,0,0];doc.setTextColor(c[0],c[1],c[2]);
    const lines=doc.splitTextToSize(String(t),Math.max(4,w-1.6)).slice(0,o.max||2);
    const lh=sz*0.3528*1.15;let ty=y+(h-lines.length*lh)/2+lh*0.8;
    for(const ln of lines){if(o.al==='l')doc.text(ln,x+1.2,ty);else doc.text(ln,x+w/2,ty,{align:'center'});ty+=lh;}
  }
  const gh=5,bh=9,hh=gh+bh;
  function colHeader(y0){
    for(const l of [[0,'#'],[1,'Name shop keepers'],[2,'R/W'],[3,'Address/Phone No.'],[LAST,'Remarks']])put(l[1],xs[l[0]],y0,wd[l[0]],hh,{fill:DARK,color:WH,b:true,sz:7.5});
    let i=0;
    while(i<P){const g=cols[i].g;let j=i;while(j+1<P&&cols[j+1].g===g)j++;
      const x=xs[4+i],w=xs[4+j]+wd[4+j]-x;
      if(g==='M')put('MATCH DIVISION',x,y0,w,gh,{fill:LIGHT,b:true,sz:7});else put(GROUPS[g],x,y0,w,gh,{fill:DARK,color:WH,b:true,sz:7.5});
      i=j+1;}
    cols.forEach((p,k)=>put(p.name,xs[4+k],y0+gh,wd[4+k],bh,{fill:LIGHT,b:true,sz:5.8,max:3}));
    return y0+hh;
  }
  const hb=[['Name: '+(s.name||''),70,'l'],['Date: '+fmtLong(date),50,'l'],['D.S.R.',57,'t'],['Station: '+hStation(),50,'l'],['Zone: '+hZone(),tw-227,'l']];
  let hx=mx;
  for(const b of hb){if(b[2]==='t')put(b[0],hx,10,b[1],16,{fill:DARK,color:WH,b:true,sz:18});else put(b[0],hx,10,b[1],8,{al:'l',sz:8.5});hx+=b[1];}
  put('Area / Sales Person: '+(s.area||''),mx,18,120,8,{al:'l',sz:8.5});
  put('No.: '+(s.dsrNo||''),mx+177,18,tw-177,8,{al:'l',sz:8.5});
  let y=colHeader(28);const rh=5.2,n=Math.max(25,rows.length);
  put('Opening:',mx,y,wd[0]+wd[1]+wd[2]+wd[3],6,{al:'l',b:true,sz:8});cols.forEach((p,k)=>put(D.open[k],xs[4+k],y,wd[4+k],6,{b:true,sz:6.4}));put('',xs[LAST],y,wd[LAST],6);y+=6;
  for(let i=0;i<n;i++){
    if(y+rh>H-30){doc.addPage();y=colHeader(10);}
    const r=rows[i];
    put(String(i+1),xs[0],y,wd[0],rh,{b:true,sz:7});
    put(r?r.shop:'',xs[1],y,wd[1],rh,{al:'l',sz:7,max:1});
    put(r?r.rw:'',xs[2],y,wd[2],rh,{sz:7});
    put(r?r.addr:'',xs[3],y,wd[3],rh,{al:'l',sz:7,max:1});
    cols.forEach((p,k)=>put(r?cellText(r.cells[p.id]):'',xs[4+k],y,wd[4+k],rh,{sz:6.4}));
    put(r?r.remarks:'',xs[LAST],y,wd[LAST],rh,{al:'l',sz:6.2,max:1});
    y+=rh;
  }
  if(y+30>H-6){doc.addPage();y=10;}
  const lw=wd[0]+wd[1]+wd[2]+wd[3];
  put('Sales (Cartons):',mx,y,lw,6,{al:'l',b:true,sz:8,fill:LIGHT});
  cols.forEach((p,k)=>put(D.sums[k]?fmtC(D.sums[k]):'',xs[4+k],y,wd[4+k],6,{b:true,sz:7.5,fill:LIGHT}));
  put('Total: '+fmtC(D.total)+' Ctn',xs[LAST],y,wd[LAST],6,{al:'l',b:true,sz:8,fill:LIGHT});y+=6;
  put('Closing:',mx,y,lw,6,{al:'l',b:true,sz:8});cols.forEach((p,k)=>put(D.close[k],xs[4+k],y,wd[4+k],6,{b:true,sz:6.4}));put('',xs[LAST],y,wd[LAST],6);y+=6;
  const t=D.stat;put('Visit Summary:',mx,y,lw,7,{al:'l',b:true,sz:8,fill:LIGHT});
  const sw=(xs[LAST]-xs[4])/3;
  [['Total Visits: '+t.total],['Productive: '+t.prod],['Non Productive: '+t.np]].forEach((x,i)=>put(x[0],xs[4]+sw*i,y,sw,7,{b:true,sz:8,fill:LIGHT}));
  put('Productivity: '+Math.round(t.pct)+'%  |  SKU/Call: '+fmt1(t.skuPerCall),xs[LAST],y,wd[LAST],7,{al:'l',b:true,sz:7,fill:LIGHT});y+=11;
  doc.setFont('helvetica','normal');doc.setFontSize(7);doc.setTextColor(90,90,90);
  doc.text('1) Orders taken        2) New shops opened        3) Check stock position yourself        4) Super / departmental stores visited',mx,Math.min(y,H-6));
  return doc;
}
async function downloadPdf(){
  const date=ST.date;
  if(!visitsOn(date).length){toast('No visits on this date');return;}
  try{
    const doc=buildPdf(date);const name='DSR_'+(ST.sid?hStation().replace(/[^\w]+/g,'_')+'_':'')+fileStamp(date)+'.pdf';
    const r=await saveBlob(doc.output('blob'),name);if(r==='saved')toast('PDF ready: '+name);
  }catch(e){toast(String(e.message||e));}
}

/* ---------- sample data ---------- */
function loadSample(){
  const s=DB.settings;
  if(!s.name)s.name='Hammad Asi';if(!s.station)s.station='Sheikhupura';if(!s.zone)s.zone='Sheikhupura';if(!s.area)s.area='Main Market';
  const D='2026-10-19';let added=0,i=0;
  const mkShop=(n,rw,a)=>{let sh=DB.shops.find(z=>z.name===n&&z.address===a);if(!sh){sh={id:uid(),name:n,owner:'',phone:'',landmark:'',locality:'',lat:null,lng:null,rw:rw==='R'?'R':'W.S',address:a};DB.shops.push(sh);}return sh;};
  SAMPLE.forEach(x=>{
    const sh=mkShop(x.n,x.rw,x.a);
    if(!DB.orders.some(o=>o.shopId===sh.id&&o.date===D)){
      const q={};for(const k in x.q)q[k]={c:x.q[k],b:0};
      if(x.n==='Ahmad K S')q.sh={c:0,b:12};
      if(x.n==='Irfan K S')q.sh={c:1,b:10};
      DB.orders.push({id:uid(),shopId:sh.id,date:D,qty:q,st:'P',disc:!!x.d,delivery:x.v||'',remarks:'',ts:Date.now()+(i++)});added++;
    }
  });
  [['Sample Store (Non Productive)','R','Faisal Bazaar'],['Sample Store 2 (Non Productive)','R','Vanike Chowk']].forEach(x=>{
    const sh=mkShop(x[0],x[1],x[2]);
    if(!DB.orders.some(o=>o.shopId===sh.id&&o.date===D)){DB.orders.push({id:uid(),shopId:sh.id,date:D,qty:{},st:'N',disc:false,delivery:'',remarks:'',ts:Date.now()+(i++)});added++;}
  });
  save();ST.date=D;ST.planDate=D;toast(added?('Sample loaded: '+added+' visits (19 Oct 2026)'):'Sample already loaded');render();
}

render();
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){navigator.serviceWorker.register('sw.js').catch(()=>{});}

/* ---------- zones, stations, day stock, reports ---------- */
DB.zones=DB.zones||[];DB.stations=DB.stations||[];DB.days=DB.days||{};
ST.sid='';ST.rep='prod';ST.from=todayStr().slice(0,8)+'01';ST.to=todayStr();
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
function ensure(){DB.zones=DB.zones||[];DB.stations=DB.stations||[];DB.days=DB.days||{};}
const stn=id=>(DB.stations||[]).find(x=>x.id===id);
const zoneOf=s=>s&&(DB.zones||[]).find(z=>z.id===s.zoneId);
function stOf(o){return o.stationId||(shopById(o.shopId)||{}).stationId||'';}
const hStation=()=>ST.sid?(stn(ST.sid)||{}).name||'':DB.settings.station||'';
const hZone=()=>ST.sid?(zoneOf(stn(ST.sid))||{}).name||'':DB.settings.zone||'';
const dkey=(d,s)=>d+'|'+s;
const closed=(d,s)=>!!(s&&DB.days[dkey(d,s)]&&DB.days[dkey(d,s)].closed);
function stSelect(all){return '<div class="fld"><label>Station</label><select class="in" data-x="sid"><option value="">'+all+'</option>'+DB.zones.map(z=>'<optgroup label="'+esc(z.name)+'">'+DB.stations.filter(s=>s.zoneId===z.id).map(s=>'<option value="'+s.id+'"'+(ST.sid===s.id?' selected':'')+'>'+esc(s.name)+'</option>').join('')+'</optgroup>').join('')+'</select></div>';}
function inBody(h,x){return h.replace('<div class="body">','<div class="body">'+x);}
function ctnText(n,p){const bpc=p.bpc||20,t=Math.round(Math.abs(n)*bpc),v={c:Math.floor(t/bpc),b:t%bpc};return t?(n<0?'-':'')+cellText(v):'0';}
function stock(date,cols,sums){
  const day=ST.sid&&DB.days[dkey(date,ST.sid)],op=(day&&day.open)||{};
  return {open:cols.map(p=>op[p.id]?cellText(op[p.id]):''),
    close:cols.map((p,i)=>op[p.id]||(day&&sums[i])?ctnText((op[p.id]?(op[p.id].c||0)+(op[p.id].b||0)/(p.bpc||20):0)-sums[i],p):'')};
}
const _plan=vPlan;
vPlan=function(){
  ensure();if(!DB.stations.length)return inBody(_plan(),'<button class="btn p full" data-act="go" data-s="setup">Pehle Zone aur Station banayen</button><div style="height:10px"></div>');
  const all=DB.shops;DB.shops=ST.sid?all.filter(s=>s.stationId===ST.sid):[];
  let h=_plan();DB.shops=all;
  return inBody(h,stSelect('Pehle station select karein')+(ST.sid?'<button class="btn p full" data-act="xEnd">'+(closed(ST.planDate,ST.sid)?'Day ended · Reopen':'End Day')+'</button><div style="height:8px"></div>':''));
};
const _dsr=vDsr;
vDsr=function(){
  ensure();let x=stSelect('All stations');
  if(ST.sid){
    const day=DB.days[dkey(ST.date,ST.sid)]||{},op=day.open||{};
    x+='<details class="card"'+(day.open?'':' open')+'><summary class="ttl">Opening stock (Ctn / Box)</summary>'+colsFor(ST.date).map(p=>'<div class="row"><div class="grow">'+esc(p.name)+'</div>'+['c','b'].map(k=>'<input class="in" style="width:72px" type="number" min="0" inputmode="numeric" data-x="op" data-p="'+p.id+'" data-k="'+k+'" placeholder="'+(k==='c'?'Ctn':'Box')+'" value="'+((op[p.id]||{})[k]||'')+'"'+(day.closed?' disabled':'')+' aria-label="'+esc(p.name)+' '+k+'">').join('')+'</div>').join('')+(day.closed?'':'<button class="btn full" data-act="xPrev">Pichli closing ko opening banayen</button>')+'</details>';
  }else x+='<div class="mut">Opening aur closing ke liye station select karein.</div>';
  return inBody(_dsr(),x);
};
const _form=vShopForm;
vShopForm=function(){
  ensure();const s=ST.shop;s.type=s.type||'Store';
  return inBody(_form(),stSelect('Station select karein').replace('data-x="sid"','data-x="shopSt"').replace(/ selected/g,'').replace('value="'+s.stationId+'"','value="'+s.stationId+'" selected')+'<div class="fld"><label>Type</label><select class="in" data-x="type">'+['Store','Distributor'].map(t=>'<option'+(s.type===t?' selected':'')+'>'+t+'</option>').join('')+'</select></div>');
};
const _ops=vOps;
vOps=function(){return _ops().replace('<button class="tile"','<button class="tile" data-act="go" data-s="setup">'+ic('store',26)+'<span>Zones &amp; Stations</span></button><button class="tile" data-act="go" data-s="rep">'+ic('chart',26)+'<span>Reports</span></button><button class="tile"');};
function addrSelect(id){
  const m={};DB.shops.forEach(x=>{if(!stn(x.stationId)){const a=(x.address||'').trim();m[a]=(m[a]||0)+1;}});
  return '<select class="in" data-x="addr" data-id="'+id+'" aria-label="Address wise stores lagayen"><option value="-">Address wise purani stores lagayen</option>'+Object.keys(m).sort().map(a=>'<option value="'+esc(a)+'">'+esc(a||'(address khali)')+' ('+m[a]+')</option>').join('')+'</select>';
}
function vSetup(){
  const free=DB.shops.filter(s=>!stn(s.stationId)).length;
  const add=(id,ph,act,z)=>'<div class="two"><input class="in" id="'+id+'" placeholder="'+ph+'" aria-label="'+ph+'"><button class="btn p" data-act="'+act+'" data-id="'+z+'">Add</button></div>';
  return hdr('Zones & Stations',{back:true})+'<div class="body">'+add('zn','New zone','xZone','')+DB.zones.map(z=>'<div class="sec">'+esc(z.name)+'</div>'+DB.stations.filter(s=>s.zoneId===z.id).map(s=>'<div class="card"><div class="ttl">'+esc(s.name)+'</div><div class="mut">'+DB.shops.filter(x=>x.stationId===s.id).length+' stores / distributors</div><div class="two"><button class="btn" data-act="xShop" data-id="'+s.id+'">Add store / distributor</button>'+(free?addrSelect(s.id):'')+(free?'<button class="btn" data-act="xAssign" data-id="'+s.id+'">'+free+' purani stores yahan lagayen</button>':'')+'</div></div>').join('')+add('sn'+z.id,'New station','xStation',z.id)).join('')+'</div>';
}
function repData(){
  const list=DB.stations.filter(s=>!ST.sid||s.id===ST.sid).map(s=>({id:s.id,n:s.name,z:(zoneOf(s)||{}).name||''}));
  if(!ST.sid)list.push({id:'',n:'No station',z:''});
  const rng=DB.orders.filter(o=>o.date>=ST.from&&o.date<=ST.to);
  const of=id=>rng.filter(o=>(stn(stOf(o))?stOf(o):'')===id);
  let head,rows=[];
  if(ST.rep==='prod'){head=['Zone','Station','Visit days','Calls','Productive','Non Prod.','Productivity %','Cartons','SKU/Call'];
    list.forEach(s=>{const v=of(s.id);if(!v.length)return;const t=stats(v);rows.push([s.z,s.n,new Set(v.map(o=>o.date)).size,t.total,t.prod,t.np,Math.round(t.pct),fmtC(t.ctns),fmt1(t.skuPerCall)]);});}
  else if(ST.rep==='sale'){head=['Station','Product','Cartons','Value'];
    list.forEach(s=>{const v=of(s.id).filter(isProd);DB.products.forEach(p=>{const c=v.reduce((a,o)=>a+ctn(o,p),0);if(c)rows.push([s.n,p.name,fmtC(c),Math.round(c*(p.rate||0))]);});});}
  else if(ST.rep==='store'){head=['Station','Store','Type','Owner','Phone','R/W','Address','Visits','Productive','Cartons','Last visit'];
    list.forEach(s=>DB.shops.filter(x=>(stn(x.stationId)?x.stationId:'')===s.id).forEach(x=>{const v=rng.filter(o=>o.shopId===x.id),t=stats(v);rows.push([s.n,x.name,x.type||'Store',x.owner,x.phone,x.rw,x.address,t.total,t.prod,fmtC(t.ctns),v.map(o=>o.date).sort().pop()||'']);}));}
  else{head=['Date','Station','Calls','Cartons','Status'];
    list.filter(s=>s.id).forEach(s=>{const ds=new Set(of(s.id).map(o=>o.date));Object.keys(DB.days).forEach(k=>{const a=k.split('|');if(a[1]===s.id&&a[0]>=ST.from&&a[0]<=ST.to)ds.add(a[0]);});
      ds.forEach(d=>{const t=stats(of(s.id).filter(o=>o.date===d));rows.push([d,s.n,t.total,fmtC(t.ctns),closed(d,s.id)?'Saved':'Open',s.id]);});});rows.sort((a,b)=>b[0].localeCompare(a[0]));}
  return {head,rows};
}
function vRep(){
  const R=repData(),dt=(k,l)=>'<div class="fld"><label>'+l+'</label><input class="in" type="date" data-x="'+k+'" value="'+ST[k]+'"></div>';
  return hdr('Reports',{back:true})+'<div class="body">'+stSelect('All stations')+'<div class="two">'+dt('from','From')+dt('to','To')+'</div><div class="ptabs">'+[['prod','Productivity'],['sale','Products'],['store','Stores'],['dsr','DSR']].map(x=>'<button data-act="xTab" data-v="'+x[0]+'" class="'+(ST.rep===x[0]?'on':'')+'">'+x[1]+'</button>').join('')+'</div><button class="btn p full" data-act="xCsv">Download Excel (CSV)</button><div style="height:8px"></div><div class="scroll"><table class="dsr"><thead><tr>'+R.head.map(c=>'<th>'+c+'</th>').join('')+'</tr></thead><tbody>'+R.rows.map(r=>'<tr'+(ST.rep==='dsr'?' data-act="xOpen" data-d="'+r[0]+'" data-id="'+r[5]+'"':'')+'>'+r.slice(0,R.head.length).map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'+(R.rows.length?'':'<div class="empty">Is range mein koi data nahi.</div>')+'</div>';
}
const _more=vMore;
vMore=function(){
  const row=(s,i,t,sub)=>'<button class="mi" data-act="go" data-s="'+s+'"><span class="chip-ic" style="--c:var(--blue)">'+ic(i,26)+'</span><span class="grow"><span class="ttl" style="display:block">'+t+'</span><span class="mut">'+sub+'</span></span></button>';
  return _more().replace('<button class="mi"',row('setup','store','Zones &amp; Stations','Zone, station, stores')+row('rep','chart','Reports','Station aur date wise')+'<button class="mi"').replace('Data stays on this phone.','Data stays on this phone. <b>Version 5</b>');
};
const _render=render;
render=function(){ensure();_render();if(ST.screen==='setup')$('#app').innerHTML=vSetup();if(ST.screen==='rep')$('#app').innerHTML=vRep();};
const _up=upsertVisit;
upsertVisit=function(d){
  const s=(shopById(d.shopId)||{}).stationId||'';d.stationId=d.stationId||s;
  if(closed(d.date,d.stationId)){toast('Day end ho chuka hai, pehle Reopen karein');return;}
  _up(d);
};
/* lock an ended day */
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act="delVisit"]');
  if(t&&closed(ST.draft.date,stOf(ST.draft))){e.stopImmediatePropagation();toast('Day end ho chuka hai, pehle Reopen karein');}
},true);
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,id=t.dataset.id;
  if(a==='xZone'||a==='xStation'){const n=$(a==='xZone'?'#zn':'#sn'+id).value.trim();if(!n){toast('Naam likhein');return;}
    if(a==='xZone')DB.zones.push({id:uid(),name:n});else DB.stations.push({id:uid(),zoneId:id,name:n});save();render();}
  else if(a==='xShop'){ST.shop={id:'',name:'',owner:'',phone:'',rw:'R',address:'',landmark:'',locality:'',lat:null,lng:null,stationId:id};go('shopForm');}
  else if(a==='addShop'&&ST.shop){ST.shop.stationId=ST.sid;render();}
  else if(a==='xAssign')ask('Baqi sab stores is station mein dalein?',()=>{DB.shops.forEach(s=>{if(!stn(s.stationId))s.stationId=id;});save();render();});
  else if(a==='xEnd'){const k=dkey(ST.planDate,ST.sid),day=DB.days[k]=DB.days[k]||{};
    ask(day.closed?'Is din ko dobara kholein?':'Day end karke report save karein?',()=>{day.closed=!day.closed;
      if(day.closed){DB.orders.forEach(o=>{if(o.date===ST.planDate&&stOf(o)===ST.sid)o.stationId=ST.sid;});saveBlob(new Blob([JSON.stringify(DB)],{type:'application/json'}),'Salesbyte_backup_'+ST.planDate+'.json');ST.date=ST.planDate;}
      save();render();toast(day.closed?'Report save ho gayi':'Day reopen ho gaya');});}
  else if(a==='xPrev'){const k=dkey(ST.date,ST.sid),prev=Object.keys(DB.days).filter(x=>x.split('|')[1]===ST.sid&&x<k).sort().pop();
    if(!prev){toast('Is station ka pichla din nahi mila');return;}
    const d=prev.split('|')[0],op=DB.days[prev].open||{},v=visitsOn(d).filter(isProd),open={};
    DB.products.forEach(p=>{const bpc=p.bpc||20,o=op[p.id]||{},n=Math.round(((o.c||0)+(o.b||0)/bpc-v.reduce((s,x)=>s+ctn(x,p),0))*bpc);if(n>0)open[p.id]={c:Math.floor(n/bpc),b:n%bpc};});
    (DB.days[k]=DB.days[k]||{}).open=open;save();render();}
  else if(a==='xTab'){ST.rep=t.dataset.v;render();}
  else if(a==='xOpen'){ST.sid=id;ST.date=t.dataset.d;go('dsr');}
  else if(a==='xCsv'){const R=repData(),csv=[R.head].concat(R.rows.map(r=>r.slice(0,R.head.length))).map(r=>r.map(c=>'"'+String(c==null?'':c).replace(/^[=+\-@]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');
    saveBlob(new Blob(['\ufeff'+csv],{type:'text/csv'}),'Salesbyte_'+ST.rep+'_'+ST.from+'_'+ST.to+'.csv');}
});
document.addEventListener('change',e=>{
  const t=e.target,k=t.dataset.x;if(!k)return;
  if(k==='addr'){const a=t.value;if(a!=='-')ask((a||'Khali address')+' ki stores is station mein dalein?',()=>{DB.shops.forEach(x=>{if(!stn(x.stationId)&&(x.address||'').trim()===a)x.stationId=t.dataset.id;});save();render();});}
  else if(k==='shopSt')ST.shop.stationId=t.value;
  else if(k==='type')ST.shop.type=t.value;
  else if(k==='op'){const key=dkey(ST.date,ST.sid),day=DB.days[key]=DB.days[key]||{},o=day.open=day.open||{},v=o[t.dataset.p]=o[t.dataset.p]||{c:0,b:0};v[t.dataset.k]=Math.max(0,Math.floor(+t.value||0));save();
    const D=dsrData(ST.date);['open','close'].forEach(r=>D[r].forEach((x,i)=>{const c=$('#'+r+i);if(c)c.textContent=x;}));}
  else{ST[k]=t.value;render();}
});
render();
