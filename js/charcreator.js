/* ===== TVORBA POSTAVY (Player's Handbook, kap. 2–7) ===== */
const AT=['STR','AGI','INT','CHA'],LAD=['D4','D6','D8','D10','D12','D12+D4','D20'];
const BC=['Bash (B00)','Shoot (B15)'];
const RC=[
['Alf',[1,2,3,2],6,'D4',6,5,['Bash (B00)','Limited Endurance (B03)','Dodge (B04)','Crucial Combat Insight (B08)','Command (B10)','Shoot (B15)'],['Elder','Subterranean'],'vyššie INT, nižšie STR'],
['Blank',[2,2,2,2],6,'D6',6,5,['Bash (B00)','Endurance (B01)','Clumsy Dodge (B06)','Combat Insight (B07)','Command (B10)','Shoot (B15)'],['Large'],'všetko priemerné, vyššia DIV (D6)'],
['Bolgrim',[3,1,2,2],6,'D4',8,4,['Bash (B00)','Exceptional Endurance (B02)','Clumsy Dodge (B06)','Combat Insight (B07)','Command (B10)','Shoot (B15)'],['Wild','Large'],'vysoká STR, nízka AGI, 8 HP'],
['Dwerg',[3,2,2,1],4,'D4',8,4,['Bash (B00)','Exceptional Endurance (B02)','Dodge (B04)','Combat Insight (B07)','Pitiful Command (B12)','Shoot (B15)'],['Small','Subterranean'],'vysoká STR, nízke CHA, 8 HP, MOB 4'],
['Fayling',[1,3,1,3],6,'D6',6,5,['Bash (B00)','Limited Endurance (B03)','Nimble Dodge (B05)','Combat Insight (B07)','Command (B10)','Shoot (B15)'],['Small'],'veľmi vysoká AGI a CHA, DIV D6'],
['Human',null,6,'D4',6,5,['Bash (B00)','Endurance (B01)','Dodge (B04)','Combat Insight (B07)','Command (B10)','Shoot (B15)'],['Human'],'vlastné rozdelenie atribútov 1/2/2/3 + bonusový Skill'],
['Shrewick',[2,3,2,1],8,'D4',6,5,['Bash (B00)','Bite (B13)','Endurance (B01)','Nimble Dodge (B05)','Combat Insight (B07)','Pitiful Command (B12)','Shoot (B15)'],['Small','Outlandish'],'veľmi vysoká AGI, MOB 8, útok Bite, nízke CHA'],
['Algrim',null,6,'D4',6,5,['Bash (B00)','Limited Endurance (B03)','Clumsy Dodge (B06)','Crucial Combat Insight (B08)','Inspiring Command (B11)','Shoot (B15)'],['Outlandish'],'vysoké CHA, STR a AGI si rozdelíš (2/1)']];
const W0=()=>({st:0,r:null,hv:[1,2,2,3],ag:0,o:null,pr:null,pa:null,cm:[],nm:'',mode:0,ch:0,df:0,ps:null,pn:'',solo:0,pt:null,ha:null});
let W=W0();
const CCR=$('ccb');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
function ccHome(){S.chars=S.chars||[];W=W0();W.st=-1;show('cc');ccR()}
function ccBack(){if(W.st===8||W.st===1){W.st=-1;ccR()}else if(W.st>1){W.st--;ccR()}else show('home')}
function ccGo(d){W.st+=d;W.sv=0;W.pk=0;ccR();scrollTo(0,0)}
function ccSet(k,v,rr){W[k]=v;if(rr!==false)ccR()}
function ccTog(i){const x=W.cm.indexOf(i);if(x>=0)W.cm.splice(x,1);else if(W.cm.length<2)W.cm.push(i);else toast('Maximum sú 2 spoločníci');if(W.pt!=null&&!W.cm.includes(W.pt))W.pt=null;ccR()}
function ccPR(k,n){W[k]=rnd(n);if(k==='pr')W.pa=null;ccR()}
function ccRC(){const f=CCD.C.map((_,i)=>i).filter(i=>!W.cm.includes(i));if(W.cm.length>1)toast('Maximum sú 2 spoločníci');else ccTog(f[rnd(f.length)])}
function hvSet(i,v){W.hv[i]=+v;ccR()}
function hvOk(){return [...W.hv].sort().join()==='1,2,2,3'}
function nav(ok,last){return `<div style="display:flex;gap:10px;margin-top:18px"><button class="btn" style="margin:0" onclick="ccBack()">${gi('l')} Späť</button>${last?'':`<button class="btn pri" style="margin:0" ${ok?'':'disabled'} onclick="ccGo(1)">Ďalej ${gi('r')}</button>`}</div>`}
function opt(sel,onc,t,sm){return `<button class="btn${sel?' pri':''}" onclick="${onc}">${esc(t)}${sm?`<small>${esc(sm)}</small>`:''}</button>`}
function dice(k,n,l){return `<button class="btn ic" onclick="ccPR('${k}',${n})">${mi('d12')}<span>${l}</span><small>Náhodný výber</small></button>`}
function pathAttr(p){return p.a==='DIV'?'zvýši DIV':'+1 '+p.a}
function build(c){
 const r=RC[c.r],o=CCD.O[c.o],pr=CCD.P[c.pr],pa=pr.paths[c.pa];
 let at=r[1]?[...r[1]]:c.r===5?[...c.hv]:(c.ag?[1,2,2,3]:[2,1,2,3]);
 if(AT.includes(pa.a))at[AT.indexOf(pa.a)]++;
 let dv=r[3];if(pa.a==='DIV')dv=LAD[Math.min(LAD.indexOf(dv)+1,LAD.length-1)];
 if(c.mode===2)dv=null;
 const kwAll=[...r[7],...o.kw,...pr.kw],kwc={};kwAll.forEach(k=>{kwc[k]=(kwc[k]||0)+1});
 const kw=Object.keys(kwc);
 return{r,o,pr,pa,at,dv,kw,kwAll,kwc,hp:r[4],hpl:r[5],cards:[...r[6],`${pa.card} (${pa.cid})`],
  items:[o.item,pa.item,'Club / Staff Sling'],brill:c.mode===2?0:o.brill,adv:c.mode?c.ch+c.df:0,skill:c.r===5}}
function sumLines(c){
 const b=build(c),cp=c.cm.map(i=>CCD.C[i]),L=[];
 const sec=(t,a)=>L.push([t,a]);
 sec('Zostav dosku (Character board)',[
  `Token rasy: <b>${b.r[0]}</b> · token pôvodu: <b>${b.o.n}</b> · token profesie: <b>${b.pr.n}</b> (strana A/B dole)`,
  `Atribúty: ${AT.map((a,i)=>`<b>${a} ${b.at[i]}</b>`).join(' · ')}`,
  `MOB: <b>${b.r[2]}</b> · DIV: <b>${b.dv||'zachovaj Divinum token padlej postavy (neupravuj)'}</b>${b.pa.a==='DIV'&&b.dv?' (rasa '+b.r[3]+', cesta ho zvýšila)':''}`,
  `HP track: marker na políčko <b>${b.hp}</b>, všetky vyššie políčka vyplň žetónmi HP Limit (<b>${b.hpl}×</b>)`,
  ...(b.skill?['Skill slot: ľubovoľný dostupný <b>Skill token</b> alebo náhodný']:[])]);
 sec('Vrecko (Pouch)',[
  `Akčné karty: ${b.cards.map(x=>`<b>${esc(x)}</b>`).join(', ')}`,
  `Item tokeny: ${b.items.map(x=>`<b>${esc(x)}</b>`).join(', ')}`,
  `Brill: <b>${b.brill}</b>`,
  '8 Effect tokenov vo farbe tvojho vrecka']);
 sec('Exp track a postup',[
  'Exp track: 12 Advancement tokenov (okrem troch šedých spodných políčok 0, 1, 2); marker na 0 (tealový Exp marker)',
  b.adv?`Odober z dosky <b>${b.adv}</b> Advancement tokenov a aplikuj <b>${b.adv}</b> Advancementov podľa štandardných pravidiel (kap. 9). Pripoj sa k ostatným na začiatku ich ďalšej Camp Phase.`:'Nová postava začína bez Advancementov.',
  ...(c.mode===2?['Padlá postava: ponechaj si jej Divinum token, DIV nemeň a brill nezískavaš.']:[]),
  ...(c.mode&&c.df===7?['Personal Secret preskoč (Expert Adventure).']:['Personal Secret: vrecko s tokenmi 1–8, ťahaj náhodný (text si prečítaj až keď príde na rad v dobrodružstve, kap. 10).'])]);
 sec('Záverečné úpravy (Setup Step 3/4)',[
  'Portrait token na dosku, model postavy s farebným krúžkom podľa vrecka',
  `Advancement card profesie ${b.pr.n} + dve sady Help cards (Icon Glossary / Combat, Fate & Basic Actions / Terror Effects)`,
  ...cp.map(x=>`Spoločník <b>${x.n}</b>${x.r?` (${x.r}, ${x.p})`:' (zviera)'}: Camp card <b>${x.c}</b> do G slotu Camp Sheet, Companion card <b>${x.o}</b> postave, HP Dial nastav na štartovné HP`),
  ...(cp.length?['Jeden humanoidný spoločník sa stane Partnerom, ak hráš sólo (musí byť aspoň jeden).']:['Bez spoločníkov – ak hráš sólo, vyber aspoň jedného humanoidného (Partner).'])]);
 return[L,b]}
function sumHTML(c){const[L,b]=sumLines(c);
 return L.map(([t,a])=>`<h2>${t}</h2><ul class="ck">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`).join('')+
 `<details class="kwd"><summary>Kľúčové slová (${b.kw.length})</summary>${b.kw.map(k=>`<p><b>${esc(k)}</b>${b.kwc[k]>1?' ×'+b.kwc[k]:''} – ${esc(CCD.KW[k]||'')}</p>`).join('')}</details>`}
function ccSave(){if(!ptOk(W)){toast('Najprv vyber Partnera');W.st=5;ccR();return}if(!psOk(W)){toast('Najprv priraď Personal Secret');W.st=6;ccR();return}const c=JSON.parse(JSON.stringify(W));delete c.sv;delete c.pk;delete c.vi;c.id=Date.now();c.nm=(W.nm||'').trim()||build(W).pa.n+' '+RC[W.r][0];c.st=0;S.chars.push(c);save();toast('Postava uložená');W.st=-1;ccR()}
function ccOpen(i){W=JSON.parse(JSON.stringify(S.chars[i]));W.vi=i;W.st=8;W.sv=0;W.pk=0;ccR()}
function ccDel(i){if(W.dl!==i){W.dl=i;ccR();clearTimeout(ccDel.t);ccDel.t=setTimeout(()=>{W.dl=null;if(W.st===-1)ccR()},3000);return}clearTimeout(ccDel.t);S.chars.splice(i,1);save();W=W0();W.st=-1;ccR();toast('Postava zmazaná')}
function ccCopy(){const[L]=sumLines(W);const t=(W.nm?W.nm+'\n':'')+L.map(([h,a])=>h+'\n'+a.map(x=>'- '+x.replace(/<[^>]+>/g,'')).join('\n')).join('\n\n');(navigator.clipboard?navigator.clipboard.writeText(t).then(()=>toast('Skopírované')):Promise.reject()).catch(()=>toast('Kopírovanie nie je dostupné'))}
function ccR(){
 const st=W.st,h=[];const hd=(n,t,s)=>h.push(`<div class="title" style="margin:6px 0 18px;font-size:1.1em"><small>KROK ${n}/6</small>${t}</div>${s?`<p class="n">${s}</p>`:''}`);
 if(st===-1){
  h.push(`<div class="title"><small>LANDS OF EVERSHADE</small>TVORBA POSTAVY</div><button class="btn pri ic" onclick="W=W0();ccGo(1)">${mi('char')}<span>NOVÁ POSTAVA</span><small>Rasa → pôvod → profesia a cesta → spoločníci</small></button>`);
  if(S.chars.length){h.push('<h2>Uložené postavy</h2>');S.chars.forEach((c,i)=>{const b=build(c);h.push(`<div style="display:flex;gap:8px"><button class="btn" style="flex:1" onclick="ccOpen(${i})">${esc(c.nm).toUpperCase()}<small>${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})</small></button><button class="btn${W.dl===i?' pri':''}" style="width:${W.dl===i?'110':'56'}px;text-align:center" onclick="ccDel(${i})">${W.dl===i?'Zmazať?':gi('x')}</button></div>`)})}
 }else if(st===1){
  hd(1,'TYP POSTAVY','Určuje počet Advancementov a či je potrebný nový Divinum.');
  [['Úplne nová postava','Štart novej hry'],['Nová postava do rozohranej hry','Odstránia sa Advancement tokeny podľa dokončených kapitol'],['Náhrada padlej postavy','Divinum token zostáva, DIV sa nemení, bez brill']].forEach((m,i)=>h.push(opt(W.mode===i,`ccSet('mode',${i})`,m[0],m[1])));
  if(W.mode){h.push(`<h2>Dokončené kapitoly</h2><div style="display:flex;gap:8px;align-items:center"><button class="btn" style="width:56px;margin:0" onclick="ccSet('ch',Math.max(0,W.ch-1))">−</button><div class="num" style="flex:1;justify-content:center;margin:0">${W.ch}</div><button class="btn" style="width:56px;margin:0" onclick="ccSet('ch',W.ch+1)">+</button></div><h2>Obtiažnosť dobrodružstva</h2>`);[['Standard',0],['Advanced (+4)',4],['Expert (+7)',7]].forEach(d=>h.push(opt(W.df===d[1],`ccSet('df',${d[1]})`,d[0])));h.push(`<p class="n">Spolu Advancementov: <b>${W.ch+W.df}</b></p>`)}
  h.push(nav(1));
 }else if(st===2){
  hd(2,'RASA');h.push(dice('r',8,'KOCKA D8'));
  RC.forEach((r,i)=>h.push(opt(W.r===i,`ccSet('r',${i})`,r[0],r[8])));
  if(W.r===5){h.push('<h2>Rozdeľ atribúty 1, 2, 2, 3</h2>');AT.forEach((a,i)=>h.push(`<div style="display:flex;align-items:center;gap:10px;margin:0 0 8px"><b style="width:50px;font-family:Cinzel,serif">${a}</b><select onchange="hvSet(${i},this.value)" style="font-size:1em;padding:8px;flex:1">${[1,2,3].map(v=>`<option${W.hv[i]===v?' selected':''}>${v}</option>`).join('')}</select></div>`));if(!hvOk())h.push('<p class="n">Použi presne hodnoty 1, 2, 2 a 3.</p>')}
  if(W.r===7){h.push('<h2>Ktorý atribút dostane 2?</h2>');h.push(opt(!W.ag,"ccSet('ag',0)",'STR 2 · AGI 1'),opt(W.ag,"ccSet('ag',1)",'STR 1 · AGI 2'))}
  h.push(nav(W.r!==null&&(W.r!==5||hvOk())));
 }else if(st===3){
  hd(3,'PÔVOD (Early Years)','Pôvod musí byť odlišný od pôvodov ostatných postáv.');h.push(dice('o',22,'KOCKA 2D10'));
  CCD.O.forEach((o,i)=>h.push(opt(W.o===i,`ccSet('o',${i})`,o.n,o.kw.join(' · ')+' | '+o.item+(o.brill?' + '+o.brill+' brill':''))));
  h.push(nav(W.o!==null));
 }else if(st===4){
  hd(4,'PROFESIA A CESTA','Profesia musí byť odlišná od profesií ostatných postáv.');h.push(dice('pr',12,'KOCKA D12'));
  CCD.P.forEach((p,i)=>h.push(opt(W.pr===i,`ccSet('pr',${i});W.pa=null;ccR()`,p.n,p.kw.join(' · ')+' | stromy: '+p.tr)));
  if(W.pr!==null){h.push('<h2>Cesta</h2>');CCD.P[W.pr].paths.forEach((p,i)=>h.push(opt(W.pa===i,`ccSet('pa',${i})`,p.n+' ('+pathAttr(p)+')',p.d)))}
  h.push(nav(W.pa!==null));
 }else if(st===5){
  hd(5,'SPOLOČNÍCI','Až 2 spoločníci. Ak máš len jednu plnohodnotnú postavu, musíš vybrať aspoň jedného humanoidného (Partner).');
  h.push(`<button class="btn" onclick="W.cm=[];ccR()">Bez spoločníkov</button>`);
  h.push(`<button class="btn ic" onclick="ccRC()">${mi('d12')}<span>Náhodný spoločník</span><small>Pridá náhodného (max. 2)</small></button>`);
  CCD.C.forEach((c,i)=>h.push(opt(W.cm.includes(i),`ccTog(${i})`,c.n,c.pet?'Zviera':c.r+' · '+c.p)));
  h.push(nav(1));
 }else if(st===6){
  hd(6,'SÚHRN');const b=build(W);
  h.push(`<input id="nm" placeholder="Meno postavy" value="${esc(W.nm)}" oninput="W.nm=this.value" style="width:100%;padding:12px;font-size:1em;margin-bottom:6px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px"><div class="n">${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})</div>`,sumHTML(W));
  h.push(`<button class="btn pri" style="margin-top:14px" onclick="ccSave()">ULOŽIŤ POSTAVU</button><button class="btn" onclick="ccCopy()">KOPÍROVAŤ AKO TEXT</button>`,nav(1,1));
 }else if(st===7){
  const b=build(W);h.push(`<div class="title" style="margin:6px 0 10px;font-size:1.1em"><small>ULOŽENÁ POSTAVA</small>${esc(W.nm).toUpperCase()}</div><div class="n">${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})</div>`,sumHTML(W),`<button class="btn" onclick="ccCopy()">KOPÍROVAŤ AKO TEXT</button><button class="btn" onclick="W.st=-1;ccR()">${gi('l')} Späť</button>`);
 }
 CCR.innerHTML=h.join('')}


/* ===== CC upgrade: SK/EN + obrázky z Player's Handbooku ===== */
const cl=(s,e)=>S.lang==='en'?e:s;
const KWS={'Arcana':'Vyznáš sa v teórii o Divinume a rôznych formách mágie.','Cityborn':'Sebavedomo a ulične zbehlo sa pohybuješ rozľahlými mestami bez zbytočnej pozornosti.','Investigation':'Máločo unikne tvojmu bystrému oku a ešte bystrejším zmyslom.','Intimidation':'Jazvy z tvojej kariéry rozprávajú príbeh – a ten znie „nehnevaj ma“.','Medicine':'Vieš liečiť väčšinu chorôb a zašiť aj ťažko doráňanú ranu.','Outlandish':'Pochádzaš z veľmi ďaleka a je to na tebe vidieť. Niektorých to znervózni, ale môže to byť aj výhoda.','Athletics':'Tvoje vycvičené telo zvládne neuveriteľné kúsky.','Leadership':'Ľudia ťa prirodzene nasledujú.','Pathfinding':'Aj v najtemnejších a najnehostinnejších kútoch Evershade nájdeš bezpečnú cestu.','Vigilance':'Divé zvieratá aj banditi, ktorí ťa chceli prepadnúť, zistili, že nikdy nepustíš stráž.','Wild':'Umenie prežiť osamote v rozľahlej divočine pre teba nie je tajomstvom.','Alchemy':'Vyznáš sa v elixíroch a mnohých druhoch ingrediencií.','Clergy':'Modlitby, zaklínadlá a zvyky tvojho boha poznáš naspamäť.','Deception':'Vieš predstierať, že si hocikto, a ľahko zapadneš do akejkoľvek skupiny.','Drysea':'Poznáš suché panvy púšťových morských dnových kotlín.','Fadelands':'Videl si pravú, divokú moc Zlomeného slnka. Vieš prežiť v tých najtvrdších podmienkach.','Stealth':'Naučil si sa byť tichý a neviditeľný, keď treba.','Animal Handling':'Vyznáš sa v tvoroch všetkých druhov: od malých domácich zvierat cez herné zvieratá a ťažné zvieratá až po bežné šelmy.','Rural':'Veľa vieš o každodennom živote a práci v malých dedinách tejto krajiny.','Artistry':'Tvoje ruky poznajú tvrdú prácu a majstrovstvo v mnohých remeslách.','Engineering':'Rozumieš zložitým strojom, architektúre a výpočtom.','Resilience':'Tvoja odolnosť sa mnohokrát ukázala ako kľúčová – nikdy sa nevzdáš a si húževnatý nad mieru.','Sleight of Hand':'Zámky, stráže ani magické ochrany ťa nezastavia pri ceste za vytúženými predmetmi.','Subterranean':'Si expert na orientáciu v podzemných oblastiach.','Diplomacy':'Ťažké rokovania sú tvoj každodenný chlebík.','Midlands':'Narodil si sa a vyrástol v Midlands, najľudnatejšom regióne Evershade.','Noble':'Dobre poznáš život a zvyky vyšších vrstiev.','Lore':'Uchovávanie vedomostí je tvoja posvätná povinnosť. Ich využitie pre tvoju vec je výhodou navyše.','Charm':'Uváženými slovami a gestami vieš otvoriť ľudí tak, ako zlodej otvára zámky.','Forlorn Sea':'Veľakrát si prekonal veľkú slanú priepasť na prehnitých lodiach takmer v úplnej tme.','Rimlands':'Vynikáš v orientácii na hraniciach bezpečného útočiska Luady.','Survival':'Nájsť jedlo a prístrešok tam, kde nie sú na dohľad, je pre teba hračka.','Performer':'Od obľúbených piesní a akrobatických kúskov po smutné príbehy – vieš zabaviť dav alebo pritiahnuť pozornosť.','Heart':'Vyznáš sa v divokých a nebezpečných končinách Heartlands.'};
const REN=['higher INT, lower STR','all average, higher DIV (D6)','high STR, low AGI, 8 HP','high STR, low CHA, 8 HP, MOB 4','very high AGI and CHA, DIV D6','custom 1/2/2/3 attribute split + bonus Skill','very high AGI, MOB 8, Bite attack, low CHA','high CHA, split STR and AGI (2/1)'];
const TRW=[['Close Combat','Boj nablízko'],['Marksmanship','Streľba'],['Support Magic','Podporná mágia'],['Thiefcraft','Zlodejské remeslo'],['Subterfuge','Úskoky'],['Scholarship','Učenosť'],['Nature','Príroda'],['Battle Magic','Bojová mágia'],['Warfare','Vojnové umenie']];
const trS=s=>S.lang==='en'?s:TRW.reduce((a,[e,k])=>a.replace(e,k),s).replace(/ and /g,' a ');
const pathD=p=>S.lang==='en'?p.d:(PDS[p.n]||p.d);
/* ===== Lore (flavor text): rozbaľovacie „Prečítaj si viac“ pod kartami (js/data/cc-lore.js) ===== */
const LO={};
const loreT=(k,n)=>{const e=(typeof LORE!=='undefined'&&LORE[k]||{})[n];return e?e[S.lang==='en'?1:0]:''};
function lore(k,n,ti){const t=loreT(k,n);if(!t)return '';const key=(ti?'s:':'')+k+':'+n;
 return `<details class="lore${ti?' lsum':''}"${LO[key]?' open':''} ontoggle="LO['${key}']=this.open"><summary>${ti?esc(n):cl('Lore · Prečítaj si viac','Lore · Read more')}</summary>${t.split(/\n\n/).map(p=>`<p>${esc(p)}</p>`).join('')}</details>`}
const cardL=(k,n,...a)=>card(...a)+lore(k,n);
function loreBlock(c){const b=build(c),it=[['race',b.r[0]],['origin',b.o.n],['prof',b.pr.n],...c.cm.map(i=>['comp',CCD.C[i].n])].filter(([k,n])=>loreT(k,n));
 return it.length?`<h2>${cl('Lore tvojej postavy','Your Character’s lore')}</h2>`+it.map(([k,n])=>lore(k,n,1)).join(''):''}
const kwD=k=>S.lang==='en'?(CCD.KW[k]||''):(KWS[k]||CCD.KW[k]||'');
const TT={'Najprv vyber Partnera':'Choose a Partner first','Najprv priraď Personal Secret':'Assign a Personal Secret first','Postava uložená':'Character saved','Postava zmazaná':'Character deleted','Skopírované':'Copied','Kopírovanie nie je dostupné':'Copy unavailable','Maximum sú 2 spoločníci':'Maximum is 2 companions'};
const _toast=toast;toast=function(m){return _toast(S.lang==='en'&&TT[m]?TT[m]:m)};
const _sl=setLang;setLang=function(l){_sl(l);if($('cc').classList.contains('on'))ccR();if($('rl').classList.contains('on')&&window.rlTr)rlTr()};
(function(){const s=document.createElement('style');s.textContent='.cd{display:flex;gap:12px;align-items:center;padding:10px 12px}.cd img{width:84px;height:84px;object-fit:cover;object-position:top;border-radius:10px;flex:none;background:#e9dfc8;border:1px solid var(--line)}.cd img.ct{object-fit:contain;padding:4px}.cdt{flex:1;min-width:0}.cdt b{font-size:1.05em}.chips{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.chips i{font-style:normal;font-family:Cinzel,serif;font-size:.62em;letter-spacing:.04em;padding:3px 7px;border-radius:20px;background:var(--line);color:var(--ink)}.cd.pri .chips i{background:rgba(255,255,255,.25);color:inherit}.gal{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px}.gal img{height:96px;width:96px;object-fit:cover;object-position:top;border-radius:10px;border:1px solid var(--line);flex:none;background:#e9dfc8}.gal img.ct{object-fit:contain}';document.head.appendChild(s)})();
const im=(u,c)=>u?`<img${c?` class="${c}"`:''} src="${u}" alt="">`:'';
function card(sel,onc,img,t,sub,chips,c){return `<button class="btn cd${sel?' pri':''}" onclick="${onc}">${im(img,c)}<span class="cdt"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}${chips?`<span class="chips">${chips}</span>`:''}</span></button>`}
const chip=a=>a.filter(Boolean).map(x=>`<i>${esc(x)}</i>`).join('');
const rChips=i=>{const r=RC[i];return (r[1]?AT.map((x,k)=>`${x} ${r[1][k]}`):[cl('Atribúty 1/2/2/3 podľa výberu','Attributes 1/2/2/3 of your choice')]).concat([`MOB ${r[2]}`,`DIV ${r[3]}`,`HP ${r[4]}`]).map(x=>`<i>${esc(x)}</i>`).join('')};
function opt(sel,onc,t,sm){return `<button class="btn${sel?' pri':''}" onclick="${onc}">${esc(t)}${sm?`<small>${esc(sm)}</small>`:''}</button>`}
function dice(k,n,l){return `<button class="btn ic" onclick="ccPR('${k}',${n})">${mi('d12')}<span>${l}</span><small>${cl('Náhodný výber','Random pick')}</small></button>`}
function pathAttr(p){return p.a==='DIV'?cl('zvýši DIV','raises DIV'):'+1 '+p.a}
function nav(ok,last){return `<div style="display:flex;gap:10px;margin-top:18px"><button class="btn" style="margin:0" onclick="ccBack()">${gi('l')} ${cl('Späť','Back')}</button>${last?'':`<button class="btn pri" style="margin:0" ${ok?'':'disabled'} onclick="ccGo(1)">${cl('Ďalej','Next')} ${gi('r')}</button>`}</div>`}
function sumLines(c){
 const b=build(c),cp=c.cm.map(i=>CCD.C[i]),L=[],sec=(t,a)=>L.push([t,a]);
 sec(cl('Zostav dosku (Character board)','Assemble your Character board'),[
  cl(`Token rasy: <b>${b.r[0]}</b> · token pôvodu: <b>${b.o.n}</b> · token profesie: <b>${b.pr.n}</b> (strana A/B dole)`,`Race token: <b>${b.r[0]}</b> · Origin token: <b>${b.o.n}</b> · Profession token: <b>${b.pr.n}</b> (A/B side down)`),
  cl('Atribúty: ','Attributes: ')+AT.map((a,i)=>`<b>${a} ${b.at[i]}</b>`).join(' · '),
  `MOB: <b>${b.r[2]}</b> · DIV: <b>${b.dv||cl('zachovaj Divinum token padlej postavy (neupravuj)','keep the fallen Character’s Divinum token (unchanged)')}</b>${b.pa.a==='DIV'&&b.dv?cl(' (rasa '+b.r[3]+', cesta ho zvýšila)',' (race '+b.r[3]+', raised by path)'):''}`,
  cl(`HP track: marker na políčko <b>${b.hp}</b>, všetky vyššie políčka vyplň žetónmi HP Limit (<b>${b.hpl}×</b>)`,`HP track: marker on slot <b>${b.hp}</b>, fill all higher slots with HP Limit tokens (<b>${b.hpl}×</b>)`),
  ...(b.skill?[cl('Skill slot: ľubovoľný dostupný <b>Skill token</b> alebo náhodný','Skill slot: any available <b>Skill token</b> or a random one')]:[])]);
 sec(cl('Vrecko (Pouch)','Pouch'),[
  cl('Akčné karty: ','Action cards: ')+b.cards.map(x=>`<b>${esc(x)}</b>`).join(', '),
  cl('Item tokeny: ','Item tokens: ')+b.items.map(x=>`<b>${esc(x)}</b>`).join(', '),
  `Brill: <b>${b.brill}</b>`,
  cl('8 Effect tokenov vo farbe tvojho vrecka','8 Effect tokens in your Pouch colour')]);
 sec(cl('Exp track a postup','Exp track and advancement'),[
  cl('Exp track: 12 Advancement tokenov (okrem troch šedých spodných políčok 0, 1, 2); marker na 0 (tealový Exp marker)','Exp track: 12 Advancement tokens (except the three grey bottom slots 0, 1, 2); marker on 0 (teal Exp marker)'),
  b.adv?cl(`Odober z dosky <b>${b.adv}</b> Advancement tokenov a aplikuj <b>${b.adv}</b> Advancementov podľa štandardných pravidiel (kap. 9). Pripoj sa k ostatným na začiatku ich ďalšej Camp Phase.`,`Remove <b>${b.adv}</b> Advancement tokens from the board and apply <b>${b.adv}</b> Advancements by the standard rules (ch. 9). Join the others at the start of their next Camp Phase.`):cl('Nová postava začína bez Advancementov.','A new Character starts without Advancements.'),
  ...(c.mode===2?[cl('Padlá postava: ponechaj si jej Divinum token, DIV nemeň a brill nezískavaš.','Fallen Character: keep its Divinum token, do not change DIV and gain no brill.')]:[])]);
 sec(psTitle(),psLines(c));
 sec(cl('Záverečné úpravy (Setup Step 3/4)','Finishing touches (Setup Step 3/4)'),[
  cl('Portrait token na dosku, model postavy s farebným krúžkom podľa vrecka','Portrait token on the board, Character model with a coloured ring matching the Pouch'),
  cl(`Advancement card profesie ${b.pr.n} + dve sady Help cards (Icon Glossary / Combat, Fate & Basic Actions / Terror Effects)`,`${b.pr.n} Advancement card + two sets of Help cards (Icon Glossary / Combat, Fate & Basic Actions / Terror Effects)`),
  ...cp.map(x=>cl(`Spoločník <b>${x.n}</b>${x.r?` (${x.r}, ${x.p})`:' (zviera)'}: Camp card <b>${x.c}</b> do G slotu Camp Sheet, Companion card <b>${x.o}</b> postave, HP Dial nastav na štartovné HP`,`Companion <b>${x.n}</b>${x.r?` (${x.r}, ${x.p})`:' (pet)'}: Camp card <b>${x.c}</b> into a G slot of the Camp Sheet, Companion card <b>${x.o}</b> to your Character, set the HP Dial to starting HP`)),
  ...ptLines(c,cp)]);
 return[L,b]}
function sumHTML(c){const[L,b]=sumLines(c);
 const g=[im(IMG.race[c.r]),im(IMG.or[c.o],'ct'),im(IMG.prof[c.pr]),im(IMG.pa[c.pr][c.pa],'ct'),...c.cm.map(i=>im(IMG.co[i]))].join('');
 return `<div class="gal">${g}</div>`+L.map(([t,a])=>`<h2>${t}</h2>${t===psTitle()?psBox(c,W.st===8):`<ul class="ck">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`}`).join('')+
 loreBlock(c)+`<details class="kwd"><summary>${cl('Kľúčové slová','Keywords')} (${b.kw.length})</summary>${b.kw.map(k=>`<p><b>${esc(k)}</b>${b.kwc[k]>1?' ×'+b.kwc[k]:''} – ${esc(kwD(k))}</p>`).join('')}</details>`}
function ccR(){
 const st=W.st,h=[],hd=(n,t,s)=>h.push(`<div class="title" style="margin:6px 0 18px;font-size:1.1em"><small>${cl('KROK','STEP')} ${n}/7</small>${t}</div>${s?`<p class="n">${s}</p>`:''}`);
 if(st===-1){
  h.push(`<div class="title"><small>LANDS OF EVERSHADE</small>${cl('TVORBA POSTAVY','CHARACTER CREATION')}</div><button class="btn pri ic" onclick="W=W0();ccGo(1)">${mi('char')}<span>${cl('NOVÁ POSTAVA','NEW CHARACTER')}</span><small>${cl('Rasa → pôvod → profesia a cesta → spoločníci → tajomstvo','Race → origin → profession and path → companions → secret')}</small></button>`);
  if(S.chars.length){h.push(`<h2>${cl('Uložené postavy','Saved characters')}</h2>`);S.chars.forEach((c,i)=>{const b=build(c);h.push(`<div style="display:flex;gap:8px"><button class="btn cd" style="flex:1" onclick="ccOpen(${i})">${im(IMG.race[c.r])}<span class="cdt"><b>${esc(c.nm).toUpperCase()}</b><small>${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})${psOk(c)?'':' · '+cl('chýba tajomstvo','secret missing')}</small></span></button><button class="btn${W.dl===i?' pri':''}" style="width:${W.dl===i?'110':'56'}px;text-align:center" onclick="ccDel(${i})">${W.dl===i?cl('Zmazať?','Delete?'):gi('x')}</button></div>`)})}
 }else if(st===1){
  hd(1,cl('TYP POSTAVY','CHARACTER TYPE'),cl('Určuje počet Advancementov a či je potrebný nový Divinum.','Sets the number of Advancements and whether a new Divinum is needed.'));
  [[cl('Úplne nová postava','Brand-new Character'),cl('Štart novej hry','Start of a new game')],[cl('Nová postava do rozohranej hry','New Character in a game in progress'),cl('Odstránia sa Advancement tokeny podľa dokončených kapitol','Advancement tokens are removed per completed chapters')],[cl('Náhrada padlej postavy','Replacing a fallen Character'),cl('Divinum token zostáva, DIV sa nemení, bez brill','Divinum token stays, DIV unchanged, no brill')]].forEach((m,i)=>h.push(opt(W.mode===i,`ccSet('mode',${i})`,m[0],m[1])));
  if(W.mode){h.push(`<h2>${cl('Dokončené kapitoly','Completed chapters')}</h2><div style="display:flex;gap:8px;align-items:center"><button class="btn" style="width:56px;margin:0" onclick="ccSet('ch',Math.max(0,W.ch-1))">−</button><div class="num" style="flex:1;justify-content:center;margin:0">${W.ch}</div><button class="btn" style="width:56px;margin:0" onclick="ccSet('ch',W.ch+1)">+</button></div><h2>${cl('Obtiažnosť dobrodružstva','Adventure difficulty')}</h2>`);[[cl('Štandardné','Standard'),0],[cl('Pokročilé (+4)','Advanced (+4)'),4],[cl('Expertné (+7)','Expert (+7)'),7]].forEach(d=>h.push(opt(W.df===d[1],`ccSet('df',${d[1]})`,d[0])));h.push(`<p class="n">${cl('Spolu Advancementov','Total Advancements')}: <b>${W.ch+W.df}</b></p>`)}
  h.push(nav(1));
 }else if(st===2){
  hd(2,cl('RASA','RACE'));h.push(dice('r',8,cl('KOCKA D8','D8 ROLL')));
  RC.forEach((r,i)=>h.push(cardL('race',r[0],W.r===i,`ccSet('r',${i})`,IMG.race[i],r[0],cl(r[8],REN[i]),rChips(i))));
  if(W.r!==null){const r=RC[W.r];h.push(`<p class="n">${cl('Kľúčové slová rasy','Race keywords')}: ${r[7].map(esc).join(', ')} · ${cl('Akčné karty','Action cards')}: ${r[6].map(x=>esc(x.replace(/ \(.*/,''))).join(', ')}</p>`)}
  if(W.r===5){h.push(`<h2>${cl('Rozdeľ atribúty 1, 2, 2, 3','Assign attributes 1, 2, 2, 3')}</h2>`);AT.forEach((a,i)=>h.push(`<div style="display:flex;align-items:center;gap:10px;margin:0 0 8px"><b style="width:50px;font-family:Cinzel,serif">${a}</b><select onchange="hvSet(${i},this.value)" style="font-size:1em;padding:8px;flex:1">${[1,2,3].map(v=>`<option${W.hv[i]===v?' selected':''}>${v}</option>`).join('')}</select></div>`));if(!hvOk())h.push(`<p class="n">${cl('Použi presne hodnoty 1, 2, 2 a 3.','Use exactly the values 1, 2, 2 and 3.')}</p>`)}
  if(W.r===7){h.push(`<h2>${cl('Ktorý atribút dostane 2?','Which attribute gets 2?')}</h2>`);h.push(opt(!W.ag,"ccSet('ag',0)",'STR 2 · AGI 1'),opt(W.ag,"ccSet('ag',1)",'STR 1 · AGI 2'))}
  h.push(nav(W.r!==null&&(W.r!==5||hvOk())));
 }else if(st===3){
  hd(3,cl('PÔVOD (Early Years)','ORIGIN (Early Years)'),cl('Pôvod musí byť odlišný od pôvodov ostatných postáv.','The origin must differ from the other Characters’ origins.'));h.push(dice('o',22,cl('KOCKA 2D10','2D10 ROLL')));
  CCD.O.forEach((o,i)=>h.push(cardL('origin',o.n,W.o===i,`ccSet('o',${i})`,IMG.or[i],o.n,o.kw.join(' · '),chip([cl('Predmet','Item')+': '+o.item,o.brill?o.brill+' brill':''],1),'ct')));
  h.push(nav(W.o!==null));
 }else if(st===4){
  hd(4,cl('PROFESIA A CESTA','PROFESSION AND PATH'),cl('Profesia musí byť odlišná od profesií ostatných postáv.','The profession must differ from the other Characters’ professions.'));h.push(dice('pr',12,cl('KOCKA D12','D12 ROLL')));
  CCD.P.forEach((p,i)=>h.push(cardL('prof',p.n,W.pr===i,`ccSet('pr',${i});W.pa=null;ccR()`,IMG.prof[i],p.n,p.kw.join(' · '),chip([cl('Stromy','Trees')+': '+trS(p.tr)]))));
  if(W.pr!==null){h.push(`<h2>${cl('Cesta','Path')}</h2>`);CCD.P[W.pr].paths.forEach((p,i)=>h.push(card(W.pa===i,`ccSet('pa',${i})`,IMG.pa[W.pr][i],p.n+' ('+pathAttr(p)+')',pathD(p),chip([cl('Predmet','Item')+': '+p.item,p.card+' ('+p.cid+')']),'ct')))}
  h.push(nav(W.pa!==null));
 }else if(st===5){
  hd(5,cl('SPOLOČNÍCI','COMPANIONS'),cl('Až 2 spoločníci. Ak hráš sólo (v družine je len jedna plnohodnotná postava), musíš vybrať aspoň jedného humanoidného – ten sa stane tvojím Partnerom.','Up to 2 Companions. If you play solo (only one full Character in the Party), you must pick at least one humanoid – they become your Partner.'));ptAuto();
  h.push(opt(!W.solo,"ccSet('solo',0)",cl('Hrám s družinou','Playing in a Party'),cl('Aspoň 2 plnohodnotné postavy','At least 2 full Characters')),opt(W.solo,"ccSet('solo',1)",cl('Hrám sólo','Playing solo'),cl('Len moja postava – potrebujem Partnera','Only my Character – I need a Partner')),ptPanel());
  h.push(`<button class="btn" onclick="W.cm=[];W.pt=null;ccR()">${cl('Bez spoločníkov','No Companions')}</button>`);
  h.push(`<button class="btn ic" onclick="ccRC()">${mi('d12')}<span>${cl('Náhodný spoločník','Random Companion')}</span><small>${cl('Pridá náhodného (max. 2)','Adds a random one (max. 2)')}</small></button>`);
  CCD.C.forEach((c,i)=>h.push(cardL('comp',c.n,W.cm.includes(i),`ccTog(${i})`,IMG.co[i],c.n,c.pet?cl('Zviera','Pet'):c.r+' · '+c.p,chip(['Camp '+c.c,'Companion '+c.o]))));
  h.push(nav(ptOk(W)));if(!ptOk(W))h.push(`<p class="n">${cl('Sólo hra: vyber humanoidného spoločníka, Partnera a jeho najvyšší atribút.','Solo play: pick a humanoid Companion, the Partner and their highest Attribute.')}</p>`);
 }else if(st===6){
  hd(6,cl('OSOBNÉ TAJOMSTVO','PERSONAL SECRET'),cl('Každá postava má tajomstvo – nedokončený príbeh, ktorý sa rozvinie v ďalších dobrodružstvách. Tento krok je povinný, nedá sa preskočiť.','Every Character has a secret – an unfinished story that unfolds in later Adventures. This step is mandatory and cannot be skipped.'));h.push(psStep());h.push(nav(psOk(W)));if(!psOk(W))h.push(`<p class="n">${cl('Vyber alebo vylosuj tajomstvo, inak nepôjdeš ďalej.','Pick or draw a secret, otherwise you cannot continue.')}</p>`);
 }else if(st===7){
  hd(7,cl('SÚHRN','SUMMARY'));const b=build(W);
  h.push(`<input id="nm" placeholder="${cl('Meno postavy','Character name')}" value="${esc(W.nm)}" oninput="W.nm=this.value" style="width:100%;padding:12px;font-size:1em;margin-bottom:6px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px"><div class="n">${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})</div>`,sumHTML(W));
  h.push(`<button class="btn pri" style="margin-top:14px" onclick="ccSave()">${cl('ULOŽIŤ POSTAVU','SAVE CHARACTER')}</button><button class="btn" onclick="ccCopy()">${cl('KOPÍROVAŤ AKO TEXT','COPY AS TEXT')}</button>`,nav(1,1));
 }else if(st===8){
  const b=build(W);h.push(`<div class="title" style="margin:6px 0 10px;font-size:1.1em"><small>${cl('ULOŽENÁ POSTAVA','SAVED CHARACTER')}</small>${esc(W.nm).toUpperCase()}</div><div class="n">${b.r[0]} · ${b.o.n} · ${b.pr.n} (${b.pa.n})</div>`,sumHTML(W),`<button class="btn" onclick="ccCopy()">${cl('KOPÍROVAŤ AKO TEXT','COPY AS TEXT')}</button><button class="btn" onclick="W.st=-1;ccR()">${gi('l')} ${cl('Späť','Back')}</button>`);
 }
 CCR.innerHTML=h.join('')}


/* ===== PERSONAL SECRET (Handbook kap. 2 krok c, kap. 10) ===== */
/* token 1–8: [kľúčové slovo na tokene, názov EN, názov SK]; text príbehu v appke nie je – je spoiler (kap. 10, s. 148–149) */
const PS=[['Sibling','The Lost Twin','Stratené dvojča'],['Past','Troublesome Past','Problémová minulosť'],['Birthmark','Strange Birthmark','Zvláštne znamienko'],['Death','Touched by Death','Dotyk smrti'],['Inheritance','Mysterious Inheritance','Záhadné dedičstvo'],['Sweetheart','Lost Love','Stratená láska'],['Pact','Dark Pact','Temný pakt'],['Burden','Hidden Burden','Skrytá záťaž']];
const psSkip=c=>!!(c.mode&&c.df===7);
const psOk=c=>psSkip(c)||(Number.isInteger(c.ps)&&c.ps>=0&&c.ps<8);
const psTitle=()=>'Personal Secret';
const psNm=i=>cl(PS[i][2],PS[i][1]);
function psPersist(){if(W.st===8&&W.vi!=null&&S.chars[W.vi]){S.chars[W.vi].ps=W.ps;S.chars[W.vi].pn=W.pn;save()}}
function psSet(v){W.ps=v;W.sv=1;W.pk=0;psPersist();ccR()}
function psRnd(){psSet(rnd(8))}
function psClr(){W.ps=null;W.sv=0;psPersist();ccR()}
function psTg(){W.sv=!W.sv;ccR()}
function psPkT(){W.pk=!W.pk;ccR()}
function psNote(v){W.pn=v;psPersist()}
function psLines(c){
 if(psSkip(c))return[cl('Preskočené – ostatné postavy hrajú Expert Adventure, družina je príliš ďaleko v kampani (Handbook kap. 2).','Skipped – other Characters are playing an Expert Adventure, the Party has progressed too far into the Campaign (Handbook ch. 2).')];
 if(!psOk(c))return[`<b>${cl('Personal Secret nie je priradený!','Personal Secret not assigned!')}</b> ${cl('Vytiahni token 1–8 z vrecka alebo ho vylosuj v appke.','Draw a token 1–8 from the bag or draw one in the app.')}`];
 return[cl(`Token <b>${c.ps+1} · ${PS[c.ps][0]}</b> polož do slotu Personal Secret na doske, stranou s kľúčovým slovom navrch.`,`Place token <b>${c.ps+1} · ${PS[c.ps][0]}</b> in the Personal Secret slot of your board, keyword side up.`),
  cl('Úvod svojho tajomstva nájdeš v Player’s Handbooku, kap. 10, s. 148–149 (čítaj len svoje).','You will find your secret’s introduction in the Player’s Handbook, ch. 10, pp. 148–149 (read only your own).'),
  ...(c.pn&&c.pn.trim()?[cl('Poznámky: ','Notes: ')+esc(c.pn.trim())]:[])]}
function psPick(){return PS.map((x,i)=>opt(W.ps===i,`psSet(${i})`,`${i+1} · ${x[0]}`)).join('')}
function psBox(c,ed){
 if(psSkip(c))return`<ul class="ck">${psLines(c).map(x=>`<li>${x}</li>`).join('')}</ul>`;
 if(!psOk(c))return`<div class="psw bad"><b>${cl('Chýba Personal Secret!','Personal Secret is missing!')}</b><small>${cl('Táto postava ešte nemá tajomstvo. Nezabudni na ňu – každá postava ho má mať.','This Character has no secret yet. Don’t forget it – every Character should have one.')}</small>${ed?`<div class="row"><button class="btn pri" onclick="psRnd()">${cl('Vylosovať','Draw random')}</button><button class="btn" onclick="psPkT()">${cl('Zadať token z vrecka','Enter bag token')}</button></div>${W.pk?`<div style="margin-top:10px">${psPick()}</div>`:''}`:''}</div>`;
 const sh=!!W.sv;
 return`<div class="psw"><b>${sh?`${cl('Token','Token')} ${c.ps+1} · ${PS[c.ps][0]}`:cl('Tajomstvo je priradené','Secret assigned')}</b><small>${sh?esc(psNm(c.ps)):cl('Skryté pred ostatnými pri stole. Ukáž ho len ak chceš.','Hidden from the others at the table. Show it only if you want.')}</small>${sh&&c.pn&&c.pn.trim()&&!ed?`<small>${esc(c.pn.trim())}</small>`:''}<div class="row"><button class="btn" onclick="psTg()">${sh?cl('Skryť','Hide'):cl('Zobraziť','Show')}</button>${ed&&sh?`<button class="btn" onclick="psClr()">${cl('Zmeniť','Change')}</button>`:''}</div>${sh?`<small style="margin-top:8px">${cl('Úvod svojho tajomstva si prečítaj v Player’s Handbooku, kap. 10, s. 148–149. Čítaj len svoj text – ostatné sú spoilery a dobrodružstvá ich odhalia v pravý čas. Či sa o ňom podelíš s družinou, je len na tebe.','Read your secret’s introduction in the Player’s Handbook, ch. 10, pp. 148–149. Read only your own text – the others are spoilers and the Adventures reveal them at the right time. Whether you share it with your Party is up to you.')}</small>`:''}${ed&&sh?`<textarea placeholder="${cl('Tvoje poznámky k tajomstvu (voliteľné, vidíš ich len ty)','Your notes on the secret (optional, only you see them)')}" oninput="psNote(this.value)">${esc(c.pn||'')}</textarea>`:''}</div>`}
function psStep(){
 if(psSkip(W))return`<div class="psw"><b>${cl('Preskakuje sa','Skipped')}</b><small>${esc(psLines(W)[0])}</small></div>`;
 const note=`<p class="n">${cl('Podľa príručky (kap. 2, krok c): dáš tokeny 1–8 do vrecka, vytiahneš jeden a položíš ho do slotu Personal Secret na svojej doske, stranou s kľúčovým slovom navrch. Môžeš ho nechať vylosovať appku, alebo zadať token, ktorý si vytiahol z vrecka.','Per the Handbook (ch. 2, step c): put tokens 1–8 in a bag, draw one and place it in the Personal Secret slot of your board, keyword side up. You can let the app draw it, or enter the token you drew from the bag.')}</p>`;
 if(psOk(W))return note+psBox(W,true)+`<h2>${cl('Alebo vyber iný token','Or pick a different token')}</h2>`+psPick();
 return note+`<button class="btn pri ic" onclick="psRnd()">${mi('d12')}<span>${cl('NÁHODNÉ TAJOMSTVO','RANDOM SECRET')}</span><small>${cl('Appka vytiahne token 1–8','The app draws a token 1–8')}</small></button><h2>${cl('Alebo zadaj token z vrecka','Or enter the token from your bag')}</h2>`+psPick()}
(function(){const s=document.createElement('style');s.textContent='.psw{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:6px 0 12px;background:var(--card)}.psw.bad{border-color:#b3261e;background:rgba(179,38,30,.1)}.psw>b{display:block;font-family:Cinzel,serif;letter-spacing:.03em}.psw small{display:block;opacity:.85;margin-top:3px;line-height:1.4}.psw .row{display:flex;gap:8px;margin-top:10px}.psw .row .btn{margin:0;flex:1;text-align:center}.psw textarea{width:100%;min-height:84px;margin-top:10px;padding:10px;font:inherit;background:transparent;color:var(--ink);border:1px solid var(--line);border-radius:12px;box-sizing:border-box}';document.head.appendChild(s)})();


/* ===== SÓLO HRA: PARTNER (Handbook kap. 6 a 7) ===== */
const ptHum=c=>c.cm.filter(i=>!CCD.C[i].pet);
const ptOk=c=>!c.solo||(c.pt!=null&&c.cm.includes(c.pt)&&!CCD.C[c.pt].pet&&Number.isInteger(c.ha)&&c.ha>=0&&c.ha<4);
function ptAuto(){if(!W.solo)return;const h=ptHum(W);if(h.length===1)W.pt=h[0];else if(!h.includes(W.pt))W.pt=null}
function ptPanel(){
 if(!W.solo)return'';
 const h=ptHum(W);
 let x=`<div class="psw${ptOk(W)?'':' bad'}"><b>${cl('Solo hra – Partner','Solo play – Partner')}</b><small>${cl('Jeden humanoidný Companion sa stane Partnerom (Handbook kap. 6 a 7). Zvieratá Partnerom byť nemôžu.','One humanoid Companion becomes the Partner (Handbook ch. 6 and 7). Pets cannot be Partners.')}</small>`;
 if(!h.length)x+=`<small style="margin-top:8px"><b>${cl('Nižšie vyber aspoň jedného humanoidného spoločníka.','Pick at least one humanoid Companion below.')}</b></small>`;
 else{
  if(h.length>1)x+=`<small style="margin-top:8px">${cl('Kto bude Partner?','Who will be the Partner?')}</small>`+h.map(i=>opt(W.pt===i,`ccSet('pt',${i})`,CCD.C[i].n,CCD.C[i].r+' · '+CCD.C[i].p)).join('');
  if(W.pt!=null)x+=`<small style="margin-top:8px">${cl('Partner: ','Partner: ')}<b>${esc(CCD.C[W.pt].n)}</b>. ${cl('Pozri sa na jeho Companion kartu a vyber atribút s najvyššou hodnotou:','Look at their Companion card and pick the Attribute with the highest value:')}</small><div class="row">`+AT.map((a,k)=>`<button class="btn${W.ha===k?' pri':''}" onclick="ccSet('ha',${k})">${a}</button>`).join('')+'</div>'}
 return x+'</div>'}
function ptLines(c,cp){
 if(!c.solo)return[cl('Hráš v družine (aspoň 2 plnohodnotné postavy) – Partner nie je potrebný.','Playing in a Party (at least 2 full Characters) – no Partner needed.')];
 if(!ptOk(c))return[`<b>${cl('Partner nie je určený!','Partner not set!')}</b> ${cl('V sólo hre musíš vybrať humanoidného Partnera.','In solo play you must pick a humanoid Partner.')}`];
 const x=CCD.C[c.pt];
 return[cl(`Sólo hra – Partner: <b>${x.n}</b> (${x.r}, ${x.p}). Nájdi Partner kartu <b>${AT[c.ha]}</b> a pripoj ju k boku Companion karty ${x.n} tak, aby sa spojila s jej Atribútmi.`,`Solo play – Partner: <b>${x.n}</b> (${x.r}, ${x.p}). Find the <b>${AT[c.ha]}</b> Partner card and attach it to the side of ${x.n}’s Companion card so it connects to their Attributes.`),
  cl('Partner sa v sólo hre počíta ako postava (pravidlá: Pravidlá → Partner (solo)).','In solo play the Partner counts as a character (rules: Rules → Partner (solo)).')]}
