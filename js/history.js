/* ===== História odstavcov + záložky (per kniha) =====
   História je len na čítanie: otvorený odstavec z histórie sa zobrazí v náhľade
   a aktuálna pozícia v príbehu sa nezmení, kým sám nepovieš „Prejsť na tento odstavec“. */
(function(){
const TT={
 sk:{h:'HISTÓRIA',b:'ZÁLOŽKY',hn:n=>n?'Prečítané odstavce: '+n+' · najnovšie hore':'Zatiaľ si neprečítal žiadny odstavec',
  bn:n=>n?'Záložky: '+n:'Zatiaľ žiadne záložky. Pridáš ich hviezdičkou pri čísle odstavca.',
  cur:'AKTUÁLNY',back:n=>'SPÄŤ NA ODSTAVEC '+n,goto:'PREJSŤ NA TENTO ODSTAVEC',clr:'VYMAZAŤ HISTÓRIU',
  clq:'Vymazať históriu odstavcov tejto knihy? Aktuálna pozícia ostane zachovaná.',y:'Áno',no:'Nie',
  ent:'Odstavec ',old:'Staršie',new:'Novšie',close:'Zavrieť',lst:'Späť na zoznam',
  add:'Záložka pridaná',rem:'Záložka odstránená',bm:'Záložka',hist:'História'},
 en:{h:'HISTORY',b:'BOOKMARKS',hn:n=>n?'Entries read: '+n+' · newest first':'No entries read yet',
  bn:n=>n?'Bookmarks: '+n:'No bookmarks yet. Add one with the star next to the entry number.',
  cur:'CURRENT',back:n=>'BACK TO ENTRY '+n,goto:'GO TO THIS ENTRY',clr:'CLEAR HISTORY',
  clq:'Clear the entry history of this book? Your current position is kept.',y:'Yes',no:'No',
  ent:'Entry ',old:'Older',new:'Newer',close:'Close',lst:'Back to list',
  add:'Bookmark added',rem:'Bookmark removed',bm:'Bookmark',hist:'History'}};
const T=()=>TT[S.lang==='en'?'en':'sk'];
const $s=id=>document.getElementById(id);
const trail=()=>{const p=P();if(!Array.isArray(p.trail)){p.trail=[];if(p.cur)p.trail.push(p.cur)}return p.trail};
const marks=()=>{const p=P();if(!Array.isArray(p.bm))p.bm=[];return p.bm};
let tab='h',seq=[],pi=-1;

/* krátky úryvok odstavca do zoznamu (bez volania plného renderu) */
function snip(n){const tr=S.lang!=='en'&&TR[B.id]&&TR[B.id][n],bl=D[n]||[];
 for(let j=0;j<bl.length;j++){const raw=(tr&&tr[j])||bl[j][1]||'';
  const tx=raw.replace(/<[^>]*>/g,' ').replace(/⟦[^⟧]*⟧/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim();
  if(tx.length>3)return tx.length>84?tx.slice(0,84).trimEnd()+'…':tx}
 return ''}
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const STAR='<svg class="gi" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3.5h10v17l-5-3.8-5 3.8z"/></svg>';

function row(n,i,isCur){const bm=marks().includes(n);
 return `<button type="button" class="hsr${isCur?' cur':''}" data-i="${i}"><span class="hsnum">${n}</span><span class="hstx">${esc(snip(n))}</span>${bm?`<span class="hsbm">${STAR}</span>`:''}${isCur?`<em>${T().cur}</em>`:''}</button>`}

function drawList(){const t=T(),el=$s('hsl');let h='';
 $s('hstabs').querySelectorAll('button').forEach(b=>{b.textContent=t[b.dataset.tab];b.classList.toggle('on',b.dataset.tab===tab)});
 if(tab==='h'){const a=trail();seq=a.slice();
  $s('hsc').textContent=t.hn(a.length);
  const cur=P().cur;
  for(let i=a.length-1;i>=0;i--)h+=row(a[i],i,i===a.length-1&&a[i]===cur);
  $s('hsf').innerHTML=a.length?`<button class="btn" onclick="hsClear()">${t.clr}</button>`:'';}
 else{const a=marks();seq=a.slice();
  $s('hsc').textContent=t.bn(a.length);
  for(let i=a.length-1;i>=0;i--)h+=row(a[i],i,a[i]===P().cur);
  $s('hsf').innerHTML=''}
 el.innerHTML=h}

function show(mode){ /* 'list' | 'view' */
 const v=mode==='view';
 $s('hsl').style.display=v?'none':'';$s('hsv').style.display=v?'flex':'none';
 $s('hstabs').style.display=v?'none':'';$s('hsc').style.display=v?'none':'';
 $s('hsback').hidden=!v;$s('hs').classList.toggle('view',v);
 const t=T();$s('hst').textContent=v?t.ent+seq[pi]:t[tab];
 if(!v)$s('hsf').style.display='';}

function drawView(){const t=T(),n=seq[pi],cur=P().cur,bm=marks().includes(n);
 entryInto($s('hvr'),n);$s('hvr').scrollTop=0;
 $s('hsi').textContent=(pi+1)+' / '+seq.length;
 $s('hsp').disabled=pi<=0;$s('hsx').disabled=pi>=seq.length-1;
 $s('hsp').setAttribute('aria-label',t.old);$s('hsx').setAttribute('aria-label',t.new);
 $s('hst').textContent=t.ent+n;
 $s('hsf').style.display='';
 $s('hsf').innerHTML=`<button class="btn" id="hsbk">${t.back(cur)}</button><button class="btn hsbmb${bm?' on':''}" id="hsst" aria-pressed="${bm}" aria-label="${t.bm}">${STAR}</button>`;
 $s('hsbk').onclick=hsClose;
 $s('hsst').onclick=()=>{toggle(n);drawView()};
 /* sekundárna akcia: skutočný presun na tento odstavec */
 const g=document.createElement('button');g.className='btn hsgo';g.textContent=t.goto;
 g.onclick=()=>{hsClose();go(n)};if(n!==cur)$s('hsf').insertBefore(g,$s('hsst'));}

function toggle(n){const a=marks(),i=a.indexOf(n);
 if(i>=0)a.splice(i,1);else a.push(n);
 save();paintStar();toast(i>=0?T().rem:T().add)}
function paintStar(){const b=$s('bmb');if(!b)return;const on=marks().includes(P().cur);
 b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',T().bm);b.title=T().bm}

window.hsBm=()=>{if(!P().cur)return;toggle(P().cur);if(navigator.vibrate)try{navigator.vibrate(12)}catch(_){}};
window.hsOpen=()=>{tab='h';drawList();show('list');$s('hs').classList.add('on');
 const c=$s('hsl').querySelector('.hsr.cur');if(c)c.scrollIntoView({block:'nearest'})};
window.hsClose=()=>$s('hs').classList.remove('on');
window.hsList=()=>{drawList();show('list')};
window.hsClear=()=>{const t=T();ask(t.clq,t.y,t.no,()=>{const p=P();p.trail=p.cur?[p.cur]:[];save();drawList()})};

$s('hstabs').addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(!b)return;tab=b.dataset.tab;drawList();show('list')});
$s('hsl').addEventListener('click',e=>{const r=e.target.closest('.hsr');if(!r)return;pi=+r.dataset.i;show('view');drawView()});
$s('hsp').onclick=()=>{if(pi>0){pi--;drawView()}};
$s('hsx').onclick=()=>{if(pi<seq.length-1){pi++;drawView()}};
document.addEventListener('keydown',e=>{if(!$s('hs').classList.contains('on'))return;
 if(e.key==='Escape')hsClose();
 if($s('hs').classList.contains('view')){if(e.key==='ArrowLeft')$s('hsp').click();if(e.key==='ArrowRight')$s('hsx').click()}});

/* po každom prechode/zmene jazyka/obnovení prekresli hviezdičku */
const g0=go;go=function(){const x=g0.apply(this,arguments);try{paintStar()}catch(e){}return x};
const l0=applyLang;applyLang=function(){const x=l0.apply(this,arguments);try{paintStar();const h=$s('hsb');if(h){h.setAttribute('aria-label',T().hist);h.title=T().hist}}catch(e){}return x};
paintStar();
})();
