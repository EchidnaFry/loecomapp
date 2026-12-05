/* ===== Nastavenia =====
   Jedno koliesko hore na každej obrazovke (tlačidlá s atribútom data-st) otvorí malé okno pod ikonou:
   jazyk, téma, veľkosť písma, offline a inštalácia (logika je v install.js), vymazanie postupu, o aplikácii.
   Okno nemá tmavý podklad, takže zmenu témy a písma vidno hneď v texte za ním. */
(function(){
const RELEASES=[ /* najnovšie prvé; ukáže sa najviac 5 posledných. Pri novom vydaní pridaj záznam hore. */
 {v:'1.1.1',sk:'<p><b>Kľúčové slová sa sčítavajú</b><br>Opravené podľa pravidiel (Rulebook, s. 17): ak sa slovo opakuje, napríklad z rasy a pôvodu, počíta sa viackrát a bonus pri hode platí za každý výskyt. Súhrn postavy ukáže napr. „Athletics ×2“, dlaždica Slová počíta všetky výskyty a Analýza a hinty to berú ako výhodu, nie ako slabinu.</p>',en:'<p><b>Keywords now stack</b><br>Fixed to follow the rules (Rulebook, p. 17): when a keyword repeats, for example from race and origin, it counts once per copy and a roll bonus applies per copy. The Character summary shows e.g. “Athletics ×2”, the Words tile counts every copy, and Analysis and hints treat it as a strength, not a weakness.</p>'},
 {v:'1.1.0',sk:'<p><b>Automatický Story Tracker</b><br>Pokyny „Označ“ a „Odstráň“ v príbehu sa uplatnia samy, keď vstúpiš do odstavca alebo vyberieš cestu. Po zmene sa ukáže oznam s tlačidlom SPÄŤ. Podmienené pokyny ostávajú na ručné tlačidlo. V Nastaveniach ho môžeš vypnúť (Automatický tracker) a trackovať si všetko sám.</p><p><b>Analýza postavy a hinty</b><br>Každá postava má záložku Analýza: radar atribútov, HP, MOB a Brill v porovnaní s ostatnými, silné a slabé stránky, kľúčové slová a pokrytie oblastí. Pri tvorbe postavy (kroky 2–5) ti hinty radia, čo sa k tvojej voľbe hodí. Dajú sa vypnúť v Nastaveniach.</p><p><b>Družiny a analýza družiny</b><br>Vytvor si družinu (priečinok na postavy), pridávaj a odoberaj členov. Analýza družiny ukáže prehľad atribútov, opakujúce sa pôvody a profesie, chýbajúce oblasti a odporučí, akú postavu pridať ďalej.</p><p><b>Lore texty pri tvorbe postavy</b><br>Pri rase, pôvode, profesii aj spoločníkovi nájdeš rozbaľovací text „Lore · Čítať viac“ so svetom Evershade, po slovensky aj po anglicky.</p><p><b>Opravy</b><br>Opravené ukazovatele v porovnaní postavy (HP) a slovenské tlačidlá Story Trackera.</p><p class="smf">Analýza je orientačná a počíta z čísel v príručke, nie z oficiálnych pravidiel.</p>',en:'<p><b>Automatic Story Tracker</b><br>“Mark” and “Remove” instructions in the story apply themselves when you enter an entry or pick a choice. A notice with an UNDO button appears after each change. Conditional instructions keep their manual button. Turn it off in Settings (Auto Story Tracker) to track everything yourself.</p><p><b>Character analysis and hints</b><br>Every Character has an Analysis tab: attribute radar, HP, MOB and Brill compared with the rest, strengths and weaknesses, keywords and area coverage. While creating a Character (steps 2–5) hints suggest what fits your choices. They can be turned off in Settings.</p><p><b>Parties and Party analysis</b><br>Create a Party (a folder for Characters) and add or remove members. Party analysis shows the attribute overview, repeated origins and professions, missing areas and suggests which Character to add next.</p><p><b>Lore texts in Character creation</b><br>Races, origins, professions and Companions have a collapsible “Lore · Read more” text about the world of Evershade, in Slovak and English.</p><p><b>Fixes</b><br>Fixed the comparison bars in Character analysis (HP) and the Slovak Story Tracker buttons.</p><p class="smf">The analysis is a rough guide computed from handbook numbers, not official rules.</p>'}
];
const relHTML=l=>{const R=RELEASES.slice(0,5),h=l==='en'?'What’s new':'Čo je nové',vw=l==='en'?'Version':'Verzia';
 return '<h3>'+h+'<br>'+vw+' '+R[0].v+'</h3>'+R.map((r,i)=>(i?'<h4>'+vw+' '+r.v+'</h4>':'')+r[l]).join('')};
const TT={
 sk:{t:'NASTAVENIA',lang:'JAZYK',th:'TÉMA',fs:'PÍSMO',
  thn:['Auto','Tmavá','Sépia','Svetlá'],fsm:'Zmenšiť písmo',fsp:'Zväčšiť písmo',fsr:'Obnoviť pôvodnú veľkosť písma',
  snd:'ZVUK TLAČIDIEL',hint:'HINTY PRI TVORBE POSTAVY',tka:'AUTOMATICKÝ TRACKER',mus:'HUDBA NA POZADÍ',vol:'HLASITOSŤ',
  clr:'Vymazať uložený postup',clrs:'História, záložky a tracker vo všetkých knihách',
  abt:'O aplikácii',abts:'Práva a ukladanie dát',ver:'Verzia',back:'Späť',close:'Zavrieť',open:'Nastavenia',
  q:'Vymazať postup, históriu, záložky a tracker vo všetkých knihách? Nastavenia zostanú. Toto sa nedá vrátiť.',y:'Vymazať',n:'Zrušiť',done:'Uložený postup je vymazaný.',
  nw:'Čo je nové',nws:'Verzia '+RELEASES[0].v,
   nwh:relHTML('sk'),
  ab:'<h3>Lands of Evershade<br>Companion App</h3>'+
   '<p>Fanúšikovský sprievodca svetom Evershade: príbehy, tvorba postavy, pravidlá, komiks a Player’s Handbook. Po slovensky aj po anglicky a bez internetu.</p>'+
   '<p><b>Neoficiálny projekt.</b> Nie je spojený s tvorcami ani vydavateľmi Lands of Evershade. Pôvodné herné materiály, ilustrácie a názvy patria ich vlastníkom.</p>'+
   '<p><b>Tvoje dáta zostávajú u teba.</b> Postup, záložky a nastavenia sa ukladajú iba v tomto prehliadači. Nie je potrebný účet a nič sa neposiela na server. Ak vymažeš dáta prehliadača, zmažú sa aj ony.</p>'+
   '<p class="smf">Písma Alegreya a Cinzel (SIL Open Font License).</p>'},
 en:{t:'SETTINGS',lang:'LANGUAGE',th:'THEME',fs:'TEXT',
  thn:['Auto','Dark','Sepia','Light'],fsm:'Smaller text',fsp:'Larger text',fsr:'Reset text size',
  snd:'BUTTON SOUNDS',hint:'CHARACTER CREATOR HINTS',tka:'AUTO STORY TRACKER',mus:'BACKGROUND MUSIC',vol:'VOLUME',
  clr:'Clear saved progress',clrs:'History, bookmarks and tracker in every book',
  abt:'About',abts:'Rights and how data is stored',ver:'Version',back:'Back',close:'Close',open:'Settings',
  q:'Clear progress, history, bookmarks and tracker in every book? Your settings stay. This cannot be undone.',y:'Clear',n:'Cancel',done:'Saved progress cleared.',
  nw:'What’s new',nws:'Version '+RELEASES[0].v,
   nwh:relHTML('en'),
  ab:'<h3>Lands of Evershade<br>Companion App</h3>'+
   '<p>A fan-made companion to the world of Evershade: stories, character creation, rules, the comic and the Player’s Handbook. In Slovak and English, and it works offline.</p>'+
   '<p><b>Unofficial project.</b> It is not affiliated with the creators or publishers of Lands of Evershade. The original game materials, artwork and names belong to their owners.</p>'+
   '<p><b>Your data stays with you.</b> Progress, bookmarks and settings are saved only in this browser. No account is needed and nothing is sent to a server. Clearing your browser data removes them too.</p>'+
   '<p class="smf">Fonts Alegreya and Cinzel (SIL Open Font License).</p>'}};
const T=()=>TT[S.lang==='en'?'en':'sk'];
const TH=['','dark','sepia','light'],FS0=19,FMIN=14,FMAX=30;
const $s=id=>document.getElementById(id);
const sm=$s('sm');if(!sm)return;
let anchor=null,isOpen=false,view='m';

function paint(){const x=T();
 $s('smt').textContent=view==='a'?x.abt.toUpperCase():view==='n'?x.nw.toUpperCase():x.t;
 $s('sml1').textContent=x.lang;$s('sml2').textContent=x.th;$s('sml3').textContent=x.fs;
 $s('smb').setAttribute('aria-label',x.back);$s('smx').setAttribute('aria-label',x.close);
 document.querySelectorAll('[data-st]').forEach(b=>{b.setAttribute('aria-label',x.open);b.title=x.open});
 const en=S.lang==='en';
 sm.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.lang==='en')===en)));
 const ti=Math.max(0,TH.indexOf(S.th||''));
 sm.querySelectorAll('[data-th]').forEach(b=>{const i=+b.dataset.th;b.setAttribute('aria-pressed',String(i===ti));
  b.querySelector('.thn').textContent=x.thn[i];b.setAttribute('aria-label',t('th')[i])});
 $s('sml7').textContent=x.hint;$s('sml8').textContent=x.tka;$s('swtka').setAttribute('aria-checked',String(S.tkauto!==false));$s('swtka').setAttribute('aria-label',x.tka);$s('swhint').setAttribute('aria-checked',String(S.hints!==false));$s('swhint').setAttribute('aria-label',x.hint);
 $s('sml4').textContent=x.snd;$s('sml5').textContent=x.mus;$s('sml6').textContent=x.vol;
 $s('swsfx').setAttribute('aria-checked',String(S.sfx!==false));$s('swsfx').setAttribute('aria-label',x.snd);
 $s('swmus').setAttribute('aria-checked',String(!!S.mus));$s('swmus').setAttribute('aria-label',x.mus);
 {const v=Math.round((S.mv==null?.5:S.mv)*100),r=$s('mvol');$s('smvr').hidden=!S.mus;r.value=v;r.style.setProperty('--p',v+'%');r.setAttribute('aria-label',x.vol);r.setAttribute('aria-valuetext',v+' %')}
 const fm=$s('fsm'),fp=$s('fsp'),fv=$s('fsv');
 fm.setAttribute('aria-label',x.fsm);fp.setAttribute('aria-label',x.fsp);
 fm.disabled=S.fs<=FMIN;fp.disabled=S.fs>=FMAX;
 fv.textContent=Math.round(S.fs/FS0*100)+' %';fv.setAttribute('aria-label',x.fsr);fv.title=x.fsr;
 const c=$s('smc'),a=$s('sma0'),nn=$s('smn0');
 nn.querySelector('b').textContent=x.nw;nn.querySelector('small').textContent=x.nws;
 c.querySelector('b').textContent=x.clr;c.querySelector('small').textContent=x.clrs;
 a.querySelector('b').textContent=x.abt;a.querySelector('small').textContent=x.abts;
 $s('sma').innerHTML=view==='n'?'<div class="nw">'+x.nwh+'</div>':x.ab+'<p class="smf">'+x.ver+' '+(window.APP_VERSION||'')+'</p>'}

/* poloha pod ikonou, ktorá okno otvorila */
function place(){if(!isOpen||!anchor)return;
 const r=anchor.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight){close(false);return}
 const vw=document.documentElement.clientWidth,w=sm.offsetWidth,top=Math.round(r.bottom+8);
 sm.style.top=top+'px';
 sm.style.right=Math.max(10,Math.min(vw-r.right,vw-w-10))+'px';
 sm.style.maxHeight=Math.max(160,innerHeight-top-12)+'px'}

function setView(v){view=v;
 $s('smm').hidden=v!=='m';$s('sma').hidden=v==='m';$s('smb').hidden=v==='m';
 paint();sm.scrollTop=0;place()}

function open(btn){anchor=btn;view='m';isOpen=true;
 $s('smm').hidden=false;$s('sma').hidden=true;$s('smb').hidden=true;
 paint();sm.hidden=false;place();
 sm.classList.remove('in');void sm.offsetWidth;sm.classList.add('in');
 document.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-expanded',String(b===btn)));
 try{sm.focus({preventScroll:true})}catch(_){sm.focus()}}
function close(refocus){if(!isOpen)return;isOpen=false;sm.hidden=true;
 document.querySelectorAll('[data-st]').forEach(b=>b.setAttribute('aria-expanded','false'));
 if(refocus&&anchor){try{anchor.focus({preventScroll:true})}catch(_){}}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;
 e.preventDefault();if(isOpen&&anchor===b)close(false);else open(b)});
document.addEventListener('pointerdown',e=>{if(isOpen&&!sm.contains(e.target)&&!e.target.closest('[data-st]'))close(false)});
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!isOpen)return;
 if(view!=='m')setView('m');else close(true);e.stopPropagation()},true);
addEventListener('resize',place);
addEventListener('scroll',()=>{if(isOpen)place()},{passive:true});

$s('smx').onclick=()=>close(true);
$s('smb').onclick=()=>{const w=view;setView('m');$s(w==='n'?'smn0':'sma0').focus({preventScroll:true})};
$s('sma0').onclick=()=>{setView('a');$s('smb').focus({preventScroll:true})};
$s('smn0').onclick=()=>{setView('n');$s('smb').focus({preventScroll:true})};

/* jazyk */
sm.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{if(S.lang!==b.dataset.lang)setLang(b.dataset.lang);paint();place()});
/* téma: farba sa zmení hneď, nič sa neprekrýva */
sm.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{S.th=TH[+b.dataset.th];apply();save();paint()});
/* písmo */
$s('fsm').onclick=()=>{fs(-1);paint()};
$s('fsp').onclick=()=>{fs(1);paint()};
$s('fsv').onclick=()=>{S.fs=FS0;apply();save();paint()};
/* zvuk */
const SND=window.Snd;
$s('swsfx').onclick=()=>{S.sfx=(S.sfx===false);save();paint();if(S.sfx&&SND)SND.sfx('on')};
$s('swtka').onclick=()=>{S.tkauto=(S.tkauto===false);save();paint();if(SND)SND.sfx('tick')};
$s('swhint').onclick=()=>{S.hints=(S.hints===false);save();paint();if(SND)SND.sfx('tick');if($s('cc')&&$s('cc').classList.contains('on'))ccR()};
$s('swmus').onclick=()=>{S.mus=!S.mus;save();paint();place();if(SND){SND.music(S.mus);SND.sfx('tick')}};
$s('mvol').oninput=e=>{const v=+e.target.value;S.mv=v/100;e.target.style.setProperty('--p',v+'%');e.target.setAttribute('aria-valuetext',v+' %');if(SND)SND.vol()};
$s('mvol').onchange=()=>save();
/* vymazanie postupu */
$s('smc').onclick=()=>{close(false);ask(T().q,T().y,T().n,()=>{
 S.b={};
 try{localStorage.removeItem('evershade.itw.v1');sessionStorage.setItem('evershade.cleared','1')}catch(_){}
 save();location.reload()})};
try{if(sessionStorage.getItem('evershade.cleared')){sessionStorage.removeItem('evershade.cleared');setTimeout(()=>toast(T().done),350)}}catch(_){}

/* po zmene jazyka sa premaľujú aj texty v okne */
const l0=applyLang;applyLang=function(){const r=l0.apply(this,arguments);try{paint()}catch(e){}return r};
paint();
})();
