/* Jadro aplikácie: stav, knižnica, čítanie odstavcov, jazyk, téma */
const K='evershade.v2';  // kľúč v localStorage
let S={fs:19,th:'',b:{},lang:'sk'},B=BOOKS[0],D=B.data;
try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'));if(!S.b)S.b={};const o=JSON.parse(localStorage.getItem('evershade.itw.v1')||'null');if(o&&!S.b.itw)S.b.itw={cur:o.cur,hist:o.hist||[]}}catch(e){}
const $=i=>document.getElementById(i);
const ICO={
char:'<svg viewBox="0 0 24 24"><path d="M12 3.2c-2.8 0-4.6 2.2-4.6 4.9 0 1.5.5 2.6 1.3 3.5C6.9 12.5 5 15.8 4.5 20.5h15c-.5-4.7-2.4-8-4.2-8.9.8-.9 1.3-2 1.3-3.5 0-2.7-1.8-4.9-4.6-4.9z"/><path d="M9.6 9.3c.6-1 1.5-1.5 2.4-1.5s1.8.5 2.4 1.5"/></svg>',
book:'<svg viewBox="0 0 24 24"><path d="M12 6.5C10.2 5.2 7.6 4.7 4 4.9v12.6c3.6-.2 6.2.3 8 1.6 1.8-1.3 4.4-1.8 8-1.6V4.9c-3.6-.2-6.2.3-8 1.6zM12 6.5v12.6"/></svg>',
d12:'<svg viewBox="0 0 24 24"><path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4z"/><path d="M12 7.3l4.2 3.1-1.6 4.9H9.4l-1.6-4.9zM12 2.8v4.5M20 7.4l-3.8 3M20 16.6l-5.4-1.3M4 16.6l5.4-1.3M4 7.4l3.8 3M9.4 15.3L12 21.2l2.6-5.9"/></svg>',
star:'<svg viewBox="0 0 24 24"><path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z"/></svg>',
mark:'<svg viewBox="0 0 24 24"><path d="M7 3.5h10v17l-5-3.8-5 3.8z"/></svg>',
hash:'<svg viewBox="0 0 24 24"><path d="M9.5 4L7.5 20M16.5 4l-2 16M4.5 9h15M4 15h15"/></svg>',
search:'<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="5.8"/><path d="M15 15l5 5"/></svg>',
chev:'<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
dir:'<svg viewBox="0 0 24 24"><path d="M3.5 7v10.2c0 .8.7 1.5 1.5 1.5h14c.8 0 1.5-.7 1.5-1.5V9.5c0-.8-.7-1.5-1.5-1.5h-7L10.2 5.5H5c-.8 0-1.5.7-1.5 1.5z"/><path d="M3.8 10.5h16.4"/></svg>'};
const mi=n=>`<span class="mi">${ICO[n]}</span>`;const GI={l:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>',r:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg>',b:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',x:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',m:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>',t:'<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/></svg>'};const gi=n=>GI[n];
function fillIco(){document.querySelectorAll('[data-i]').forEach(x=>{if(!x.firstChild)x.innerHTML=ICO[x.dataset.i]})}
const ARTPOS={sol:'center 18%',aoh:'center 40%'};
const L={sk:{hs:'KNIŽNICA PRÍBEHOV',cc:'TVORBA POSTAVY',ccs:"Rasa, pôvod, profesia, cesta, spoločníci a osobné tajomstvo podľa Player's Handbooku",cm:'KOMIKS · INITIATION',cms:'Úvodný komiks k Lands of Evershade, 27 strán',rl:'PRAVIDLÁ',rls:'Vyhľadávač pojmov a celý rulebook na čítanie',pick:'Vyber príbeh',ng:'NOVÁ HRA',ngs:'Začni od odstavca 1',ct:'POKRAČOVAŤ',rd:'ČÍTAŤ ODSTAVEC',rds:'Zadaj ľubovoľné číslo',ld:'Načítať uložený akt',ph:'Číslo odstavca',go:'ČÍTAJ',en:'Odstavec ',none:'Zatiaľ žiadna rozohraná hra',noent:' v tejto knihe nie je',noprev:'Žiadny predchádzajúci odstavec',ow:'Máš rozohranú hru (odstavec '+'%%'+'). Naozaj chceš začať novú hru? Súčasný postup sa prepíše.',yes:'ZAČAŤ NOVÚ HRU',no:'ZRUŠIŤ',ntr:'Tento odstavec zatiaľ nie je preložený – zobrazený je anglický originál.',th:['Automatická téma','Tmavá téma','Sépia','Svetlá téma'],ch:'Kapitola',ac:'Akt'},
en:{hs:'STORY LIBRARY',cc:'CHARACTER CREATION',ccs:"Race, origin, profession, path, companions and personal secret per the Player's Handbook",cm:'COMIC · INITIATION',cms:'Intro comic to Lands of Evershade, 27 pages',rl:'RULES',rls:'Term search and the whole rulebook to read',pick:'Choose a story',ng:'NEW GAME',ngs:'Start at entry 1',ct:'CONTINUE',rd:'READ AN ENTRY',rds:'Enter any number',ld:'Load a saved act',ph:'Entry number',go:'READ',en:'Entry ',none:'No game in progress yet',noent:' is not in this book',noprev:'No previous entry',ow:'You have a game in progress (entry %%). Do you really want to start a new game? Your current progress will be overwritten.',yes:'START NEW GAME',no:'CANCEL',ntr:'',th:['Automatic theme','Dark theme','Sepia','Light theme'],ch:'Chapter',ac:'Act'}};
const t=k=>L[S.lang==='en'?'en':'sk'][k];
const subT=s=>S.lang==='en'?s.replace('Úvodné dobrodružstvo','Introductory adventure').replace('Pokročilé dobrodružstvo','Advanced adventure').replace('Expertné dobrodružstvo','Expert adventure').replace('kniha','book'):s;
const actT=s=>S.lang==='en'?s:s.replace('Chapter','Kapitola').replace('Act','Akt');
const LVL=[['s','STARTER'],['a','ADVANCED'],['e','EXPERT']];
const lvOf=b=>b.lvl||(/Pokročil|Advanced/.test(b.sub)?'a':/Expert/.test(b.sub)?'e':'s');
const cnt=n=>S.lang==='en'?n+(n===1?' story':' stories'):n+(n===1?' príbeh':n<5?' príbehy':' príbehov');
function foT(l){S.fo=S.fo||{};const o=S.fo[l]!==undefined?S.fo[l]:BOOKS.some(b=>lvOf(b)===l);S.fo[l]=!o;save();lib()}
function lib(){const fo=S.fo||{},en=S.lang==='en';$('lib').innerHTML=LVL.map(([l,n])=>{const bs=BOOKS.map((b,i)=>[b,i]).filter(([b])=>lvOf(b)===l),open=fo[l]!==undefined?fo[l]:bs.length>0;
 const items=bs.length?bs.map(([b,i])=>`<button class="sc" style="--art:var(--a-${b.id})" onclick="openBook(${i})"><span class="th"></span><span class="st"><b>${b.title.toUpperCase()}</b><small>${subT(b.sub)}</small></span><span class="chev">${ICO.chev}</span></button>`).join(''):`<p class="g fe">${en?'More stories are on the way.':'Ďalšie príbehy pribudnú neskôr.'}</p>`;
 return `<div class="fol${open?' o':''}"><button type="button" class="fo" onclick="foT('${l}')" aria-expanded="${open}"><span class="mi">${ICO.dir}</span><span class="st"><b>${n}</b><small>${bs.length?cnt(bs.length):(en?'Coming soon':'Čoskoro')}</small></span><span class="chev">${ICO.chev}</span></button>${open?`<div class="fob">${items}</div>`:''}</div>`}).join('')}
function applyLang(){const e=S.lang==='en';document.documentElement.lang=e?'en':'sk';document.querySelectorAll('[data-t]').forEach(x=>x.textContent=t(x.dataset.t));document.querySelectorAll('[data-ph]').forEach(x=>x.placeholder=t(x.dataset.ph));document.querySelectorAll('.lang').forEach(x=>{x.dataset.on=e?'en':'sk';{const lt=x.querySelector('.lg-t');if(lt)lt.textContent=e?'EN':'SK'}x.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(e===(i===1))))});fillIco();lib()}
function setLang(l){S.lang=l;save();toast(l==='en'?'English':'Slovenčina');applyLang();if($('book').classList.contains('on'))refresh();else if($('read').classList.contains('on'))go(P().cur,false)}

function P(){return S.b[B.id]||(S.b[B.id]={cur:0,hist:[]})}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function apply(){document.documentElement.style.setProperty('--fs',S.fs+'px');if(S.th)document.documentElement.dataset.theme=S.th;else delete document.documentElement.dataset.theme}
function fs(d){S.fs=Math.min(30,Math.max(14,S.fs+d*1.5));apply();save()}
function theme(){const o=['','dark','sepia','light'];S.th=o[(o.indexOf(S.th)+1)%4];apply();save();toast(t('th')[o.indexOf(S.th)])}

/* tlačidlá voľby: "Choď na N." -> pekné tlačidlo */
function gobtns(r){if(window.NOGB)return;r=r||$('r');
 const ARW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg>';
 const re=/^(.*?)\s*(Choď na odstavec|Choď na|Go to entry|Go to|Odstavec|Entry)\s*<a[^>]*?data-g="(\d+)"[^>]*>\d+<\/a>\s*\.?\s*$/is;
 const mk=h=>{const t=document.createElement('template');t.innerHTML=h;return t.content.firstElementChild};
 [...r.children].forEach(el=>{const li=el.classList.contains('li');if(!(el.tagName==='P'&&!el.classList.contains('n'))&&!li)return;
  const c=el.cloneNode(true);let mt='';if(li){const s=c.querySelector(':scope>span.m');if(s){mt=s.textContent.trim();s.remove()}}
  const h=c.innerHTML.trim();const lk=c.querySelectorAll('a[data-g]');
  if(!lk.length||c.textContent.trim().length>260)return;
  if(!/<\/a>(?:[\s.,;:)”’"]|<\/(?:span|i|b|em)>)*$/.test(h))return;
  const mh=mt&&!/^[•–-]$/.test(mt)?`<span class="gm">${mt}</span>`:'';
  const m=lk.length===1?h.match(re):null;let node;
  if(m&&!m[1].trim()){node=mk(`<button type="button" class="gb" data-g="${m[3]}">${mh}<span class="gt">${m[2]}</span><span class="gn">${m[3]}${ARW}</span></button>`)}
  else if(m&&!/<span|<a/.test(m[1])&&/^[^.!?,;]{1,60}:$/.test(m[1].replace(/<[^>]+>/g,'').trim())){node=mk(`<button type="button" class="gb${m[1].replace(/<[^>]+>/g,'').trim().length>20?' stk':''}" data-g="${m[3]}">${mh}<small>${m[1].trim().replace(/:(\s*(?:<\/\w+>\s*)*)$/,'$1')}</small><span class="gt">${m[2]}</span><span class="gn">${m[3]}${ARW}</span></button>`)}
  else if(lk.length===1){const g=lk[0].dataset.g;node=mk(`<button type="button" class="gb cond" data-g="${g}">${mh}<span class="gtx">${h.replace(/<a[^>]*data-g="\d+"[^>]*>(\d+)<\/a>/g,'<b class="gi">$1</b>')}</span><span class="gn">${ARW}</span></button>`)}
  else{node=mk(`<div class="gc" role="group">${mh}<span class="gtx">${h}</span></div>`)}
  el.replaceWith(node)});
 let run=[];const fl=()=>{if(run.length){const d=document.createElement('div');d.className='opts';run[0].before(d);run.forEach(x=>d.append(x));run=[]}};
 [...r.children].forEach(x=>{if(x.classList.contains('gb')||x.classList.contains('gc'))run.push(x);else fl()});fl()}
document.addEventListener('click',e=>{if(e.target.closest('.gb,.ch[data-g]')&&navigator.vibrate)try{navigator.vibrate(14)}catch(_){}},true);
/* ambient: pozadie podľa obrazovky */
function ambient(){const a=$('amb');if(!a)return;const sc=document.querySelector('.scr.on');const id=sc?sc.id:'home';
 const m={home:'hero',cc:'cc',cm:'cm',rl:'rl',ph:'aoh'};let art=m[id]||(B&&B.id)||'hero';
 a.dataset.s=id;a.style.setProperty('--amb','var(--a-'+art+')');a.style.setProperty('--ambp',id==='read'?'center 0':(ARTPOS[art]||'center 20%'))}
function show(s){['home','book','read','cc','rl','cm','ph'].forEach(i=>$(i).classList.toggle('on',i===s));$('bar').classList.toggle('on',s==='read');if(s==='book')refresh();scrollTo(0,0);ambient()}
function refresh(){const p=P();$('cont').disabled=!p.cur;$('contS').textContent=p.cur?t('en')+p.cur:t('none');$('acts').innerHTML=B.acts.map(a=>`<button class="btn" onclick="P().hist=[];go(${a[2]},false)">${actT(a[0]).toUpperCase()}<small>${a[1]} → ${a[2]}</small></button>`).join('')}
function openBook(i){if(i!==undefined){B=BOOKS[i];D=B.data}document.querySelectorAll('.bt').forEach(e=>e.textContent=B.title.toUpperCase());{const bb=$('bkban');bb.style.setProperty('--art','var(--a-'+B.id+')');bb.style.setProperty('--pos',ARTPOS[B.id]||'center')}{const i=$('in');if(i)i.value=''}show('book')}
function ask(m,y,n,cb){$('dlgm').textContent=m;$('dlgy').textContent=y;$('dlgn').textContent=n;$('dlg').classList.add('on');$('dlgy').onclick=()=>{$('dlg').classList.remove('on');cb()};$('dlgn').onclick=()=>$('dlg').classList.remove('on')}
function startNew(){const p=P();p.hist=[];p.trail=[];p.cur=0;go(1,false)}
function newGame(){const p=P();if(p.cur)ask(t('ow').replace('%%',p.cur),t('yes'),t('no'),startNew);else startNew()}
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
function openRead(){const i=$('in');i.value='';show('read');i.focus()}
function jump(){const n=parseInt($('in').value,10);if(!n)return;if(go(n))$('in').value='';$('in').blur()}
function back(){const p=P();if(!p.hist.length){toast(t('noprev'));return}go(p.hist.pop(),false,true)}
function linkify(h){return h.split(/(<[^>]+>)/).map(p=>p[0]==='<'?p:p.replace(/\b([Gg]o to|[Ee]ntry|[Ee]ntries|[Cc]hoď na|[Oo]dstavec|[Oo]dstavce)\s+(\d{1,3})\b/g,'$1 <a data-g="$2">$2</a>')).join('')}
function entryInto(el,n){
 const tr=S.lang!=='en'&&TR[B.id]&&TR[B.id][n];
 el.innerHTML=(S.lang!=='en'&&!tr&&t('ntr')?`<p class="g" style="font-size:.8em">${t('ntr')}</p>`:'')+D[n].map((b,j)=>{
  const [k,h0,m,l]=b;const im=h0.match(/<img[^>]*>/g)||[];const h=((tr&&tr[j])||h0).replace(/⟦#(\d+)⟧/g,(_,i)=>im[+i]||'');let x=linkify(h.replace(/⟦(\w+)⟧/g,'<img class="ic" src="icons/$1.png" alt="" style="height:1.14em;vertical-align:-0.09em">').replace(/icons\/(\w+)\.png/g,(_,i)=>IC[i]).replace(/<b>P(\d{1,3})<\/b>/g,'<b><a data-p="$1">P$1</a></b>'));
  if(k==='li')return `<div class="li${l===2?' l2':''}"><span class="m">${m}</span>${x}</div>`;
  if(k==='ch'){const g=[...new Set([...x.matchAll(/data-g="(\d+)"/g)].map(a=>a[1]))];return `<div class="ch"${g.length===1?` data-g="${g[0]}"`:''}>${x}</div>`}
  if(k==='ex')return `<div class="ex">${x}</div>`;
  return `<p class="${k==='n'?'n':''}">${x}</p>`}).join('');
 {const f=[...el.children].find(x=>x.tagName==='P'&&!x.classList.contains('g')&&x.textContent.length>80);if(f)f.classList.add('dc')}gobtns(el)}
function go(n,push=true,isBack=false){
 if(!D[n]){toast(t('en')+n+t('noent'));return false}
 const p=P();
 if(push&&p.cur&&p.cur!==n&&!isBack){p.hist.push(p.cur);if(p.hist.length>200)p.hist.shift()}
 p.cur=n;
 /* trvalá história prečítaných odstavcov (nemaže sa pri „späť“) */
 if(!Array.isArray(p.trail))p.trail=[];
 if(p.trail[p.trail.length-1]!==n){p.trail.push(n);if(p.trail.length>500)p.trail.shift()}
 save();
 $('num').textContent=n;
 entryInto($('r'),n);
 {const r=$('r');r.classList.remove('turn');void r.offsetWidth;r.classList.add('turn')}show('read');ambient();return true}
document.addEventListener('click',e=>{const a=e.target.closest('[data-g]');if(a&&$('r').contains(a)){e.preventDefault();go(+a.dataset.g)}});
applyLang();ambient();
