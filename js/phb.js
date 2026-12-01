/* ===== Player's Handbook · Entries (Chapter 15) =====
   1) samostatná sekcia na hlavnej obrazovke (#ph)
   2) rýchle okno počas hrania (#pq): tlačidlo v spodnej lište -> zadáš číslo ->
      prečítaš -> zavrieš a si späť v hre. Pozícia v príbehu sa nijako nemení.
   Dáta: js/data/phb-data.js (PHB = { "19": [[typ, html, marker, level], ...] }, PHBI = ikony) */
(function(){
const TT={
 sk:{title:'ENTRIES · PLAYER\'S HANDBOOK',card:'ENTRIES · PLAYER\'S HANDBOOK',
  cards:'Entries P1–P503 z Player\'s Handbooku: zadaj číslo a čítaj',
  ph:'Číslo entry',go:'ČÍTAJ',close:'ZAVRIEŤ A VRÁTIŤ SA DO HRY',
  hint:'Zadaj číslo entry a stlač ČÍTAJ. Sem patria entries začínajúce na P (personal secrets, camp, spoločníci a ďalšie) z kapitoly 15 Player\'s Handbooku.',
  nf:n=>'Entry P'+n+' sa v Player\'s Handbooku nenachádza. Skontroluj číslo (niektoré P entries sú v inej knihe).',
  ntr:'Entries zatiaľ nie sú preložené – zobrazený je anglický originál.',
  rec:'Naposledy otvorené',idx:'Všetky entries',cnt:n=>n+' entries',
  back:'Späť na predchádzajúci entry',prev:'Predošlý entry',next:'Ďalší entry',closeX:'Zavrieť',
  empty:'Zatiaľ si neotvoril žiadny entry.'},
 en:{title:'ENTRIES · PLAYER\'S HANDBOOK',card:'ENTRIES · PLAYER\'S HANDBOOK',
  cards:'Player\'s Handbook entries P1–P503: type a number and read',
  ph:'Entry number',go:'READ',close:'CLOSE AND RETURN TO THE GAME',
  hint:'Type an entry number and press READ. These are the P entries (personal secrets, camp, companions and more) from Chapter 15 of the Player\'s Handbook.',
  nf:n=>'Entry P'+n+' is not in the Player\'s Handbook. Check the number (some P entries live in another book).',
  ntr:'',
  rec:'Recently opened',idx:'All entries',cnt:n=>n+' entries',
  back:'Back to the previous entry',prev:'Previous entry',next:'Next entry',closeX:'Close',
  empty:'You have not opened any entry yet.'}
};
const tt=()=>TT[S.lang==='en'?'en':'sk'];
const NUMS=Object.keys(PHB).map(Number).sort((a,b)=>a-b);
const ph=()=>S.ph||(S.ph={rec:[]});
const num=v=>{const n=parseInt(String(v).replace(/\D/g,''),10);return n>0?n:0};

/* ---------- vykreslenie jedného entry ---------- */
function linkP(h){return h.split(/(<[^>]+>)/).map(p=>p[0]==='<'?p:p.replace(/\bP(\d{1,3})\b/g,'<a data-g="$1">P$1</a>')).join('')}
function icons(h){return h.replace(/\u27e6p(\d+)\u27e7/g,(_,i)=>{const m=PHBI[i];return m?`<img class="ic" src="assets/phb/${i}.png" alt="" style="height:${m[0]}em;vertical-align:${m[1]}em">`:''})}
function block(b){
 const k=b[0],x=linkP(icons(b[1]));
 if(k==='li')return `<div class="li">${x}</div>`;
 if(k==='ch'){const g=[...new Set([...x.matchAll(/data-g="(\d+)"/g)].map(a=>a[1]))];return `<div class="ch"${g.length===1?` data-g="${g[0]}"`:''}>${x}</div>`}
 return `<p${k==='n'?' class="n"':''}>${x}</p>`}
function entryInto(el,n){
 if(!PHB[n]){el.innerHTML=`<p class="phnf">${tt().nf(n)}</p>`;return false}
 const tr=(S.lang!=='en'&&typeof PHB_TR!=='undefined')?PHB_TR[n]:null;
 const blocks=tr?PHB[n].map((b,i)=>(tr[i]!=null?[b[0],tr[i],b[2],b[3]]:b)):PHB[n];
 el.innerHTML=(S.lang!=='en'&&!tr&&tt().ntr?`<p class="g" style="font-size:.8em">${tt().ntr}</p>`:'')+blocks.map(block).join('');
 return true}
function rec(n){const r=ph().rec;const i=r.indexOf(n);if(i>=0)r.splice(i,1);r.unshift(n);if(r.length>24)r.length=24;save()}
function chips(list,fn){const sk=S.lang!=='en'&&typeof PHB_TR!=='undefined';return list.map(n=>`<button type="button" class="phc${sk&&!PHB_TR[n]?' untr':''}" data-n="${n}">P${n}</button>`).join('')}

/* ---------- 1) samostatná obrazovka ---------- */
const PH={cur:0,st:[]};
function scrShow(n,push){
 if(push&&PH.cur&&PH.cur!==n)PH.st.push(PH.cur);
 PH.cur=n;rec(n);
 $('phv').hidden=false;$('phmsg').hidden=true;
 $('phn').textContent='P'+n;
 const ok=entryInto($('phr'),n);
 const i=NUMS.indexOf(n);
 $('phprev').disabled=!NUMS.some(x=>x<n);$('phnext').disabled=!NUMS.some(x=>x>n);
 $('phback').disabled=!PH.st.length;
 $('phr').classList.remove('turn');void $('phr').offsetWidth;$('phr').classList.add('turn');
 scrRec();scrollTo(0,0);return ok}
function scrNeighbour(d){const n=PH.cur;let m=d<0?[...NUMS].reverse().find(x=>x<n):NUMS.find(x=>x>n);if(m)scrShow(m,true)}
function scrRec(){const r=ph().rec;$('phrec').innerHTML=r.length?`<h3>${tt().rec}</h3><div class="phcs">${chips(r)}</div>`:''}
window.phOpen=function(){show('ph');scrRec();$('phi').value='';if(!PH.cur){$('phmsg').hidden=false;$('phv').hidden=true}}
window.phGo=function(){const n=num($('phi').value);if(!n)return;scrShow(n,true);$('phi').value='';$('phi').blur()}
window.phBack=function(){const n=PH.st.pop();if(n)scrShow(n,false)}
window.phPrev=()=>scrNeighbour(-1);window.phNext=()=>scrNeighbour(1);
function buildIndex(){$('phchips').innerHTML=chips(NUMS);$('phidxs').textContent=tt().idx+' · '+tt().cnt(NUMS.length)}

/* ---------- 2) rýchle okno počas hrania ---------- */
const PQ={st:[],cur:0};
function sheetShow(n,push){
 if(push&&PQ.cur&&PQ.cur!==n)PQ.st.push(PQ.cur);
 PQ.cur=n;rec(n);
 $('pqmsg').hidden=true;$('pqv').hidden=false;$('pqn').textContent='P'+n;
 entryInto($('pqr'),n);
 $('pqback').hidden=!PQ.st.length;
 $('pqb').scrollTop=0;sheetRec()}
function sheetRec(){const r=ph().rec;$('pqrec').innerHTML=r.length?`<h3>${tt().rec}</h3><div class="phcs">${chips(r)}</div>`:''}
window.pqOpen=function(n){
 n=num(n);$('pq').classList.add('on');document.documentElement.classList.add('pqon');
 PQ.st=[];PQ.cur=0;$('pqv').hidden=true;$('pqmsg').hidden=false;$('pqi').value='';sheetRec();
 if(n)sheetShow(n,false);
 else{try{$('pqi').focus()}catch(_){}}}
window.pqClose=function(){$('pq').classList.remove('on');document.documentElement.classList.remove('pqon');$('pqi').blur()}
window.pqGo=function(){const n=num($('pqi').value);if(!n)return;sheetShow(n,true);$('pqi').value='';$('pqi').blur()}
window.pqBack=function(){const n=PQ.st.pop();if(n)sheetShow(n,false)}

/* ---------- jazyk ---------- */
function lang(){const T=tt();
 document.querySelectorAll('[data-pt]').forEach(e=>{const v=T[e.dataset.pt];if(typeof v==='string')e.textContent=v});
 document.querySelectorAll('[data-pph]').forEach(e=>e.placeholder=T[e.dataset.pph]);
 $('phback').title=$('pqback').title=T.back;$('phprev').title=T.prev;$('phnext').title=T.next;
 $('pqcl').setAttribute('aria-label',T.closeX);
 buildIndex();scrRec();sheetRec();
 if($('ph').classList.contains('on')&&PH.cur)scrShow(PH.cur,false);
 else if($('pq').classList.contains('on')&&PQ.cur)sheetShow(PQ.cur,false)}
const _al=window.applyLang;
window.applyLang=function(){_al.apply(this,arguments);lang()};

/* ---------- ovládanie (delegované) ---------- */
document.addEventListener('click',e=>{
 const c=e.target.closest('.phc');
 if(c){const n=+c.dataset.n;if($('pq').contains(c))sheetShow(n,true);else scrShow(n,true);return}
 const a=e.target.closest('a[data-p]');       /* odkaz na entry priamo v texte príbehu */
 if(a){e.preventDefault();pqOpen(+a.dataset.p);return}
 const g=e.target.closest('[data-g]');
 if(g){if($('phr').contains(g)){e.preventDefault();scrShow(+g.dataset.g,true)}
  else if($('pqr').contains(g)){e.preventDefault();sheetShow(+g.dataset.g,true)}}
});
$('phi').addEventListener('keydown',e=>{if(e.key==='Enter')phGo()});
$('pqi').addEventListener('keydown',e=>{if(e.key==='Enter')pqGo()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('pq').classList.contains('on'))pqClose()});
lang();
})();
