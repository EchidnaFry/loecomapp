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
  const o=b._o||[],sat=x=>x.v==='r'?false:x.v==='m'?x.ls.every(has):x.ls.every(l=>!has(l)),done=o.length&&o.every(sat);
  b.classList.toggle('on',!!done);
  b.innerHTML=(o[0]&&o[0].v==='m'?IC(1):IC(0))+' '+o.map(x=>x.v==='r'?t.rg+' '+x.ls[0]+'–'+x.ls[1]:(x.v==='m'?t.m:t.u)+' '+x.ls.join(', ')).join(' · ')+(done?' ✓':'')})}
window.tkOpen=()=>{draw();document.getElementById('tk').classList.add('on')};
window.tkClose=()=>document.getElementById('tk').classList.remove('on');
window.tkReset=()=>{const t=T();ask(t.rq,t.y,t.n,()=>{set().length=0;save();draw()})};
document.getElementById('tkg').addEventListener('click',e=>{const b=e.target.closest('.tkl');if(!b)return;put(b.dataset.l,!has(b.dataset.l));save();draw();if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')tkClose()});
/* tlačidlá priamo pod textom: Mark / Unmark / Remove marks.
   Pokyn sa rozdelí na vety; každá veta so „Story Tracker“ dá jednu operáciu (označ / odznač písmená).
   Regexy nepoužívajú \b (v JS nefunguje s „č“, preto sa slovenské „Označ“ predtým nikdy nerozpoznalo). */
const NW='(?![\\p{L}\\p{N}])',RU=new RegExp('(^|[\\s:])(Unmark|Odznač|Zruš označenie)'+NW,'iu'),RM=new RegExp('(^|[\\s:])(Mark|Označ)'+NW,'u'),
 RR=new RegExp('(^|[\\s:])(Remove|Odstráň)'+NW,'u');
function ops(el){const c=el.cloneNode(true);c.querySelectorAll(':scope>span.m').forEach(x=>x.remove());
 c.querySelectorAll('b').forEach(x=>{const t=x.textContent.trim();if(/^[A-Z]$/.test(t))x.replaceWith('\u2987'+t+'\u2988')});
 const out=[];
 c.textContent.split(/(?<=[.!?])\s*(?=[A-ZÀ-Ž\u2987])/u).forEach(sn=>{
  if(!/Story Tracker/i.test(sn)||/Discovery|slot on Sheet/.test(sn))return;
  const ls=[...sn.matchAll(/\u2987([A-Z])\u2988/g)].map(m=>m[1]);if(!ls.length)return;
  if(RR.test(sn)){const m=sn.match(/\u2987([A-Z])\u2988([^\u2987]{0,14}?)\u2987([A-Z])\u2988/);
   if(m&&/(\bto\b|až|\bdo\b|–|—|-)/.test(m[2]))out.push({v:'r',ls:[m[1],m[3]]});else out.push({v:'u',ls:ls});return}
  if(RU.test(sn))out.push({v:'u',ls});
  else if(RM.test(sn))out.push({v:'m',ls})});
 return out}
function chips(){const r=document.getElementById('r');if(!r)return;r.querySelectorAll('.tkc').forEach(x=>x.remove());
 [...r.querySelectorAll(':scope>p,:scope>.li,:scope>.ch,:scope .opts>.gc')].forEach(el=>{
  const tx=el.textContent;if(!/Story Tracker/i.test(tx))return;
  const L=[...el.querySelectorAll('b')].map(b=>b.textContent.trim()).filter(x=>/^[A-Z]$/.test(x));
  let k=null,ls=null,o=null;
  if(/Remove all marks|Remove all markers from the Story|Odstráň všetky značky/i.test(tx)&&!L.length){k='z';ls=['A','Z']}
  else{o=ops(el);if(!o.length)return;k=o.length>1?'x':o[0].v==='r'?'rr':o[0].v;ls=o.map(x=>x.ls.join('')).join('|')}
  const b=document.createElement('button');b.type='button';b.className='tkc';b.dataset.k=k;b.dataset.l=ls;if(o)b._o=o;
  b.onclick=()=>{
   if(o){const sat=x=>x.v==='r'?false:x.v==='m'?x.ls.every(has):x.ls.every(l=>!has(l)),done=o.every(sat);
    o.forEach(x=>{if(x.v==='r'){const a=LET.indexOf(x.ls[0]),z=LET.indexOf(x.ls[1]);LET.slice(Math.min(a,z),Math.max(a,z)+1).forEach(y=>put(y,false))}
     else x.ls.forEach(l=>put(l,done?x.v==='u':x.v==='m'))})}
   else if(k==='z')set().length=0;
   save();draw();toast('Story Tracker: '+T().c(set().length))};
  el.after(b)});draw()}
/* ===== Automatika: pokyny v texte sa uplatnia samy (Nastavenia → Automatický tracker) =====
   1) Samostatný odstavec, ktorý začína slovesom („Označ B v Story Tracker“, „Odstráň…“), sa uplatní pri vstupe do odstavca.
   2) Pokyn vo voľbe s odkazom („Označ I… Choď na 587“) sa uplatní, keď voľbu vyberieš.
   Nikdy sa neuplatňuje: pri „späť“, pri opätovnom vykreslení rovnakého odstavca (zmena jazyka, pokračovanie),
   pri podmienených pokynoch (ikona alebo „:“ na začiatku, „Ak…“, „(Vyžaduje…) Názov – …“). Tie ostanú na tlačidlo.
   Po zmene vyskočí oznam so tlačidlom SPÄŤ. */
const TA={sk:{m:'zaznačené',u:'odznačené',undo:'SPÄŤ'},en:{m:'marked',u:'unmarked',undo:'UNDO'}};
const autoOn=()=>S.tkauto!==false,snap=()=>set().slice();
let pend=null;
function applyOps(o){o.forEach(x=>{if(x.v==='r'){const a=LET.indexOf(x.ls[0]),z=LET.indexOf(x.ls[1]);LET.slice(Math.min(a,z),Math.max(a,z)+1).forEach(y=>put(y,false))}
 else x.ls.forEach(l=>put(l,x.v==='m'))})}
const RS=new RegExp('^(Mark|Označ|Unmark|Odznač|Zruš označenie|Remove|Odstráň)'+NW,'u');
function autoOK(el){if(el.querySelector('[data-g]')||el.classList.contains('n')||el.classList.contains('g'))return false;
 const c=el.cloneNode(true);const m=c.querySelector(':scope>span.m');if(m)m.remove();
 const t=c.textContent.trim();return RS.test(t)&&!/\s[–—]\s/.test(t)}
function flush(){if(!pend)return;const s0=pend.s,c=set(),add=c.filter(l=>!s0.includes(l)).sort(),rem=s0.filter(l=>!c.includes(l)).sort();pend=null;
 if(!add.length&&!rem.length)return;
 const t=TA[S.lang==='en'?'en':'sk'];let el=document.getElementById('tkundo');
 if(!el){el=document.createElement('div');el.id='tkundo';el.setAttribute('role','status');document.body.appendChild(el)}
 el.textContent='';const sp=document.createElement('span');
 sp.textContent='Story Tracker: '+[add.length?t.m+' '+add.join(', '):'',rem.length?t.u+' '+rem.join(', '):''].filter(Boolean).join(' · ');
 const b=document.createElement('button');b.type='button';b.textContent=t.undo;
 b.onclick=()=>{const a=set();a.length=0;a.push(...s0);save();draw();el.classList.remove('on')};
 el.append(sp,b);el.classList.add('on');clearTimeout(flush.t);flush.t=setTimeout(()=>el.classList.remove('on'),6500)}
/* výber voľby: uplatní pokyny z toho istého prvku, keď má presne jeden odkaz */
document.addEventListener('click',e=>{if(!autoOn())return;const a=e.target.closest&&e.target.closest('[data-g]'),r=document.getElementById('r');
 if(!a||!r||!r.contains(a))return;const el=a.closest('.gc,.gb,.ch,.li,p');if(!el||el.classList.contains('gc'))return;
 const g=new Set([...(el.dataset.g?[el.dataset.g]:[]),...[...el.querySelectorAll('[data-g]')].map(x=>x.dataset.g)]);if(g.size!==1)return;
 let o;try{o=ops(el)}catch(_){return}if(!o.length)return;
 if(!pend)pend={s:snap()};applyOps(o);save()},true);
const g0=go;go=function(n){const p=P(),prev=p.cur,bk=arguments[2]===true,x=g0.apply(this,arguments);
 try{if(x===false){if(pend){const a=set();a.length=0;a.push(...pend.s);save();draw()}pend=null;return x}
  if(autoOn()&&!bk&&n!==prev){const r=document.getElementById('r'),o=[];
   [...r.querySelectorAll(':scope>p,:scope>.li')].forEach(el=>{if(autoOK(el))o.push(...ops(el))});
   if(o.length){if(!pend)pend={s:snap()};applyOps(o);save()}}
  else pend=null;
  chips();flush()}catch(e){}return x};
const s0=startNew;startNew=function(){P().tk=[];return s0.apply(this,arguments)};
const f0=refresh;refresh=function(){const x=f0.apply(this,arguments);draw();return x};
const l0=applyLang;applyLang=function(){const x=l0.apply(this,arguments);try{draw()}catch(e){}return x};
draw();
})();
