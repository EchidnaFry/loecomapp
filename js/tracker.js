/* ===== Story Tracker (per kniha) ===== */
(function(){
const LET='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),TG='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l9.2 9.2-9.2 9.2L2.8 12z"/><circle cx="12" cy="8.7" r="1.6" fill="currentColor" stroke="none"/></svg>';
const TT={sk:{c:n=>'Zaznačené: '+n+' / 26',r:'VYNULOVAŤ',rq:'Zmazať všetky značky v trackeri tejto knihy?',y:'Áno',n:'Nie',m:'Zaznačiť',u:'Odznačiť',mo:'zaznačené',cl:'Vynulovať tracker',rg:'Odstrániť',s:n=>n?'Zaznačené: '+n:'Nič nezaznačené'},
 en:{c:n=>'Marked: '+n+' / 26',r:'RESET ALL',rq:'Clear every mark in this book’s tracker?',y:'Yes',n:'No',m:'Mark',u:'Unmark',mo:'marked',cl:'Clear tracker',rg:'Remove',s:n=>n?'Marked: '+n:'Nothing marked'}};
const DT='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l9.2 9.2-9.2 9.2L2.8 12z"/><circle cx="12" cy="8.7" r="1.6" fill="currentColor" stroke="none"/></svg>';
const mk=(l,on)=>{
 const x0=24,x1=116,y0=7,y1=41,ax=53,tx=73,cy=24,at=3,ab=45;
 /* roh s „schodíkom“ (strmo – plocho – strmo) ako v origináli */
 const K=(x,y,ix,iy,rev)=>{const a=[[10.4,0],[7.1,4.8],[3.3,6.2],[0,10]].map(p=>[x+ix*p[0],y+iy*p[1]]);return rev?a.reverse():a};
 const pts=[[46,y0],[ax,at],[57,y0],...K(x1,y0,-1,1,false),...K(x1,y1,-1,-1,true),[57,y1],[ax,ab],[46,y1],...K(x0,y1,1,-1,false),...K(x0,y0,1,1,true)];
 const f=n=>Math.round(n*100)/100,d='M'+pts.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';
 const bg='<rect x=".5" y=".5" width="139" height="47" rx="14" fill="#15120d" stroke="#3a3326"/>';
 if(!on)return '<svg viewBox="0 0 140 48" aria-hidden="true">'+bg+
  '<path d="'+d+'" fill="none" stroke="#f3dba1" stroke-width="1.6" stroke-linejoin="round"/>'+
  '<path d="M'+ax+' '+at+'L'+tx+' '+cy+'L'+ax+' '+ab+'" fill="none" stroke="#f3dba1" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>'+
  '<path d="M37.5 '+cy+'H55" stroke="#f3dba1" stroke-width="2.8" stroke-linecap="round"/>'+
  '<text x="94" y="32" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="22" fill="#f3dba1">'+l+'</text></svg>';
 const m0=20,m1=120,dx=55,mp=[...K(m1,y0,-1,1,false),...K(m1,y1,-1,-1,true),...K(m0,y1,1,-1,false),...K(m0,y0,1,1,true)],
  md='M'+mp.map(p=>f(p[0])+' '+f(p[1])).join('L')+'Z';
 return '<svg viewBox="0 0 140 48" aria-hidden="true">'+bg+
  '<path d="'+md+'" fill="#f1e2b2" stroke="#fbf0cd" stroke-width="1.6" stroke-linejoin="round"/>'+
  '<path d="M'+dx+' 3L'+(dx+19)+' 24L'+dx+' 45L'+(dx-19)+' 24Z" fill="#f1e2b2" stroke="#241a0a" stroke-width="1.5" stroke-linejoin="round"/>'+
  '<path d="M'+dx+' 10L'+(dx+13)+' 24L'+dx+' 38L'+(dx-13)+' 24Z" fill="#241a0a" stroke="#241a0a" stroke-width="1" stroke-linejoin="round"/>'+
  '<path d="M'+(dx+2)+' 15.5L'+(dx+5.5)+' 21" stroke="#f1e2b2" stroke-width="2.2" stroke-linecap="round"/>'+
  '<text x="96" y="32" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="22" fill="#241a0a">'+l+'</text></svg>';
};
const IC=on=>{const x0=24,y0=7,y1=41,ax=53,tx=73,cy=24,at=3,ab=45;
 const K=(x,y,ix,iy,rev)=>{const a=[[10.4,0],[7.1,4.8],[3.3,6.2],[0,10]].map(p=>[x+ix*p[0],y+iy*p[1]]);return rev?a.reverse():a};
 const pts=[...K(x0,y0,1,1,true),[46,y0],[ax,at],[tx,cy],[ax,ab],[46,y1],...K(x0,y1,1,-1,false)];
 const d='M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
 return on
  ?'<svg class="tki" viewBox="20 0 58 48" aria-hidden="true"><path d="'+d+'" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M'+ax+' 11.5L66 '+cy+'L'+ax+' 36.5L42.5 '+cy+'Z" fill="var(--tkbg,#15120d)"/><path d="M55.5 17L60 23" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
  :'<svg class="tki" viewBox="20 0 58 48" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M37.5 '+cy+'H55" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>'};
const T=()=>TT[S.lang==='en'?'en':'sk'];
const set=()=>{const p=P();if(!Array.isArray(p.tk))p.tk=[];return p.tk};
const has=l=>set().includes(l);
function put(l,on){const a=set(),i=a.indexOf(l);if(on&&i<0)a.push(l);if(!on&&i>=0)a.splice(i,1);}
function draw(){const a=set(),t=T();
 const g=document.getElementById('tkg');if(g)g.innerHTML=LET.map(l=>'<button type="button" class="tkl'+(a.includes(l)?' on':'')+'" data-l="'+l+'" aria-label="'+l+'" aria-pressed="'+a.includes(l)+'">'+mk(l,a.includes(l))+'</button>').join('');
 const c=document.getElementById('tkc');if(c)c.textContent=t.c(a.length);document.getElementById('tkr').textContent=t.r;
 document.querySelectorAll('.tkn').forEach(x=>x.textContent=a.length||'');
 const s=document.getElementById('tkS');if(s)s.textContent=t.s(a.length);
 document.querySelectorAll('.tkc').forEach(b=>{const k=b.dataset.k,L=b.dataset.l.split(''),t=T();
  if(k==='r'){b.classList.remove('on');b.innerHTML=IC(0)+' '+t.rg+' '+L[0]+'–'+L[1];return}
  if(k==='z'){b.innerHTML=IC(0)+' '+t.cl;return}
  const all=L.every(has),none=L.every(l=>!has(l));
  const done=k==='m'?all:none;b.classList.toggle('on',done);
  b.innerHTML=(k==='m'?IC(1):IC(0))+' '+(k==='m'?t.m:t.u)+' '+L.join(', ')+(done?' ✓':'')})}
window.tkOpen=()=>{draw();document.getElementById('tk').classList.add('on')};
window.tkClose=()=>document.getElementById('tk').classList.remove('on');
window.tkReset=()=>{const t=T();ask(t.rq,t.y,t.n,()=>{set().length=0;save();draw()})};
document.getElementById('tkg').addEventListener('click',e=>{const b=e.target.closest('.tkl');if(!b)return;put(b.dataset.l,!has(b.dataset.l));save();draw();if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')tkClose()});
/* tlačidlá priamo pod textom: Mark / Unmark / Remove marks */
function chips(){const r=document.getElementById('r');if(!r)return;r.querySelectorAll('.tkc').forEach(x=>x.remove());
 [...r.querySelectorAll(':scope>p,:scope>.li,:scope>.ch,:scope .opts>.gc')].forEach(el=>{
  const tx=el.textContent;if(!/Story Tracker/i.test(tx))return;
  const L=[...el.querySelectorAll('b')].map(b=>b.textContent.trim()).filter(x=>/^[A-Z]$/.test(x));
  let k=null,ls=null;
  if(/Remove all marks|Remove all markers from the Story|Odstráň všetky značky/i.test(tx)&&!L.length){k='z';ls=['A','Z']}
  else if(/(Remove|Odstráň)[^.]*(from slot|following marks|zo slotu|tieto značky)/i.test(tx)&&L.length>=2){k='r';ls=[L[0],L[1]]}
  else if(/(^|[\s:])(Unmark|Odznač|Zruš označenie)\b/i.test(tx)&&L.length){k='u';ls=L}
  else if(/(^|[\s:])(Mark|Označ)\b/.test(tx)&&L.length&&!/Discovery|slot on Sheet/.test(tx)){k='m';ls=L}
  if(!k)return;
  const b=document.createElement('button');b.type='button';b.className='tkc';b.dataset.k=k;b.dataset.l=ls.join('');
  b.onclick=()=>{const l=b.dataset.l.split('');
   if(k==='m')l.forEach(x=>put(x,!l.every(has)));
   else if(k==='u')l.forEach(x=>put(x,l.some(has)?false:true));
   else if(k==='z')set().length=0;
   else{const a=LET.indexOf(l[0]),z=LET.indexOf(l[1]);LET.slice(Math.min(a,z),Math.max(a,z)+1).forEach(x=>put(x,false))}
   save();draw();toast('Story Tracker: '+T().c(set().length))};
  el.after(b)});draw()}
const g0=go;go=function(){const x=g0.apply(this,arguments);try{chips()}catch(e){}return x};
const s0=startNew;startNew=function(){P().tk=[];return s0.apply(this,arguments)};
const f0=refresh;refresh=function(){const x=f0.apply(this,arguments);draw();return x};
const l0=applyLang;applyLang=function(){const x=l0.apply(this,arguments);try{draw()}catch(e){}return x};
draw();
})();
