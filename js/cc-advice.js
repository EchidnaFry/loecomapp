/* ===== Družiny + hinty pri tvorbe + analýza (js/cc-advice.js) =====
   Načítava sa po charcreator.js. Nemení jeho logiku: obalí ccR(), ccBack(), ccHome(), ccSave() a sumHTML().
   Družina = „priečinok“: postava má c.pid (id družiny), družiny sú v S.parties = [{id,nm}].
   Hinty a analýza počítajú s členmi družiny postavy. Všetko sa počíta z čísel, ktoré appka už má
   (atribúty, HP, MOB, DIV, názvy kariet, stromy profesií) – sú to ORIENTAČNÉ rady, nie oficiálne pravidlá.
   Žiadne emoji: ikony sú inline SVG (IC), hviezdičky a body tiež. */
(function(){
/* ---------- ikony (SVG, stroke = currentColor) ---------- */
const IC={
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 chart:'<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
 warn:'<path d="M12 3 2 20h20zM12 10v5M12 17.4v.2"/>',
 ok:'<path d="M4 12.5 9 17.5 20 6"/>',
 no:'<path d="M5 5l14 14M19 5 5 19"/>',
 up:'<path d="M12 19V5M6 11l6-6 6 6"/>',
 down:'<path d="M12 5v14M6 13l6 6 6-6"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.2"/>',
 folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9L3.5 9.7l5.9-.8z"/>',
 dot:'<circle cx="12" cy="12" r="6"/>',
 half:'<circle cx="12" cy="12" r="6.5"/><path d="M12 5.5a6.5 6.5 0 0 0 0 13z" class="fl"/>'};
const ic=(n,c)=>`<svg class="advi${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const stars=n=>`<span class="advst" role="img" aria-label="${n}/3">${[0,1,2].map(i=>ic('star',i<n?'f':'')).join('')}</span>`;

/* ---------- oblasti (skupiny stromov profesií) ---------- */
const AR=['melee','range','supp','util'];
const ARN={melee:['Boj nablízko a vojna','Close combat & warfare'],range:['Streľba a bojová mágia','Marksmanship & battle magic'],supp:['Podpora a príroda','Support magic & nature'],util:['Úskoky, zlodejstvo a učenosť','Subterfuge, thiefcraft & scholarship']};
const ARS={melee:['Boj','Combat'],range:['Dištanc','Ranged'],supp:['Podpora','Support'],util:['Úskoky','Utility']};
const ARX={melee:['Boj','Cmb'],range:['Dišt','Rng'],supp:['Podp','Sup'],util:['Úsk','Utl']};
const TA={'Close Combat':'melee','Warfare':'melee','Marksmanship':'range','Battle Magic':'range','Support Magic':'supp','Nature':'supp','Subterfuge':'util','Thiefcraft':'util','Scholarship':'util'};
const arN=a=>cl(ARN[a][0],ARN[a][1]),arS=a=>cl(ARS[a][0],ARS[a][1]);
const areas=p=>[...new Set(p.tr.split(' and ').map(t=>TA[t]).filter(Boolean))];
const J=a=>a.map(esc).join(', ');
const hintsOn=()=>S.hints!==false;
/* Human (r=5) a Algrim (r=7) majú atribúty na výber – pri hintoch počítame s najlepším prípadom */
const FLEX={5:[3,3,3,3],7:[2,2,2,3]};
const baseAt=ri=>RC[ri][1]||FLEX[ri];
const fitVal=(ri,pa)=>pa.a==='DIV'?(RC[ri][3]==='D6'?3:2):baseAt(ri)[AT.indexOf(pa.a)];
const bestPath=(ri,p)=>{let best=p.paths[0],bv=-1;p.paths.forEach(pa=>{const v=fitVal(ri,pa);if(v>bv){bv=v;best=pa}});return[best,bv]};
const dieIdx=d=>LAD.indexOf(d);

/* ---------- družiny ---------- */
const chars=()=>S.chars||[];
const parties=()=>S.parties||(S.parties=[]);
const pOf=id=>id?parties().find(p=>p.id===id):null;
const mem=id=>pOf(id)?chars().filter(c=>c.pid===id):[];
const cname=c=>(c.nm||'').trim()||(build(c).pa.n+' '+RC[c.r][0]);
const nPost=n=>cl(n===1?'postava':n>=2&&n<=4?'postavy':'postáv',n===1?'Character':'Characters');
/* ostatní členovia družiny rozpracovanej postavy */
const others=()=>pOf(W.pid)?chars().filter((x,i)=>x.pid===W.pid&&i!==W.vi):[];
const usedO=()=>others().map(c=>c.o);
const usedP=()=>others().map(c=>c.pr);
/* kontext analýzy: členovia družiny + index aktuálnej postavy */
function ctx(c){
 const saved=W.st===8&&W.vi!=null&&chars()[W.vi];
 if(saved){const me0=chars()[W.vi],m=pOf(c.pid)?mem(c.pid):[me0];return{arr:m,me:Math.max(0,m.indexOf(me0)),party:pOf(c.pid)}}
 const m=(pOf(c.pid)?mem(c.pid):[]).concat([c]);return{arr:m,me:m.length-1,party:pOf(c.pid)}}
let advPV=null,advRT=null,advDelId=null,advNPOpen=false,lastSt=null;
window.advTabN=0;

/* ---------- pokrytie družiny a návrhy ---------- */
function party(arr){const bs=arr.map(build),cov=new Set(),tot=[0,0,0,0];
 bs.forEach(b=>{areas(b.pr).forEach(a=>cov.add(a));b.at.forEach((v,i)=>tot[i]+=v)});return{bs,cov,tot}}
function nextSug(arr){
 const P=party(arr),up=new Set(arr.map(c=>c.pr)),miss=AR.filter(a=>!P.cov.has(a));
 const mn=Math.min(...P.tot),weak=AT.filter((a,i)=>P.tot[i]===mn);
 const profs=CCD.P.map((p,i)=>{if(up.has(i))return null;
  const cv=areas(p).filter(a=>miss.includes(a)),path=p.paths.find(pa=>weak.includes(pa.a))||p.paths[0],hw=weak.includes(path.a);
  return{p,cv,path,hw,sc:cv.length*2+(hw?1:0)}}).filter(x=>x&&x.sc>0).sort((a,b)=>b.sc-a.sc).slice(0,3);
 const races=RC.map((r,i)=>({r,i,v:weak.reduce((s,a)=>s+baseAt(i)[AT.indexOf(a)],0)})).sort((a,b)=>b.v-a.v||a.i-b.i).slice(0,3);
 return{P,miss,weak,mn,profs,races,usedO:[...new Set(arr.map(c=>c.o))]}}
function compSug(pr,cmIdx){
 const mine=areas(CCD.P[pr]),have=new Set(mine);
 cmIdx.forEach(i=>{const c=CCD.C[i],p=!c.pet&&CCD.P.find(x=>x.n===c.p);if(p)areas(p).forEach(a=>have.add(a))});
 const miss=AR.filter(a=>!have.has(a));
 const cov=i=>{const c=CCD.C[i];if(c.pet)return[];const p=CCD.P.find(x=>x.n===c.p);return p?areas(p).filter(a=>miss.includes(a)):[]};
 const list=CCD.C.map((c,i)=>({c,i,cv:cov(i)})).filter(x=>x.cv.length&&!cmIdx.includes(x.i)).sort((a,b)=>b.cv.length-a.cv.length||a.i-b.i).slice(0,4);
 return{mine,have,miss,list,cov}}

/* ---------- HINTY pri tvorbe ---------- */
const noParty=()=>parties().length&&!pOf(W.pid)?`<p>${ic('info')} ${cl('Vyber družinu v kroku 1 (alebo v Súhrne) a hinty budú vedieť, ktoré pôvody a profesie sú už obsadené.','Pick a Party in step 1 (or in the Summary) and the hints will know which origins and professions are already taken.')}</p>`:'';
function hintRace(){
 let h=`<p>${cl('Rasa určuje základné atribúty, pohyblivosť (MOB), Divinum (DIV) a zdravie (HP). Atribút cesty ti neskôr pridá +1, preto najlepšie fungujú cesty, ktoré zosilnia už silný atribút.','Race sets your base attributes, mobility (MOB), Divinum (DIV) and health (HP). Your path adds +1 to an attribute later, so paths that boost an already strong attribute work best.')}</p>`;
 if(W.r==null)return h+`<p>${cl('Vyber rasu a ukážem ti, ktoré cesty sa k nej hodia.','Pick a race and I’ll show which paths suit it.')}</p>`;
 const r=RC[W.r],ba=baseAt(W.r),hi=AT.filter((a,i)=>ba[i]>=3),lo=AT.filter((a,i)=>ba[i]<=1),bits=[];
 if(hi.length)bits.push(cl('silné','strong')+': <b>'+hi.join(', ')+'</b>');
 if(lo.length)bits.push(cl('slabé','weak')+': <b>'+lo.join(', ')+'</b>');
 if(r[4]>=8)bits.push(cl('pevnejšia: <b>8 HP</b>','sturdier: <b>8 HP</b>'));
 if(r[2]>=8)bits.push(cl('rýchla: <b>MOB '+r[2]+'</b>','fast: <b>MOB '+r[2]+'</b>'));
 if(r[2]<=4)bits.push(cl('pomalšia: <b>MOB '+r[2]+'</b>','slower: <b>MOB '+r[2]+'</b>'));
 if(r[3]==='D6')bits.push(cl('vyššie <b>Divinum D6</b>','higher <b>Divinum D6</b>'));
 h+=`<p><b>${esc(r[0])}</b> – ${bits.join(' · ')||cl('vyvážená rasa','a balanced race')}.</p>`;
 if(W.r===5)return h+`<p>${cl('Atribúty si rozdeľuješ sám (1/2/2/3), takže sa hodí k akejkoľvek ceste – dáš 3 do atribútu, ktorý chceš zosilniť.','You assign the attributes yourself (1/2/2/3), so it fits any path – put the 3 into the attribute you want to boost.')}</p>`;
 const rows=[];CCD.P.forEach(p=>p.paths.forEach(pa=>{if(fitVal(W.r,pa)===3)rows.push(`${esc(pa.n)} (${esc(p.n)})`)}));
 if(rows.length)h+=`<p>${cl('Cesty, ktoré zosilnia silnú stránku tejto rasy','Paths that boost this race’s strong side')}: ${rows.slice(0,8).join(', ')}${rows.length>8?'…':''}.</p>`;
 return h}
function hintOrigin(){
 const rk=W.r!=null?RC[W.r][7]:[];
 let h=`<p>${cl('Pôvod nemení atribúty – dáva kľúčové slová, štartovný predmet a brill. Kľúčové slová sa sčítavajú: ak sa slovo opakuje (napr. z rasy), pri hodoch dostaneš bonus za každý výskyt (2× slovo = 2× bonus).','Origin does not change attributes – it gives keywords, a starting item and brill. Keywords stack: if a word repeats (e.g. from your race), a roll modifier applies once per copy (2× the word = 2× the bonus).')}</p>`;
 const u=[...new Set(usedO())];
 if(u.length)h+=`<p>${ic('warn','w')} ${cl('Už použité v tvojej družine (pôvod musí byť odlišný)','Already used in your Party (origin must differ)')}: ${J(u.map(i=>CCD.O[i].n))}.</p>`;
 const b3=CCD.O.filter(o=>o.brill>=3),b2=CCD.O.filter(o=>o.brill===2);
 h+=`<p>${cl('Najviac brill','Most brill')}: <b>${J(b3.map(o=>o.n))}</b> (3) · ${J(b2.map(o=>o.n))} (2).</p>`;
 if(W.r!=null){const ov=CCD.O.filter(o=>o.kw.some(k=>rk.includes(k)));
  if(ov.length)h+=`<p>${cl('Zdvojí kľúčové slová rasy (bonus ×2 pri hodoch)','Doubles your race’s keywords (×2 bonus on rolls)')} (${J(rk)}): ${J(ov.map(o=>o.n))}.</p>`}
 return h+noParty()}
function hintProf(){
 const have=new Set([...(W.r!=null?RC[W.r][7]:[]),...(W.o!=null?CCD.O[W.o].kw:[])]);
 let h=`<p>${cl('Profesia určuje dva stromy zručností a cestu, ktorá dáva +1 do atribútu, kartu a predmet. Hviezdičky ukazujú, ako dobre sa najlepšia cesta profesie hodí k tvojej rase','Profession sets two skill trees and a path that gives +1 to an attribute, a card and an item. Stars show how well the profession’s best path suits your race')} (${stars(3)} = ${cl('zosilní silný atribút','boosts a strong attribute')}).</p>`;
 if(W.r!=null&&W.r!==5){
  const rk=CCD.P.map((p,i)=>[p,...bestPath(W.r,p),i]),mx=Math.max(...rk.map(x=>x[2]));
  const top=rk.filter(x=>x[2]===mx&&!usedP().includes(x[3]));
  if(top.length&&mx>=2)h+=`<p>${cl('Najlepšia zhoda pre rasu','Best match for')} <b>${esc(RC[W.r][0])}</b> ${stars(mx)}: ${top.slice(0,8).map(x=>`${esc(x[0].n)} (${esc(x[1].n)})`).join(', ')}.</p>`}
 else if(W.r===5)h+=`<p>${cl('Ako Human si atribúty rozdeľuješ sám, takže sa hodí akákoľvek profesia.','As a Human you assign attributes yourself, so any profession fits.')}</p>`;
 const up=[...new Set(usedP())];
 if(up.length)h+=`<p>${ic('warn','w')} ${cl('Už použité v tvojej družine (profesia musí byť odlišná)','Already used in your Party (profession must differ)')}: ${J(up.map(i=>CCD.P[i].n))}.</p>`;
 if(others().length){const ns=nextSug(others());
  if(ns.miss.length)h+=`<p>${cl('Družine chýba','Your Party lacks')}: ${ns.miss.map(arN).join('; ')}. ${cl('Doplní to','Covered by')}: ${J(CCD.P.filter((p,i)=>!up.includes(i)&&areas(p).some(a=>ns.miss.includes(a))).map(p=>p.n).slice(0,6))}.</p>`}
 if(W.pr!=null)h+=`<p>${cl('Zameranie vybranej profesie','Focus of the chosen profession')}: ${areas(CCD.P[W.pr]).map(arN).join('; ')}.</p>`;
 return h+noParty()}
function hintComp(){
 let h=`<p>${cl('Spoločník dopĺňa to, čo tvojej postave chýba. Porovnávam zamerania stromov profesií (boj, dištanc, podpora, úskoky).','A Companion fills what your Character lacks. I compare the focus of profession trees (combat, ranged, support, utility).')}</p>`;
 if(W.pr==null)return h;
 const s=compSug(W.pr,W.cm);
 h+=`<p>${cl('Tvoja profesia pokrýva','Your profession covers')}: <b>${s.mine.map(arN).join('; ')}</b>.${s.miss.length?` ${cl('Chýba','Missing')}: ${s.miss.map(arN).join('; ')}.`:''}</p>`;
 if(s.list.length)h+=`<p>${cl('Spoločníci, ktorí to dopĺňajú','Companions that fill the gap')}: ${s.list.map(x=>`${esc(x.c.n)} (${esc(x.c.p)}: ${x.cv.map(arS).join(', ')})`).join(', ')}.</p>`;
 else if(!s.miss.length)h+=`<p>${cl('Tvoja profesia už pokrýva všetky oblasti – spoločníka vyber podľa chuti.','Your profession already covers every area – pick a Companion by taste.')}</p>`;
 return h}

/* štítky na kartách (innerHTML – všetky vstupy sú escapované alebo naše ikony) */
const chip=(btn,html,cls,title)=>{let box=btn.querySelector('.chips');
 if(!box){box=document.createElement('span');box.className='chips';(btn.querySelector('.cdt')||btn).appendChild(box)}
 const i=document.createElement('i');i.className='adv'+(cls?' '+cls:'');i.innerHTML=html;if(title)i.title=title;box.appendChild(i)};
function chips(st){
 const rk=W.r!=null?RC[W.r][7]:[],ok=W.o!=null?CCD.O[W.o].kw:[],have=new Set([...rk,...ok]);
 const uo=usedO(),up=usedP(),cmS=st===5&&W.pr!=null?compSug(W.pr,W.cm):null;
 CCR.querySelectorAll('button.cd').forEach(btn=>{
  const oc=btn.getAttribute('onclick')||'';let m;
  if(st===3&&(m=oc.match(/^ccSet\('o',(\d+)\)/))){const i=+m[1],o=CCD.O[i];
   if(uo.includes(i))chip(btn,ic('warn')+' '+cl('použité','used'),'w',cl('Iná postava v tvojej družine už má tento pôvod','Another Character in your Party already has this origin'));
   const ov=o.kw.filter(k=>rk.includes(k));
   if(ov.length)chip(btn,'×2 '+esc(ov.join(', ')),'',cl('Toto kľúčové slovo už dáva rasa – bude ho mať 2×, takže bonus pri hodoch platí dvakrát','Your race already gives this keyword – you will have it twice, so its roll bonus applies twice'))}
  else if(st===4&&(m=oc.match(/^ccSet\('pr',(\d+)\)/))){const i=+m[1],p=CCD.P[i];
   if(W.r!=null&&W.r!==5){const[,v]=bestPath(W.r,p);chip(btn,stars(v)+' '+cl('rasa','race'),'',cl('Zhoda najlepšej cesty profesie s atribútmi rasy','How well the profession’s best path suits your race’s attributes'))}
   if(up.includes(i))chip(btn,ic('warn')+' '+cl('použité','used'),'w',cl('Iná postava v tvojej družine už má túto profesiu','Another Character in your Party already has this profession'));
   const ov=p.kw.filter(k=>have.has(k));
   if(ov.length)chip(btn,'×2 '+esc(ov.join(', ')),'',cl('Toto kľúčové slovo už máš z rasy alebo pôvodu – bude ho mať 2×, bonus pri hodoch platí dvakrát','You already have this keyword from race or origin – you will have it twice, so its roll bonus applies twice'))}
  else if(st===4&&W.pr!=null&&(m=oc.match(/^ccSet\('pa',(\d+)\)/))){const pa=CCD.P[W.pr].paths[+m[1]];
   if(W.r!=null&&W.r!==5){const v=fitVal(W.r,pa);chip(btn,stars(v)+' '+pa.a,'',v===3?cl('Zosilní silnú stránku rasy','Boosts a strong side of your race'):v===2?cl('Solídny základ rasy','A solid base from your race'):cl('Rasa je v tomto atribúte slabá – cesta ju len čiastočne dorovná','Your race is weak here – the path only partly makes up for it'))}}
  else if(st===5&&cmS&&(m=oc.match(/^ccTog\((\d+)\)/))){const cv=cmS.cov(+m[1]);
   if(cv.length)chip(btn,ic('plus')+' '+esc(cv.map(arS).join(', ')),'',cl('Dopĺňa oblasť, ktorú tvoja profesia nepokrýva','Fills an area your profession does not cover'))}
 })}

/* ---------- výber družiny pri postave ---------- */
function partySel(){const ps=parties();if(!ps.length)return'';
 return `<div class="advcard advps"><div class="advh2"><b>${ic('folder')} ${cl('Družina','Party')}</b><small>${cl('hinty a analýza počítajú s členmi družiny','hints and analysis use the Party members')}</small></div><select class="advsel" aria-label="${cl('Družina','Party')}" onchange="advSetPid(this.value)"><option value="">${cl('Bez družiny','No party')}</option>${ps.map(p=>`<option value="${p.id}"${W.pid===p.id?' selected':''}>${esc(p.nm)}</option>`).join('')}</select></div>`}
window.advSetPid=function(v){W.pid=v?+v:null;if(W.st===8&&W.vi!=null&&chars()[W.vi]){chars()[W.vi].pid=W.pid;save()}ccR()};
window.advTog=function(){S.hints=(S.hints===false);save();ccR()};

/* ---------- úvodná obrazovka tvorby: priečinky družín ---------- */
function injectHome(){
 advRT=null;
 const first=CCR.querySelector('button.pri.ic');if(!first)return;
 CCR.querySelectorAll('button[onclick^="ccOpen("]').forEach(b=>{const i=+b.getAttribute('onclick').match(/\d+/)[0],c=chars()[i];if(c&&pOf(c.pid)&&b.parentElement)b.parentElement.remove()});
 const h2=[...CCR.querySelectorAll('h2')].find(x=>x.textContent.trim()===cl('Uložené postavy','Saved characters'));
 if(h2){if(!CCR.querySelector('button[onclick^="ccOpen("]'))h2.remove();else if(parties().length)h2.textContent=cl('Nezaradené postavy','Unassigned characters')}
 let h=`<h2>${cl('Družiny','Parties')}</h2>`;
 parties().forEach(p=>{const m=mem(p.id);
  h+=`<button class="btn advfo" onclick="advOpenParty(${p.id})"><span class="advfi">${ic('folder')}</span><span class="cdt"><b>${esc(p.nm).toUpperCase()}</b><small>${m.length} ${nPost(m.length)}${m.length?' · '+esc(m.map(c=>CCD.P[c.pr].n).join(', ')):''}</small></span></button>`});
 if(advNPOpen)h+=`<div class="advcard"><input id="advpn" class="advin" maxlength="40" placeholder="${cl('Názov družiny','Party name')}" onkeydown="if(event.key==='Enter')advCreateParty()"><div class="advrow"><button class="btn pri" onclick="advCreateParty()">${cl('Vytvoriť','Create')}</button><button class="btn" onclick="advNP(0)">${cl('Zrušiť','Cancel')}</button></div></div>`;
 else h+=`<button class="btn" onclick="advNP(1)">${ic('plus')} ${cl('Nová družina','New party')}</button>`;
 first.insertAdjacentHTML('afterend',h);
 if(advNPOpen){const e=$('advpn');if(e)try{e.focus({preventScroll:true})}catch(_){}}}
window.advNP=function(o){advNPOpen=!!o;ccR()};
window.advCreateParty=function(){const e=$('advpn'),n=(e&&e.value||'').trim()||cl('Družina','Party')+' '+(parties().length+1);
 const p={id:Date.now(),nm:n};parties().push(p);advNPOpen=false;save();advOpenParty(p.id)};
window.advOpenParty=function(id){W=W0();W.st=9;advPV=id;advDelId=null;ccR();scrollTo(0,0)};
window.advNewIn=function(id){advRT=id;W=W0();W.pid=id;ccGo(1)};
window.advOpenChar=function(i){advRT=advPV;ccOpen(i)};
window.advHome=function(){advPV=null;W=W0();W.st=-1;ccR()};
window.advBackP=function(){const id=advRT;advRT=null;if(pOf(id))advOpenParty(id);else{W.st=-1;ccR()}};
window.advRm=function(i){if(chars()[i]){chars()[i].pid=null;save();ccR()}};
window.advAdd=function(i){if(chars()[i]){chars()[i].pid=advPV;save();ccR()}};
window.advRename=function(v){const p=pOf(advPV);if(p){p.nm=v;save()}};
window.advDelP=function(){const p=pOf(advPV);if(!p)return;
 if(advDelId!==p.id){advDelId=p.id;ccR();clearTimeout(advDelP.t);advDelP.t=setTimeout(()=>{advDelId=null;if(W.st===9)ccR()},3000);return}
 clearTimeout(advDelP.t);chars().forEach(c=>{if(c.pid===p.id)c.pid=null});S.parties=parties().filter(x=>x.id!==p.id);save();advPV=null;advDelId=null;W=W0();W.st=-1;ccR();toast(cl('Družina zmazaná','Party deleted'))};

/* ---------- vizuálne prvky ---------- */
function radar(labels,series,aria){
 const cx=130,cy=130,R=84,n=labels.length,f=x=>x.toFixed(1);
 const clampV=v=>Math.max(0,Math.min(4,+v||0)),ang=i=>-Math.PI/2+i*2*Math.PI/n;
 const pt=(i,v)=>[cx+Math.cos(ang(i))*clampV(v)/4*R,cy+Math.sin(ang(i))*clampV(v)/4*R];
 const poly=v=>v.map((x,i)=>pt(i,x).map(f).join(',')).join(' ');
 let s=`<svg viewBox="-20 0 300 260" class="advr" role="img" aria-label="${esc(aria)}">`;
 [1,2,3,4].forEach(l=>{s+=`<polygon points="${poly(Array(n).fill(l))}" class="rg"/>`});
 labels.forEach((_,i)=>{const[x,y]=pt(i,4);s+=`<line x1="${cx}" y1="${cy}" x2="${f(x)}" y2="${f(y)}" class="rg"/>`});
 [1,2,3,4].forEach(l=>{const[x,y]=pt(0,l);s+=`<text x="${f(x+4)}" y="${f(y+3)}" class="rt">${l}</text>`});
 series.forEach(se=>{s+=`<polygon points="${poly(se.v)}" class="${se.cls}"${se.color?` style="stroke:${se.color}"`:''}/>`});
 series.forEach(se=>{if(se.dots)se.v.forEach((v,i)=>{const[x,y]=pt(i,v);s+=`<circle cx="${f(x)}" cy="${f(y)}" r="3.5" class="rd"/>`})});
 labels.forEach((l,i)=>{const[x,y]=pt(i,5.0),an=Math.abs(x-cx)<8?'middle':x>cx?'start':'end';
  s+=`<text x="${f(x)}" y="${f(y+4)}" text-anchor="${an}" class="rl">${esc(l.t)} <tspan class="rn">${esc(l.n)}</tspan></text>`});
 return s+'</svg>'}
const tile=(k,v,sub)=>`<div class="advk"><small>${k}</small><b>${v}</b>${sub?`<em>${sub}</em>`:''}</div>`;
const meter=(v,mn,mx,k)=>`<div class="advm"><span>${k}</span><div class="advmt"><i style="width:${mx>mn?Math.round(10+90*(v-mn)/(mx-mn)):100}%"></i></div><b>${v}</b><small>${mn}–${mx}</small></div>`;
const DICE=['D4','D6','D8','D10','D12'];
const diceG=(race,cur)=>`<div class="advdice" role="img" aria-label="${race} → ${cur}">${DICE.map(d=>`<span class="${d===cur?'on':d===race?'rb':''}">${d}</span>`).join('')}</div>`;
const areaPill=(cls,icn,name,sub)=>`<div class="advp2 ${cls}">${ic(icn)}<span>${name}</span><em>${sub}</em></div>`;

function partyTable(arr,me,ns){
 const th=a=>`<th title="${esc(arN(a))}">${cl(ARX[a][0],ARX[a][1])}</th>`;
 const rows=ns.P.bs.map((x,k)=>{const ar=areas(x.pr);
  return `<tr class="${k===me?'me':''}"><th><b>${esc(cname(arr[k]))}</b><small>${esc(x.pr.n)}</small></th>`+AR.map(a=>`<td>${ar.includes(a)?ic('dot','f'):'·'}</td>`).join('')+x.at.map(v=>`<td class="advhm" style="--v:${v*20}%">${v}</td>`).join('')+`</tr>`}).join('');
 const sums=`<tr class="sum"><th>Σ</th>`+AR.map(a=>`<td class="${ns.P.cov.has(a)?'ok':'bad'}">${ic(ns.P.cov.has(a)?'ok':'no')}</td>`).join('')+ns.P.tot.map(v=>`<td class="${v===ns.mn?'bad':''}">${v}</td>`).join('')+`</tr>`;
 return `<div class="advsc"><table class="advtb advpt"><thead><tr><th></th>${AR.map(th).join('')}${AT.map(a=>`<th>${a}</th>`).join('')}</tr></thead><tbody>${rows}${sums}</tbody></table></div>`+
  `<p class="advfit">${ns.miss.length?cl('Nepokryté oblasti','Uncovered areas')+': <b>'+ns.miss.map(arN).join('; ')+'</b>. ':cl('Všetky oblasti sú pokryté. ','Every area is covered. ')}${cl('Najnižší súčet atribútov','Lowest attribute total')}: <b>${ns.weak.join(', ')}</b> (${ns.mn}).</p>`}
function recCards(ns){
 const pc=ns.profs.map(x=>{const bits=[];if(x.cv.length)bits.push(cl('pokryje','covers')+': '+x.cv.map(arS).join(', '));if(x.hw)bits.push(cl('cesta dorovná najslabší atribút','path evens out the weakest attribute')+' ('+x.path.a+')');
  return `<div class="advrk"><b>${esc(x.p.n)}</b><small>${esc(x.path.n)} · ${pathAttr(x.path)}</small><em>${bits.join('. ')}</em></div>`}).join('');
 const rc=ns.races.map(x=>{const avg=Math.max(1,Math.min(3,Math.round(x.v/ns.weak.length)));
  return `<div class="advrk r"><b>${esc(x.r[0])}</b><small>${cl('rasa','race')} ${stars(avg)}</small><em>${ns.weak.map(a=>a+' '+baseAt(x.i)[AT.indexOf(a)]).join(', ')}${x.i===5||x.i===7?' · '+cl('na výber','by choice'):''}</em></div>`}).join('');
 return `<div class="advrc">${pc||`<div class="advrk"><em>${cl('Profesie pokrývajú všetko a nechýba žiadny atribút – vyber podľa chuti.','Professions cover everything and no attribute lags – pick by taste.')}</em></div>`}${rc}</div>`}
function partyChecks(arr){
 const out=[];
 const dup=(key,name,msgSK,msgEN)=>{const g={};arr.forEach(c=>{(g[c[key]]=g[c[key]]||[]).push(cname(c))});Object.keys(g).forEach(k=>{if(g[k].length>1)out.push(['warn',cl(msgSK,msgEN).replace('%n',`<b>${esc(name(k))}</b>`).replace('%l',J(g[k]))])})};
 dup('o',k=>CCD.O[k].n,'Pôvod %n sa opakuje (%l) – musí byť odlišný.','Origin %n repeats (%l) – it must differ.');
 dup('pr',k=>CCD.P[k].n,'Profesia %n sa opakuje (%l) – musí byť odlišná.','Profession %n repeats (%l) – it must differ.');
 const ns=arr.filter(c=>!psOk(c));if(ns.length)out.push(['warn',cl('Chýba Personal Secret','Personal Secret missing')+': '+J(ns.map(cname))+'.']);
 if(arr.length===1){const c=arr[0];
  if(!c.solo)out.push(['info',cl('V družine je jedna postava. Ak hráš sólo, v kroku Spoločníci zvoľ „Hrám sólo“ a Partnera.','The Party has one Character. If you play solo, choose “Playing solo” and a Partner in the Companions step.')]);
  else if(!ptOk(c))out.push(['warn',cl('Sólo hra: chýba určený Partner.','Solo play: the Partner is not set.')]);
  else out.push(['ok',cl('Sólo hra: Partner je určený.','Solo play: the Partner is set.')])}
 else{const so=arr.filter(c=>c.solo);if(so.length)out.push(['warn',cl('Označené ako sólo, ale v družine je viac postáv','Marked as solo, but the Party has several Characters')+': '+J(so.map(cname))+'.'])}
 if(!out.some(x=>x[0]==='warn'))out.unshift(['ok',cl('Bez konfliktov: pôvody a profesie sú odlišné, tajomstvá priradené.','No conflicts: origins and professions differ, secrets are assigned.')]);
 return out}
const checksHTML=a=>`<ul class="advl advchk">${a.map(([t,x])=>`<li class="${t==='warn'?'w':t==='ok'?'g':'i'}">${ic(t==='warn'?'warn':t==='ok'?'ok':'info')}<span>${x}</span></li>`).join('')}</ul>`;

/* ---------- ANALÝZA postavy ---------- */
function analyse(c){
 const b=build(c),r=b.r,pa=b.pa,good=[],bad=[];
 b.at.forEach((v,i)=>{const a=AT[i];
  if(v>=4)good.push(cl(`<b>${a} ${v}</b> – vrchol postavy: rasa aj cesta tlačia tým istým smerom.`,`<b>${a} ${v}</b> – the peak of this Character: race and path push the same way.`));
  else if(v>=3)good.push(cl(`Silný atribút <b>${a} ${v}</b>.`,`Strong attribute <b>${a} ${v}</b>.`));
  else if(v<=1)bad.push(cl(`Slabý atribút <b>${a} ${v}</b> – to, čo od neho závisí, rob radšej s družinou alebo spoločníkom.`,`Weak attribute <b>${a} ${v}</b> – leave what depends on it to your Party or Companion.`))});
 if(Math.min(...b.at)>=2)good.push(cl('Vyvážené atribúty – žiadna výrazná diera.','Balanced attributes – no big hole.'));
 if(r[4]>=8)good.push(cl('Pevnejšia: <b>8 HP</b> v štarte.','Sturdier: <b>8 HP</b> at the start.'));
 if(r[2]>=8)good.push(cl(`Rýchla: <b>MOB ${r[2]}</b>.`,`Fast: <b>MOB ${r[2]}</b>.`));
 if(r[2]<=4)bad.push(cl(`Pomalšia: <b>MOB ${r[2]}</b>.`,`Slower: <b>MOB ${r[2]}</b>.`));
 if(b.dv){if(b.dv==='D4')bad.push(cl('Divinum len <b>D4</b> – nízky základ pre Divinum mágiu (v príručke si over, ako DIV používajú tvoje karty).','Divinum only <b>D4</b> – a low base for Divinum magic (check in the handbook how your cards use DIV).'));
  else good.push(cl(`Divinum <b>${b.dv}</b>.`,`Divinum <b>${b.dv}</b>.`))}
 const cn=b.cards.join(' | ');
 [['Exceptional Endurance',1,'Výnimočná odolnosť (karta Exceptional Endurance).','Exceptional Endurance card – outstanding toughness.'],
  ['Limited Endurance',-1,'Obmedzená výdrž (karta Limited Endurance).','Limited Endurance card.'],
  ['Nimble Dodge',1,'Šikovný úhyb (karta Nimble Dodge).','Nimble Dodge card.'],
  ['Clumsy Dodge',-1,'Nemotorný úhyb (karta Clumsy Dodge).','Clumsy Dodge card.'],
  ['Inspiring Command',1,'Inšpirujúce velenie (karta Inspiring Command).','Inspiring Command card.'],
  ['Pitiful Command',-1,'Slabé velenie (karta Pitiful Command).','Pitiful Command card.'],
  ['Crucial Combat Insight',1,'Kľúčový bojový postreh (karta Crucial Combat Insight).','Crucial Combat Insight card.'],
  ['Bite (B13)',1,'Navyše útok Bite.','Extra Bite attack.']].forEach(([k,s,sk,en])=>{if(cn.includes(k))(s>0?good:bad).push(cl(sk,en))});
 if(b.brill>=2)good.push(cl(`Štart s <b>${b.brill} brill</b>.`,`Starts with <b>${b.brill} brill</b>.`));
 const dup=[...new Set([...r[7],...b.o.kw,...b.pr.kw].filter((k,i,a)=>a.indexOf(k)!==i))];
 if(dup.length)good.push(cl(`Kľúčové slovo sa opakuje (<b>${J(dup.map(k=>k+' ×'+b.kwc[k]))}</b>) – pri hodoch s ním dostaneš bonus za každý výskyt.`,`A keyword repeats (<b>${J(dup.map(k=>k+' ×'+b.kwc[k]))}</b>) – roll modifiers using it apply once per copy.`));
 let fit;
 if(AT.includes(pa.a)){const i=AT.indexOf(pa.a),v=b.at[i],base=v-1;
  fit=base>=3?cl(`Cesta <b>${esc(pa.n)}</b> dáva +1 do ${pa.a}, v ktorom je rasa už silná (3 → ${v}). Silná špecializácia.`,`Path <b>${esc(pa.n)}</b> gives +1 to ${pa.a}, where the race is already strong (3 → ${v}). A strong specialisation.`)
  :base===2?cl(`Cesta <b>${esc(pa.n)}</b> dáva +1 do ${pa.a} so solídnym základom rasy (2 → ${v}).`,`Path <b>${esc(pa.n)}</b> gives +1 to ${pa.a} on a solid racial base (2 → ${v}).`)
  :cl(`Cesta <b>${esc(pa.n)}</b> pracuje s ${pa.a}, v ktorom je rasa slabá (1 → ${v}) – cesta to len čiastočne dorovná.`,`Path <b>${esc(pa.n)}</b> works with ${pa.a}, where the race is weak (1 → ${v}) – the path only partly makes up for it.`)}
 else fit=cl(`Cesta <b>${esc(pa.n)}</b> zvyšuje Divinum (rasa ${r[3]} → ${b.dv||'—'}).`,`Path <b>${esc(pa.n)}</b> raises Divinum (race ${r[3]} → ${b.dv||'—'}).`);
 return{good,bad,fit}}
function analysisHTML(c){
 const b=build(c),r=b.r,pa=b.pa,A=analyse(c),X=ctx(c),arr=X.arr,ns=nextSug(arr);
 const baseA=b.at.map((v,i)=>v-(pa.a===AT[i]?1:0)),pDiv=pa.a==='DIV';
 /* 1) radar + dlaždice (radar = len 4 atribúty, stupnica 0–4) */
 const lab=AT.map((a,i)=>({t:a,n:String(b.at[i])}));
 let h=`<div class="advcard"><div class="advh2"><b>${cl('Profil postavy','Character profile')}</b><small>${cl('plná = výsledok · čiarkovaná = len rasa · stupnica 0–4','solid = result · dashed = race only · scale 0–4')}</small></div>`+
  `<div class="advrw">${radar(lab,[{v:baseA,cls:'rb'},{v:b.at,cls:'rv',dots:1}],AT.map((a,i)=>a+' '+b.at[i]).join(', '))}<div class="advks">`+
  tile('HP',r[4],'HP Limit ×'+r[5])+tile('MOB',r[2],'')+tile('DIV',b.dv||'—',b.dv?(pDiv?cl('rasa '+r[3]+' + cesta','race '+r[3]+' + path'):cl('z rasy','from race')):cl('podľa padlej','as fallen'))+tile('Brill',b.brill,'')+tile(cl('Slová','Words'),b.kwAll.length,cl('kľúčové slová','keywords'))+tile(cl('Karty','Cards'),b.cards.length,cl('akčné','action'))+
  `</div></div></div>`;
 /* 2) tabuľka atribútov + kocka DIV */
 const rowA=(k,r0,pl,tot)=>`<tr><th>${k}</th><td>${r0}</td><td>${pl?`<span class="advpl">+1</span>`:'·'}</td><td><b>${tot}</b></td><td class="advbar"><div><i style="width:${tot/4*100}%"></i></div></td></tr>`;
 const fv=AT.includes(pa.a)?Math.max(1,Math.min(3,baseA[AT.indexOf(pa.a)])):(r[3]==='D6'?3:2);
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Atribúty: odkiaľ sa berú','Attributes: where they come from')}</b></div><div class="advsc"><table class="advtb"><thead><tr><th></th><td>${cl('Rasa','Race')}</td><td>${cl('Cesta','Path')}</td><td>${cl('Spolu','Total')}</td><td></td></tr></thead><tbody>`+
  AT.map((a,i)=>rowA(a,baseA[i],pa.a===a,b.at[i])).join('')+`</tbody></table></div>`+
  `<div class="advdr"><span>DIV</span>${b.dv?diceG(r[3],b.dv):`<small>${cl('zostáva podľa padlej postavy','stays as the fallen Character’s')}</small>`}</div>`+
  `<p class="advfit">${stars(fv)} ${A.fit}</p></div>`;
 /* 3) porovnanie s ostatnými */
 const hp=RC.map(x=>x[4]),mb=RC.map(x=>x[2]),br=CCD.O.map(o=>o.brill);
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Ako si stojí oproti ostatným','How it compares')}</b><small>${cl('min–max naprieč rasami / pôvodmi','min–max across races / origins')}</small></div>`+
  meter(r[4],Math.min(...hp),Math.max(...hp),'HP')+meter(r[2],Math.min(...mb),Math.max(...mb),'MOB')+meter(b.brill,Math.min(...br),Math.max(...br),'Brill')+`</div>`;
 /* 4) silné a slabé */
 const li=(x,t)=>`<li class="${t}">${ic(t==='g'?'up':'down')}<span>${x}</span></li>`;
 h+=`<div class="advtwo"><div class="advcard g"><div class="advh2"><b>${cl('Silné stránky','Strengths')}</b></div><ul class="advl">${A.good.length?A.good.map(x=>li(x,'g')).join(''):li(cl('Nič výrazné – skôr priemerná postava.','Nothing stands out – fairly average.'),'g')}</ul></div>`+
  `<div class="advcard w"><div class="advh2"><b>${cl('Slabé stránky','Weaknesses')}</b></div><ul class="advl">${A.bad.length?A.bad.map(x=>li(x,'w')).join(''):li(cl('Žiadna výrazná slabina.','No notable weakness.'),'w')}</ul></div></div>`;
 /* 5) kľúčové slová */
 const seen={};[...r[7],...b.o.kw,...b.pr.kw].forEach(k=>seen[k]=(seen[k]||0)+1);
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Kľúčové slová','Keywords')}</b><small>${cl('zlatý obrys ×2 = opakuje sa, bonus pri hodoch platí za každý výskyt','gold outline ×2 = repeated, roll bonus applies per copy')}</small></div><div class="advch">`+
  Object.keys(seen).map(k=>`<i class="${seen[k]>1?'d':''}" title="${esc(kwD(k))}">${esc(k)}${seen[k]>1?' ×'+seen[k]:''}</i>`).join('')+`</div></div>`;
 /* 6) pokrytie oblastí postavou a spoločníkmi */
 const cs=compSug(c.pr,c.cm);
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Pokrytie oblastí','Area coverage')}</b><small>${cl('profesia · spoločník · chýba','profession · companion · missing')}</small></div><div class="advar">`+
  AR.map(a=>{const m=cs.mine.includes(a),k=cs.have.has(a);return areaPill(m?'m':k?'c':'x',m?'dot':k?'half':'no',arN(a),m?cl('profesia','profession'):k?cl('spoločník','companion'):cl('chýba','missing'))}).join('')+`</div>`+
  (cs.miss.length&&cs.list.length?`<p class="advfit">${cl('Chýbajúcu oblasť doplní','To fill the gap try')}: ${cs.list.map(x=>`<b>${esc(x.c.n)}</b> (${esc(x.c.p)}: ${x.cv.map(arS).join(', ')})`).join(', ')}.</p>`:'')+`</div>`;
 /* 7) družina */
 const pn=X.party?esc(X.party.nm):cl('bez družiny','no party');
 h+=`<div class="advcard"><div class="advh2"><b>${ic('folder')} ${cl('Družina','Party')}: ${pn} (${arr.length})</b></div>${partyTable(arr,X.me,ns)}`+
  (X.party?'':`<p class="advfit">${ic('info')} ${cl('Postava nie je v žiadnej družine – tabuľka ukazuje len ju. Družinu vyber nad záložkami.','This Character is in no Party – the table shows only them. Choose a Party above the tabs.')}</p>`)+`</div>`;
 /* 8) čo ďalej */
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Čo sa hodí ďalej','What fits next')}</b><small>${cl('pre ďalšiu postavu družiny','for the next Party Character')}</small></div>${recCards(ns)}`+
  `<p class="advfit">${cl('Pôvod a profesia musia byť odlišné od ostatných – použité pôvody','Origin and profession must differ – used origins')}: ${J(ns.usedO.map(i=>CCD.O[i].n))}; ${cl('profesie','professions')}: ${J([...new Set(arr.map(x=>x.pr))].map(i=>CCD.P[i].n))}.</p></div>`;
 return h+disc()}
const disc=()=>`<small class="advd">${cl('Orientačné – počíta z čísel v príručke (atribúty, HP, MOB, DIV, názvy kariet, stromy). Nie je to oficiálna rada a nepozná tvoj štýl hry.','Rough guide – computed from handbook numbers (attributes, HP, MOB, DIV, card names, trees). Not official advice, and it does not know your play style.')}</small>`;

/* ---------- ANALÝZA družiny ---------- */
function partyAnalysisHTML(arr){
 if(!arr.length)return `<div class="advcard"><p>${cl('Družina je prázdna. Pridaj postavu na záložke Postavy a tu uvidíš rozbor.','The Party is empty. Add a Character on the Characters tab and the breakdown will appear here.')}</p></div>`;
 const ns=nextSug(arr),n=arr.length,bs=ns.P.bs,chk=partyChecks(arr),issues=chk.filter(x=>x[0]==='warn').length;
 const avg=ns.P.tot.map(v=>v/n),col=k=>`hsl(${(k*67+25)%360},60%,42%)`;
 let h=`<div class="advcard"><div class="advh2"><b>${cl('Prehľad družiny','Party overview')}</b></div><div class="advks adv4">`+
  tile(cl('Postavy','Characters'),n,nPost(n))+tile(cl('Oblasti','Areas'),ns.P.cov.size+'/4',cl('pokryté','covered'))+tile(cl('Upozornenia','Warnings'),issues,issues?cl('treba riešiť','to resolve'):cl('všetko ok','all clear'))+`</div></div>`;
 /* radar: priemer družiny + každá postava */
 const series=[...bs.map((x,k)=>({v:x.at,cls:'rm',color:col(k)})),{v:avg,cls:'rv',dots:1}];
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Atribúty družiny','Party attributes')}</b><small>${cl('plná = priemer · čiary = jednotlivé postavy · stupnica 0–4','solid = average · lines = each Character · scale 0–4')}</small></div><div class="advrw">`+
  radar(AT.map((a,i)=>({t:a,n:avg[i].toFixed(1)})),series,AT.map((a,i)=>a+' '+avg[i].toFixed(1)).join(', '))+
  `<ul class="advlg">${arr.map((c,k)=>`<li><i style="background:${col(k)}"></i><span>${esc(cname(c))}<small>${esc(bs[k].r[0])} · ${esc(bs[k].pr.n)}</small></span></li>`).join('')}</ul></div></div>`;
 /* pokrytie oblastí – počet postáv */
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Pokrytie oblastí','Area coverage')}</b><small>${cl('koľko postáv oblasť pokrýva','how many Characters cover it')}</small></div>`+
  AR.map(a=>{const who=bs.map((x,k)=>areas(x.pr).includes(a)?cname(arr[k]):null).filter(Boolean);
   return `<div class="advm advmn ${who.length?'':'x'}"><span>${esc(arN(a))}</span><div class="advmt"><i style="width:${who.length/n*100}%"></i></div><b>${who.length}/${n}</b><small>${who.length?esc(who.join(', ')):cl('nikto','nobody')}</small></div>`}).join('')+`</div>`;
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Postavy a atribúty','Characters and attributes')}</b></div>${partyTable(arr,-1,ns)}</div>`;
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Kontrola družiny','Party check')}</b></div>${checksHTML(chk)}</div>`;
 h+=`<div class="advcard"><div class="advh2"><b>${cl('Koho pridať ďalej','Who to add next')}</b><small>${cl('profesia a rasa, ktoré doplnia družinu','a profession and race that complete the Party')}</small></div>${recCards(ns)}`+
  `<p class="advfit">${cl('Použité pôvody','Used origins')}: ${J(ns.usedO.map(i=>CCD.O[i].n))}; ${cl('profesie','professions')}: ${J([...new Set(arr.map(x=>x.pr))].map(i=>CCD.P[i].n))}.</p></div>`;
 return h+disc()}

/* ---------- stránka družiny (priečinok) ---------- */
const tabsHTML=(a,b,n)=>`<div class="advtabs" role="tablist"><button type="button" role="tab" class="advtab${n?'':' on'}" data-n="0" aria-selected="${!n}" onclick="advTab(0)">${a}</button><button type="button" role="tab" class="advtab${n?' on':''}" data-n="1" aria-selected="${!!n}" onclick="advTab(1)">${b}</button></div>`;
function partyPage(){
 const p=pOf(advPV),m=mem(p.id),n=window.advTabN|0;
 let h=`<div class="title" style="margin:6px 0 10px;font-size:1.1em"><small>${cl('DRUŽINA','PARTY')}</small>${esc(p.nm).toUpperCase()}</div>`+
  tabsHTML(ic('user')+' '+cl('Postavy','Characters'),ic('chart')+' '+cl('Analýza','Analysis'),n);
 let a=`<label class="advlb">${cl('Názov družiny','Party name')}</label><input class="advin" maxlength="40" value="${esc(p.nm)}" oninput="advRename(this.value)">`;
 if(m.length){a+=`<h2>${cl('Členovia','Members')} (${m.length})</h2>`;
  chars().forEach((c,i)=>{if(c.pid!==p.id)return;const b=build(c);
   a+=`<div class="advrow2"><button class="btn cd" style="flex:1" onclick="advOpenChar(${i})">${im(IMG.race[c.r])}<span class="cdt"><b>${esc(cname(c)).toUpperCase()}</b><small>${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})${psOk(c)?'':' · '+cl('chýba tajomstvo','secret missing')}</small></span></button><button class="btn advx" aria-label="${cl('Vyňať z družiny','Remove from Party')}" title="${cl('Vyňať z družiny','Remove from Party')}" onclick="advRm(${i})">${ic('no')}</button></div>`})}
 else a+=`<p class="n">${cl('Družina je zatiaľ prázdna.','This Party is empty so far.')}</p>`;
 a+=`<button class="btn pri" style="margin-top:12px" onclick="advNewIn(${p.id})">${ic('plus')} ${cl('Nová postava v družine','New Character in this Party')}</button>`;
 const oth=chars().map((c,i)=>[c,i]).filter(([c])=>c.pid!==p.id);
 if(oth.length)a+=`<details class="kwd"><summary>${cl('Pridať existujúcu postavu','Add an existing Character')} (${oth.length})</summary>`+oth.map(([c,i])=>{const b=build(c),po=pOf(c.pid);
  return `<button class="btn" onclick="advAdd(${i})">${esc(cname(c))}<small>${b.r[0]} · ${b.pr.n} (${b.pa.n})${po?' · '+cl('teraz v: ','now in: ')+esc(po.nm):' · '+cl('nezaradená','unassigned')}</small></button>`}).join('')+`</details>`;
 a+=`<button class="btn${advDelId===p.id?' pri':''}" style="margin-top:12px" onclick="advDelP()">${ic('no')} ${advDelId===p.id?cl('Naozaj zmazať družinu? (postavy zostanú)','Really delete the Party? (Characters stay)'):cl('Zmazať družinu','Delete Party')}</button>`;
 a+=`<div class="advrow" style="margin-top:12px"><button class="btn" style="margin:0" onclick="advHome()">${gi('l')} ${cl('Späť','Back')}</button></div>`;
 return h+`<div class="advpn" data-n="0"${n?' hidden':''}>${a}</div><div class="advpn" data-n="1"${n?'':' hidden'}>${partyAnalysisHTML(m)}</div>`}

/* ---------- vkladanie do krokov tvorby ---------- */
function inject(){
 const st=W.st;
 if(st===-1){injectHome();return}
 const title=CCR.querySelector('.title');if(!title)return;
 if(st===1){const a=CCR.querySelector('.title + p.n')||title;a.insertAdjacentHTML('afterend',partySel());return}
 if(st===7||st===8){const a=CCR.querySelector('div.n');if(a)a.insertAdjacentHTML('afterend',partySel());
  if(st===8&&advRT){const bk=CCR.querySelector('button[onclick="W.st=-1;ccR()"]');if(bk)bk.setAttribute('onclick','advBackP()')}
  return}
 if(st<2||st>5)return;
 let after=title.nextElementSibling;if(!(after&&after.classList.contains('n')))after=title;
 if(!hintsOn()){after.insertAdjacentHTML('afterend',`<div class="advo"><button class="advb" onclick="advTog()">${ic('bulb')} ${cl('Zapnúť hinty','Turn hints on')}</button></div>`);return}
 const inner=[null,null,hintRace,hintOrigin,hintProf,hintComp][st]();
 after.insertAdjacentHTML('afterend',`<div class="advp"><div class="advh"><b>${ic('bulb')} ${cl('HINT','HINT')}</b><button class="advb" onclick="advTog()">${cl('Vypnúť hinty','Turn hints off')}</button></div>${inner}<p class="advd">${cl('Orientačné rady z čísel v príručke – nie sú to oficiálne pravidlá.','Guidance based on handbook numbers – not official rules.')}</p></div>`);
 chips(st)}

/* ---------- napojenie na charcreator.js ---------- */
window.advTab=function(n){advTabN=n;document.querySelectorAll('.advtab').forEach(b=>{b.classList.toggle('on',+b.dataset.n===n);b.setAttribute('aria-selected',String(+b.dataset.n===n))});document.querySelectorAll('.advpn').forEach(p=>{p.hidden=+p.dataset.n!==n})};
const _ccR=ccR;
ccR=function(){
 if(W.st!==lastSt){lastSt=W.st;advTabN=0}
 if(W.st===9&&!pOf(advPV))W.st=-1;
 if(W.st===9){CCR.innerHTML=partyPage();return}
 _ccR.apply(this,arguments);
 try{inject()}catch(e){console.error('cc-advice',e)}};
const _ccBack=ccBack;
ccBack=function(){
 if(W.st===9){W.st=-1;advPV=null;ccR();return}
 if((W.st===8||W.st===1)&&advRT){advBackP();return}
 _ccBack.apply(this,arguments)};
const _ccHome=ccHome;
ccHome=function(){advRT=null;advPV=null;advNPOpen=false;parties();_ccHome.apply(this,arguments)};
const _ccSave=ccSave;
ccSave=function(){const n=chars().length,id=advRT;_ccSave.apply(this,arguments);
 if(chars().length>n){const c=chars()[chars().length-1];advRT=null;if(id&&c.pid===id&&pOf(id))advOpenParty(id)}};
const _sh=sumHTML;
sumHTML=function(c){const base=_sh(c);let a='';try{a=analysisHTML(c)}catch(e){console.error('cc-advice',e)}
 if(!a)return base;const n=window.advTabN|0;
 return tabsHTML(cl('Súhrn','Summary'),ic('chart')+' '+cl('Analýza','Analysis'),n)+`<div class="advpn" data-n="0"${n?' hidden':''}>${base}</div><div class="advpn" data-n="1"${n?'':' hidden'}>${a}</div>`};

(function(){const s=document.createElement('style');
 s.textContent=
 '.advi{width:1.05em;height:1.05em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.16em;flex:none}.advi.f{fill:currentColor}.advi .fl{fill:currentColor}.advi.w{color:#b3261e}'+
 '.advst{display:inline-flex;gap:1px;color:var(--gold,#b8892f);vertical-align:-.1em;margin-right:2px}.advst .advi{width:.95em;height:.95em;stroke-width:1.6}'+
 '.advp{border:1px solid var(--line);border-left:4px solid var(--gold,#b8892f);border-radius:12px;padding:10px 14px;margin:0 0 14px;background:var(--card);font-size:.92em;line-height:1.45}.advp p{margin:.45em 0}'+
 '.advh{display:flex;justify-content:space-between;align-items:center;gap:10px}.advh b{font-family:Cinzel,serif;letter-spacing:.08em;font-size:.9em}'+
 '.advb{font:inherit;font-size:.78em;padding:5px 11px;border-radius:20px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}.advo{text-align:right;margin:0 0 10px}'+
 '.chips i.adv{background:transparent;border:1px solid currentColor;opacity:.92}.chips i.adv.w{border-style:dashed}.chips i.adv .advi{width:.95em;height:.95em}'+
 '.advtabs{display:flex;gap:6px;margin:6px 0 14px;padding:4px;border:1px solid var(--line);border-radius:14px;background:var(--card)}.advtab{flex:1;font:inherit;font-family:Cinzel,serif;letter-spacing:.06em;font-size:.82em;padding:10px 8px;border:0;border-radius:10px;background:transparent;color:var(--ink);cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}.advtab.on{background:var(--gold,#b8892f);color:#fff;box-shadow:0 1px 4px rgba(0,0,0,.25)}'+
 '.advcard{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 12px;background:var(--card)}.advcard.g{border-left:4px solid #4a8a4a}.advcard.w{border-left:4px solid #b3261e}'+
 '.advh2{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:8px}.advh2 b{font-family:Cinzel,serif;letter-spacing:.06em;font-size:.88em}.advh2 small{opacity:.7;font-size:.75em}'+
 '.advrw{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:center}.advr{width:min(100%,290px);flex:1 1 230px;color:var(--ink)}'+
 '.advr .rg{fill:none;stroke:var(--line);stroke-width:1}.advr .rb{fill:none;stroke:currentColor;stroke-width:1.5;stroke-dasharray:4 3;opacity:.6}.advr .rv{fill:var(--gold,#b8892f);fill-opacity:.36;stroke:var(--gold,#b8892f);stroke-width:2}.advr .rm{fill:none;stroke-width:1.5;opacity:.85}.advr .rd{fill:var(--gold,#b8892f)}.advr .rl{font-family:Cinzel,serif;font-size:12px;fill:currentColor}.advr .rn{font-weight:700;fill:var(--gold,#b8892f)}.advr .rt{font-size:8px;fill:currentColor;opacity:.5}'+
 '.advks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;flex:1 1 200px}.advks.adv4{flex-basis:100%}.advk{border:1px solid var(--line);border-radius:12px;padding:8px 6px;text-align:center}.advk small{display:block;font-family:Cinzel,serif;font-size:.62em;letter-spacing:.1em;opacity:.7}.advk b{display:block;font-size:1.5em;line-height:1.1}.advk em{display:block;font-style:normal;font-size:.62em;opacity:.7}'+
 '.advsc{overflow-x:auto}.advtb{width:100%;border-collapse:collapse;font-size:.92em}.advtb th,.advtb td{padding:6px;text-align:center;border-bottom:1px solid var(--line)}.advtb th{text-align:left;font-family:Cinzel,serif;font-size:.85em}.advtb th small{display:block;font-family:inherit;opacity:.7;font-size:.75em;font-weight:400}.advtb thead td,.advtb thead th{font-size:.72em;opacity:.75;letter-spacing:.05em}'+
 '.advbar{width:34%}.advbar div,.advmt{height:9px;border-radius:6px;background:var(--line);overflow:hidden}.advbar i,.advmt i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,color-mix(in srgb,var(--gold,#b8892f) 55%,transparent),var(--gold,#b8892f))}.advpl{display:inline-block;padding:1px 7px;border-radius:20px;background:var(--gold,#b8892f);color:#fff;font-size:.8em}'+
 '.advdr{display:flex;align-items:center;gap:10px;margin-top:10px}.advdr>span{font-family:Cinzel,serif;font-size:.85em;width:34px}.advdice{display:flex;gap:6px;flex:1}.advdice span{flex:1;text-align:center;padding:6px 0;border:1px solid var(--line);border-radius:8px;font-size:.78em;opacity:.65}.advdice span.rb{border:1px dashed currentColor;opacity:.9}.advdice span.on{background:var(--gold,#b8892f);color:#fff;border-color:var(--gold,#b8892f);opacity:1;font-weight:700}'+
 '.advfit{margin:10px 0 0;font-size:.9em;line-height:1.45}'+
 '.advm{display:grid;grid-template-columns:48px 1fr 28px 40px;gap:8px;align-items:center;margin:6px 0;font-size:.9em}.advm span{font-family:Cinzel,serif;font-size:.8em}.advm small{opacity:.6;font-size:.72em;text-align:right}.advm b{text-align:center}'+
 '.advmn{grid-template-columns:minmax(80px,1.1fr) 1.3fr 34px;row-gap:2px}.advmn small{grid-column:1/-1;text-align:left;font-size:.75em}.advmn.x .advmt i{background:#b3261e}'+
 '.advtwo{display:grid;grid-template-columns:1fr}@media(min-width:700px){.advtwo{grid-template-columns:1fr 1fr;gap:12px}}'+
 '.advl{list-style:none;margin:0;padding:0}.advl li{margin:0 0 .5em;display:flex;gap:8px;align-items:flex-start;font-size:.92em;line-height:1.4}.advl li .advi{margin-top:.2em}.advl li.g .advi{color:#4a8a4a}.advl li.w .advi{color:#b3261e}.advl li.i .advi{color:var(--gold,#b8892f)}'+
 '.advch{display:flex;flex-wrap:wrap;gap:6px}.advch i{font-style:normal;font-size:.8em;padding:4px 10px;border-radius:20px;background:var(--line);border:1px solid transparent}.advch i.d{background:transparent;border:1px solid var(--gold,#b8892f)}'+
 '.advar{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}@media(min-width:700px){.advar{grid-template-columns:repeat(4,1fr)}}'+
 '.advp2{border-radius:12px;padding:10px 8px;text-align:center;border:1px solid var(--line)}.advp2 .advi{width:1.3em;height:1.3em}.advp2 span{display:block;font-size:.78em;line-height:1.25;margin:3px 0}.advp2 em{font-style:normal;font-size:.68em;opacity:.75;font-family:Cinzel,serif;letter-spacing:.06em}'+
 '.advp2.m{background:color-mix(in srgb,var(--gold,#b8892f) 30%,transparent);border-color:var(--gold,#b8892f)}.advp2.m .advi{fill:currentColor}.advp2.c{background:color-mix(in srgb,var(--gold,#b8892f) 12%,transparent)}.advp2.x{border:1px dashed #b3261e;color:#b3261e}'+
 '.advpt{font-size:.82em;table-layout:fixed}.advpt th,.advpt td{padding:5px 2px}.advpt th:first-child{width:27%;overflow:hidden;text-overflow:ellipsis}.advpt thead th{text-align:center;font-size:.7em}.advpt thead th:first-child{text-align:left}.advpt .advi{width:.95em;height:.95em}'+
 '.advpt td.advhm{background:color-mix(in srgb,var(--gold,#b8892f) var(--v),transparent);font-weight:700}.advpt tr.me th{box-shadow:inset 3px 0 var(--gold,#b8892f)}.advpt tr.sum td,.advpt tr.sum th{font-weight:700;border-top:2px solid var(--line)}.advpt td.bad{color:#b3261e}.advpt td.ok{color:#4a8a4a}'+
 '.advrc{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}@media(min-width:700px){.advrc{grid-template-columns:repeat(3,1fr)}}.advrk{border:1px solid var(--line);border-radius:12px;padding:10px}.advrk b{font-family:Cinzel,serif;display:block}.advrk small{display:block;opacity:.75;margin-bottom:4px}.advrk em{display:block;font-style:normal;font-size:.8em;margin-top:4px;opacity:.9}.advrk.r{border-style:dashed}'+
 '.advlg{list-style:none;margin:0;padding:0;flex:1 1 160px;display:grid;gap:6px}.advlg li{display:flex;gap:8px;align-items:center;font-size:.88em}.advlg i{width:14px;height:14px;border-radius:4px;flex:none}.advlg small{display:block;opacity:.7;font-size:.78em}'+
 '.advfo{display:flex;align-items:center;gap:12px;text-align:left}.advfi{width:44px;height:44px;border-radius:12px;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;flex:none;background:color-mix(in srgb,var(--gold,#b8892f) 14%,transparent)}.advfi .advi{width:24px;height:24px}'+
 '.advin,.advsel{width:100%;box-sizing:border-box;padding:12px;font:inherit;font-size:1em;margin:0 0 8px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px}.advlb{display:block;font-family:Cinzel,serif;font-size:.72em;letter-spacing:.1em;opacity:.75;margin:6px 0 4px}'+
 '.advrow{display:flex;gap:10px}.advrow .btn{flex:1;margin:0;text-align:center}.advrow2{display:flex;gap:8px}.advx{width:56px;text-align:center;display:flex;align-items:center;justify-content:center}.advps{padding:10px 14px}.advps select{margin:0}'+
 '.advd{display:block;opacity:.75;font-size:.8em;margin:6px 0 14px}.advp .advd{margin:8px 0 0;font-size:.82em}';
 document.head.appendChild(s)})();
})();
