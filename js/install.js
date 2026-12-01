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
  inst_ok:'Nainštalované na ploche.',upd:'Dostupná je nová verzia, obnov stránku',
  nosw:'Sťahovanie funguje, len keď je apka otvorená cez webovú adresu (nie ako súbor z disku). Súbor z disku offline funguje sám.'},
 en:{ot:'OFFLINE & INSTALL',od:p=>'Downloading… '+p+'%',or:'Done, the app works without internet.',
  oe:'Something did not download. Try again.',os:'Save the app on this device so it works without internet.',
  go:'Download for offline',re:'Try again',inst:'Install to home screen',
  ios:'To home screen: Share → Add to Home Screen.',and:'To home screen: browser menu → Install app.',
  inst_ok:'Installed on your home screen.',upd:'A new version is available, reload the page',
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
   reg.addEventListener('updatefound',()=>{const n=reg.installing;if(n)n.addEventListener('statechange',()=>{if(n.state==='installed'&&navigator.serviceWorker.controller)toast(T().upd)})});
   return navigator.serviceWorker.ready}).then(reg=>{
   /* nič sa nesťahuje samo; len zistíme, či už je stiahnuté (a požiadame o trvalé úložisko) */
   try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(_){}
   if(reg.active)reg.active.postMessage({type:'status'})}).catch(()=>{paint()})})}
const l0=applyLang;applyLang=function(){const x=l0.apply(this,arguments);try{paint()}catch(e){}return x};
paint();
})();
