/* ===== Offline režim + inštalácia =====
   Ovládanie je v paneli Nastavenia (koliesko hore, settings.js), tu je len logika a texty:
   - "Stiahnuť pre offline" – dobrovoľné, nič sa nesťahuje samo
   - "Inštalovať na plochu" – len tam, kde to prehliadač ponúka (Android/Chrome); na iOS krátky návod
   Postup je v localStorage, takže funguje bez internetu aj po reštarte. */
(function(){
const TT={
 sk:{ot:'OFFLINE A INŠTALÁCIA',od:p=>'Sťahujem… '+p+' %',or:'Hotovo, apka funguje aj bez internetu.',
  oe:'Niečo sa nestiahlo. Skús znova.',os:'Stiahni apku do zariadenia, aby fungovala bez internetu.',
  go:'Stiahnuť pre offline',re:'Skúsiť znova',inst:'Inštalovať na plochu',
  ios:'Na plochu: Zdieľať → Pridať na plochu.',and:'Na plochu: menu prehliadača → Inštalovať aplikáciu.',
  inst_ok:'Nainštalované na ploche.',
  vt:'VERZIA',vcur:v=>'Verzia '+v,vbusy:'Kontrolujem…',vok:'Máš najnovšiu verziu.',vnew:v=>'Dostupná nová verzia '+v+'.',verr:'Nepodarilo sa skontrolovať. Si online?',
  vchk:'Skontrolovať aktualizácie',vgo:v=>'Aktualizovať na '+v,ut:v=>'Dostupná nová verzia '+v,ub:'Aktualizovať',
  nosw:'Sťahovanie funguje, len keď je apka otvorená cez webovú adresu (nie ako súbor z disku). Súbor z disku offline funguje sám.'},
 en:{ot:'OFFLINE & INSTALL',od:p=>'Downloading… '+p+'%',or:'Done, the app works without internet.',
  oe:'Something did not download. Try again.',os:'Save the app on this device so it works without internet.',
  go:'Download for offline',re:'Try again',inst:'Install to home screen',
  ios:'To home screen: Share → Add to Home Screen.',and:'To home screen: browser menu → Install app.',
  inst_ok:'Installed on your home screen.',
  vt:'VERSION',vcur:v=>'Version '+v,vbusy:'Checking…',vok:'You have the latest version.',vnew:v=>'New version '+v+' available.',verr:'Could not check. Are you online?',
  vchk:'Check for updates',vgo:v=>'Update to '+v,ut:v=>'New version '+v+' available',ub:'Update',
  nosw:'Downloading works only when the app is opened from a web address (not as a file from disk). A file on disk already works offline.'}};
const T=()=>TT[S.lang==='en'?'en':'sk'];
const $i=id=>document.getElementById(id);
const sw='serviceWorker' in navigator&&/^https?:$/.test(location.protocol);
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
let st={done:0,total:0,ready:false,run:false,err:false},dip=null;

try{if(localStorage.getItem('evershade.offline')==='1')st.ready=true}catch(_){}

function paint(){const t=T(),m=$i('offm');if(!m)return;
 const pct=st.total?Math.round(st.done/st.total*100):0;
 /* stav sa ukáže na každom kolieske nastavení: zelená bodka = stiahnuté, pulz a kruh = sťahuje sa */
 document.querySelectorAll('[data-st]').forEach(o=>{o.classList.toggle('ok',st.ready);o.classList.toggle('run',st.run)});
 m.classList.toggle('ok',st.ready);
 const rc=$i('offc');if(rc)rc.style.strokeDashoffset=142-142*(st.ready?1:pct/100);
 $i('offpb').style.width=(st.ready?100:pct)+'%';
 $i('offt').textContent=t.ot;
 $i('offs').textContent=!sw?t.nosw:st.ready?t.or:st.run?t.od(pct):st.err?t.oe:t.os;
 const g=$i('offgo');g.textContent=st.err?t.re:t.go;g.hidden=!sw||st.ready;g.disabled=st.run;g.style.opacity=st.run?.5:1;
 const b=$i('offin');b.textContent=t.inst;b.hidden=!dip||standalone();
 $i('offh').textContent=standalone()?'':dip?'':ios?t.ios:t.and}

function start(reg){const w=reg&&(reg.active||reg.waiting||reg.installing);if(!w)return;st.run=true;st.err=false;paint();w.postMessage({type:'precache'})}
$i('offgo').onclick=()=>{if(st.run||st.ready||!sw)return;navigator.serviceWorker.ready.then(start)};
$i('offin').onclick=async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(_){}dip=null;paint()};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;paint()});
window.addEventListener('appinstalled',()=>{dip=null;toast(T().inst_ok);paint()});

if(sw){
 navigator.serviceWorker.addEventListener('message',e=>{const d=e.data||{};if(d.type!=='progress')return;
  const was=st.run;st.done=d.done;st.total=d.total;st.ready=!!d.ready;st.run=!d.final&&!d.ready;st.err=was&&!!d.final&&!d.ready;
  if(d.ready){try{localStorage.setItem('evershade.offline','1')}catch(_){}}
  paint()});
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('sw.js').then(reg=>{
   reg0=reg;setTimeout(()=>check(false),1500);
   return navigator.serviceWorker.ready}).then(reg=>{
   /* nič sa nesťahuje samo; len zistíme, či už je stiahnuté (a požiadame o trvalé úložisko) */
   try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(_){}
   if(reg.active)reg.active.postMessage({type:'status'})}).catch(()=>{paint()})})}
/* ===== Verzia a aktualizácie =====
   Apka porovná svoju verziu (APP_VERSION v js/version.js) s tou, čo je práve na webe.
   Kontrola beží po spustení, pri návrate do apky (najviac raz za 30 min) a na tlačidlo v Nastaveniach. */
const CUR=typeof APP_VERSION==='string'?APP_VERSION:'0.0.0';
let reg0=null,latest=null,vbusy=false,verr=false,vdone=false,vlast=0,dismissed=null;
const vnum=v=>String(v).split('.').map(n=>parseInt(n,10)||0);
const vnewer=(a,b)=>{const x=vnum(a),y=vnum(b);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return(x[i]||0)>(y[i]||0)}return false};
const hasNew=()=>!!latest&&vnewer(latest,CUR);
function paintV(){const t=T(),m=$i('verm');if(!m)return;const n=hasNew();
 m.classList.toggle('ok',vdone&&!n&&!verr);m.classList.toggle('new',n);
 document.querySelectorAll('[data-st]').forEach(o=>o.classList.toggle('upd',n));
 $i('vert').textContent=t.vt+' '+CUR;
 $i('vers').textContent=vbusy?t.vbusy:n?t.vnew(latest):verr?t.verr:vdone?t.vok:'';
 $i('vers').hidden=!$i('vers').textContent;
 const b=$i('verb');b.textContent=n?t.vgo(latest):t.vchk;b.hidden=!sw;b.disabled=vbusy;b.style.opacity=vbusy?.5:1;
 const u=$i('upd');if(u){$i('updt').textContent=n?t.ut(latest):'';$i('updb').textContent=t.ub;u.hidden=!(n&&dismissed!==latest)}}
async function check(manual){
 if(!sw||vbusy)return;vbusy=true;verr=false;paintV();
 try{
  if(reg0)reg0.update().catch(()=>{});
  const r=await fetch('js/version.js',{cache:'no-store'});if(!r.ok)throw 0;
  const m=/APP_VERSION\s*=\s*['"]([^'"]+)['"]/.exec(await r.text());if(!m)throw 0;
  latest=m[1];vdone=true;
 }catch(_){verr=!!manual}
 vbusy=false;vlast=Date.now();paintV()}
function applyUpdate(){const go=()=>location.reload();
 /* postup (história, tracker, záložky) je v localStorage, takže po obnovení zostane */
 if(reg0)reg0.update().then(()=>setTimeout(go,300),go);else go()}
$i('verb').onclick=()=>{if(hasNew())applyUpdate();else check(true)};
$i('updb').onclick=applyUpdate;
$i('updx').onclick=()=>{dismissed=latest;paintV()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-vlast>30*60*1000)check(false)});
window.addEventListener('online',()=>check(false));

const l0=applyLang;applyLang=function(){const x=l0.apply(this,arguments);try{paint();paintV()}catch(e){}return x};
paint();paintV();
})();
