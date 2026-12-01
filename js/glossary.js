/* ===== Slovník ikon =====
   Rýchly spodný panel: otvoríš ho z hlavnej obrazovky (malé tlačidlo v hlavičke)
   alebo počas hrania (tlačidlo v spodnej lište), pozrieš si prehľad a zavrieš –
   pozícia v príbehu sa nijako nemení.
   Významy ikon sú z rulebooku (Appendix, str. 40; Items, str. 14) a z použitia ikon v texte príbehov.
   Ikony: assets/icons/<hash>.png (rovnaké ako v textoch odstavcov). */
(function(){
const T={
 sk:{title:'SLOVNÍK IKON',hint:'Rýchly prehľad ikon, ktoré uvidíš v príbehoch. Ťukni na sekciu alebo posúvaj.',
  close:'ZAVRIEŤ',closeGame:'ZAVRIEŤ A VRÁTIŤ SA DO HRY',rule:'Rulebook · str. 40',closeX:'Zavrieť',
  btn:'Slovník ikon',
  foot:'Nenašiel si ikonu? Kompletná legenda je v rulebooku na strane 40 (Appendix – Icons and Terms), vrátane ikon pre nepriateľov, cielenie a okamžité efekty.'},
 en:{title:'ICON GLOSSARY',hint:'A quick overview of the icons you will see in the stories. Tap a section or scroll.',
  close:'CLOSE',closeGame:'CLOSE AND RETURN TO THE GAME',rule:'Rulebook · p. 40',closeX:'Close',
  btn:'Icon glossary',
  foot:'Can\'t find an icon? The complete legend is in the rulebook on page 40 (Appendix – Icons and Terms), including icons for enemies, targeting and instant effects.'}
};
const tt=()=>T[S.lang==='en'?'en':'sk'];
const IM=h=>`<img class="ic" src="assets/icons/${h}.png" alt="" loading="lazy" decoding="async">`;

/* e = jeden riadok s ikonami; p = rad dvojíc ikona + názov; každý text je [sk, en] */
const G=[
 {id:'rolls',n:['Hody','Rolls'],e:[
  {i:['42e0529a68'],t:'Success',s:'Úspech',d:['Každá kocka s výsledkom rovným alebo vyšším než obtiažnosť. Prirodzená 12 sa počíta za dva úspechy.','Each die equal to or higher than the Difficulty Level. A natural 12 counts as two.']},
  {i:['ad0004b82c','7c44480602','882c228c03'],t:'Difficulty Level',s:'Obtiažnosť',d:['Číslo v päťuholníku je hodnota, ktorú musí kocka dosiahnuť, aby sa počítala ako úspech.','The number in the pentagon is what a die must reach to count as a Success.']},
  {i:['d9701071cd','f4600fa9fb','5f5f969f12'],t:'Roll outcome',s:'Výsledok hodu',d:['Číslo je počet úspechov, ktorý potrebuješ. Napríklad „✓2: Choď na 55“ platí, ak máš aspoň 2 úspechy.','The number is how many Successes you need. For example, “✓2: Go to 55” applies with 2 or more Successes.']},
  {i:['db168950db','654c97aa8c'],t:'Outcome by Character Number',s:'Výsledok podľa počtu postáv',d:['Potrebuješ aspoň toľko úspechov, koľko je Character Number (pri „+2“ o dva viac).','You need at least as many Successes as the Character Number (with “+2”, two more).']},
  {i:['5ec3548696'],t:'Failure',s:'Zlyhanie',d:['Počet úspechov je nižší než pri ktoromkoľvek inom uvedenom výsledku. Zlyhaný hod dá 1 Fate.','Fewer Successes than any other listed outcome. A failed Roll gives you 1 Fate.']},
  {i:['7fb8d67ea5'],t:'Fate',s:'Osud',d:['1 Fate = reroll ľubovoľných kociek, 3 Fate = ďalšia Action. Získaš ho za zlyhaný hod a za každú prirodzenú 1. Maximum je 10.','1 Fate = reroll any dice, 3 Fate = one extra Action. You gain it from a failed Roll and for each natural 1. Limit is 10.']}
 ]},
 {id:'char',n:['Postava','Character'],e:[
  {i:['a8dd6e117b'],t:'Character Number',s:'Počet postáv',d:['Počet postáv v hre. V sólo hre sa k nemu pripočítava Partner.','The number of Characters in play. In solo play the Partner adds to it.']},
  {i:['94cbb4a9a5'],t:'Half Character Number',s:'Polovica počtu postáv',d:['Polovica Character Number, zaokrúhlená nahor.','Half of the Character Number, rounded up.']},
  {i:['4a13de4a9d'],t:'Damage',s:'Poškodenie',d:['Znižuje sa o Armor. „Lose HP“ ignoruje Armor.','Reduced by Armor. “Lose HP” ignores Armor.']},
  {i:['4ca578003e'],t:'Armor',s:'Brnenie',d:['Znižuje prijaté poškodenie. Cover dáva +2 Armor proti jednému útoku.','Reduces incoming damage. Cover gives +2 Armor against one Attack.']},
  {i:['0f99224afe','a88e7927bf'],t:'Terror',s:'Hrôza',d:['Duševné vyčerpanie. Máš 4 sloty Boons & Terror; pri 4 Terror riešiš kartu Terror Effects Help.','Mental fatigue. You have 4 Boons & Terror slots; at 4 Terror, resolve the Terror Effects Help card.']}
 ]},
 {id:'story',n:['Príbeh','Story'],e:[
  {i:['36330cf659','4e9d31c141','0971617724'],t:'Marked',s:'Označený mark',d:['Slot na Story Trackeri (písmeno alebo číslo) je označený. Platí podmienka za dvojbodkou, napríklad „P: Choď na 101“.','The Story Tracker slot (letter or number) is marked. The condition after the colon applies, e.g. “P: Go to 101”.']},
  {i:['6db01f1cd3','9e0f1f5ccb','3f62594fe6'],t:'Not marked',s:'Neoznačený mark',d:['Slot na Story Trackeri nie je označený (šípka namiesto značky).','The Story Tracker slot is not marked (an arrow instead of a tag).']},
  {i:['1655817ee2'],t:'Entry number on a Sheet',s:'Číslo entry na Sheete',d:['Políčko označené číslom entry, napríklad „postav Party model na políčko s ikonou knihy a číslom 210“.','A space labelled with an entry number, e.g. “place the Party model in the space with the book icon and number 210”.']},
  {i:['ab37c98a36','1be7bfc0fd','63942d25ab','423a56fffa'],t:'Space shapes',s:'Tvary políčok',d:['Tvar označuje skupinu políčok na Sheete. Text sa naň odkazuje, napríklad „umiestni Mudlingov na políčka s takýmto tvarom“.','A shape marks a group of spaces on a Sheet. The text refers to it, e.g. “place Mudlings in the spaces marked with this shape”.']},
  {i:['357417dc06','e042e5edfe','668f3c1176'],t:'Shade indicators',s:'Indikátory tieňa',d:['Okrúhle ukazovatele tieňa na políčkach niektorých Sheetov. Ich význam určuje text príbehu.','Round Shade indicators on the spaces of some Sheets. The story text says what they mean.']}
 ]},
 {id:'items',n:['Itemy','Items'],p:[
  {gt:['Typ itemu určuje, do ktorého slotu na Character boarde patrí.','The Item type decides which slot on the Character board it goes into.'],
   c:[['5556953d3a','Hand','Ruka'],['b5038db460','Head','Hlava'],['16be987b73','Chest','Hruď'],['21c29b113c','Feet','Nohy'],['8d834f9024','Small','Malý']]},
  {gt:['Vzácnosť itemu ukazuje symbol v ikone.','The symbol inside the icon shows the Item\'s rarity.'],
   c:[['a8c61f22e6','Basic','kruh'],['5556953d3a','Common','trojuholník'],['236072a480','Uncommon','štvorec'],['9b8795a5b6','Rare','kosoštvorec'],['a35bc88e05','Quest','hviezda']],
   ce:[['a8c61f22e6','Basic','circle'],['5556953d3a','Common','triangle'],['236072a480','Uncommon','square'],['9b8795a5b6','Rare','diamond'],['a35bc88e05','Quest','star']]}
 ]},
 {id:'abbr',n:['Skratky','Terms'],p:[
  {c:[[null,'ATT','atribút'],[null,'STR','sila'],[null,'AGI','obratnosť'],[null,'INT','inteligencia'],[null,'CHA','charizma'],[null,'DIV','Divinum'],[null,'MOB','pohyblivosť'],[null,'HP','životy'],[null,'PM','Party Member'],[null,'CH','Character'],[null,'EN','Enemy'],[null,'R#','dosah']],
   ce:[[null,'ATT','Attribute'],[null,'STR','Strength'],[null,'AGI','Agility'],[null,'INT','Intellect'],[null,'CHA','Charisma'],[null,'DIV','Divinum'],[null,'MOB','Mobility'],[null,'HP','Hit points'],[null,'PM','Party Member'],[null,'CH','Character'],[null,'EN','Enemy'],[null,'R#','Range']]}
 ]}
];

function render(){
 const en=S.lang==='en',L=en?1:0,x=tt();
 $('glnav').innerHTML=G.map(g=>`<button type="button" data-s="${g.id}">${g.n[L]}</button>`).join('');
 $('glb').innerHTML=G.map(g=>{
  let h=`<section class="gls" id="gls-${g.id}"><h3>${g.n[L]}</h3>`;
  (g.e||[]).forEach(e=>{
   h+=`<div class="gle"><div class="glic">${e.i.map(IM).join('')}</div><div><div class="glt">${e.t}${en?'':` <i>· ${e.s}</i>`}</div><div class="gld">${e.d[L]}</div></div></div>`});
  (g.p||[]).forEach(p=>{
   const cs=(en&&p.ce)?p.ce:p.c;
   h+=`<div class="glp">${p.gt?`<p class="gt">${p.gt[L]}</p>`:''}${cs.map(c=>c[0]
    ?`<span class="glc">${IM(c[0])}<b>${c[1]}</b><small>${c[2]}</small></span>`
    :`<span class="glc tx"><b>${c[1]}</b><small>${c[2]}</small></span>`).join('')}</div>`});
  return h+'</section>'}).join('')+`<div class="glfoot"><p>${x.foot}</p><button type="button" class="btn" id="glrb" onclick="glRule()">${x.rule}</button></div>`;
 $('glx').textContent=$('read').classList.contains('on')?x.closeGame:x.close;
 $('glcl').setAttribute('aria-label',x.closeX);
 document.querySelector('#gl [data-gt="title"]').textContent=x.title;
 $('gl').firstElementChild.setAttribute('aria-label',x.title);
 document.querySelectorAll('[data-gl]').forEach(b=>{b.title=x.btn;b.setAttribute('aria-label',x.btn)})}

window.glOpen=function(sec){
 render();
 $('gl').classList.add('on');document.documentElement.classList.add('glon');
 $('glb').scrollTop=0;$('glnav').scrollLeft=0;
 if(typeof sec==='string'){const s=$('gls-'+sec);if(s)$('glb').scrollTop=s.offsetTop-4}}
window.glClose=function(){$('gl').classList.remove('on');document.documentElement.classList.remove('glon')}
/* celá legenda z rulebooku (str. 40) vo veľkom zobrazení s približovaním */
window.glRule=function(){if(typeof zoomOpen!=='function')return;
 zoomOpen(Array.from({length:40},(_,i)=>'assets/rulebook/'+String(i+1).padStart(2,'0')+'.jpg'),40)}

/* ---------- ovládanie ---------- */
$('glnav').addEventListener('click',e=>{
 const b=e.target.closest('button[data-s]');if(!b)return;
 const s=$('gls-'+b.dataset.s);if(s)$('glb').scrollTo({top:s.offsetTop-4,behavior:'smooth'})});
/* Escape: ak je otvorené zväčšenie rulebooku, zavrie sa len to (capture = pred zoom.js) */
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||!$('gl').classList.contains('on'))return;
 if(document.documentElement.classList.contains('zoomed'))return;
 glClose()},true);

/* ---------- jazyk ---------- */
const _al=window.applyLang;
window.applyLang=function(){_al.apply(this,arguments);if($('gl').classList.contains('on'))render();else{const x=tt();document.querySelectorAll('[data-gl]').forEach(b=>{b.title=x.btn;b.setAttribute('aria-label',x.btn)})}};
{const x=tt();document.querySelectorAll('[data-gl]').forEach(b=>{b.title=x.btn;b.setAttribute('aria-label',x.btn)})}
})();
