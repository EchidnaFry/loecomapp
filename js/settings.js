/* ===== Nastavenia =====
   Jedno koliesko hore na každej obrazovke (tlačidlá s atribútom data-st) otvorí malé okno pod ikonou:
   jazyk, téma, veľkosť písma, offline a inštalácia (logika je v install.js), vymazanie postupu, o aplikácii.
   Okno nemá tmavý podklad, takže zmenu témy a písma vidno hneď v texte za ním. */
(function(){
const TT={
 sk:{t:'NASTAVENIA',lang:'JAZYK',th:'TÉMA',fs:'PÍSMO',
  thn:['Auto','Tmavá','Sépia','Svetlá'],fsm:'Zmenšiť písmo',fsp:'Zväčšiť písmo',fsr:'Obnoviť pôvodnú veľkosť písma',
  snd:'ZVUK TLAČIDIEL',mus:'HUDBA NA POZADÍ',vol:'HLASITOSŤ',
  clr:'Vymazať uložený postup',clrs:'História, záložky a tracker vo všetkých knihách',
  abt:'O aplikácii',abts:'Práva a ukladanie dát',ver:'Verzia',back:'Späť',close:'Zavrieť',open:'Nastavenia',
  q:'Vymazať postup, históriu, záložky a tracker vo všetkých knihách? Nastavenia zostanú. Toto sa nedá vrátiť.',y:'Vymazať',n:'Zrušiť',done:'Uložený postup je vymazaný.',
  ab:'<h3>Lands of Evershade<br>Companion App</h3>'+
   '<p>Fanúšikovský sprievodca svetom Evershade: príbehy, tvorba postavy, pravidlá, komiks a Player’s Handbook. Po slovensky aj po anglicky a bez internetu.</p>'+
   '<p><b>Neoficiálny projekt.</b> Nie je spojený s tvorcami ani vydavateľmi Lands of Evershade. Pôvodné herné materiály, ilustrácie a názvy patria ich vlastníkom.</p>'+
   '<p><b>Tvoje dáta zostávajú u teba.</b> Postup, záložky a nastavenia sa ukladajú iba v tomto prehliadači. Nie je potrebný účet a nič sa neposiela na server. Ak vymažeš dáta prehliadača, zmažú sa aj ony.</p>'+
   '<p class="smf">Písma Alegreya a Cinzel (SIL Open Font License).</p>'},
 en:{t:'SETTINGS',lang:'LANGUAGE',th:'THEME',fs:'TEXT',
  thn:['Auto','Dark','Sepia','Light'],fsm:'Smaller text',fsp:'Larger text',fsr:'Reset text size',
  snd:'BUTTON SOUNDS',mus:'BACKGROUND MUSIC',vol:'VOLUME',
  clr:'Clear saved progress',clrs:'History, bookmarks and tracker in every book',
  abt:'About',abts:'Rights and how data is stored',ver:'Version',back:'Back',close:'Close',open:'Settings',
  q:'Clear progress, history, bookmarks and tracker in every book? Your settings stay. This cannot be undone.',y:'Clear',n:'Cancel',done:'Saved progress cleared.',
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
 $s('smt').textContent=view==='a'?x.abt.toUpperCase():x.t;
 $s('sml1').textContent=x.lang;$s('sml2').textContent=x.th;$s('sml3').textContent=x.fs;
 $s('smb').setAttribute('aria-label',x.back);$s('smx').setAttribute('aria-label',x.close);
 document.querySelectorAll('[data-st]').forEach(b=>{b.setAttribute('aria-label',x.open);b.title=x.open});
 const en=S.lang==='en';
 sm.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.lang==='en')===en)));
 const ti=Math.max(0,TH.indexOf(S.th||''));
 sm.querySelectorAll('[data-th]').forEach(b=>{const i=+b.dataset.th;b.setAttribute('aria-pressed',String(i===ti));
  b.querySelector('.thn').textContent=x.thn[i];b.setAttribute('aria-label',t('th')[i])});
 $s('sml4').textContent=x.snd;$s('sml5').textContent=x.mus;$s('sml6').textContent=x.vol;
 $s('swsfx').setAttribute('aria-checked',String(S.sfx!==false));$s('swsfx').setAttribute('aria-label',x.snd);
 $s('swmus').setAttribute('aria-checked',String(!!S.mus));$s('swmus').setAttribute('aria-label',x.mus);
 {const v=Math.round((S.mv==null?.5:S.mv)*100),r=$s('mvol');$s('smvr').hidden=!S.mus;r.value=v;r.style.setProperty('--p',v+'%');r.setAttribute('aria-label',x.vol);r.setAttribute('aria-valuetext',v+' %')}
 const fm=$s('fsm'),fp=$s('fsp'),fv=$s('fsv');
 fm.setAttribute('aria-label',x.fsm);fp.setAttribute('aria-label',x.fsp);
 fm.disabled=S.fs<=FMIN;fp.disabled=S.fs>=FMAX;
 fv.textContent=Math.round(S.fs/FS0*100)+' %';fv.setAttribute('aria-label',x.fsr);fv.title=x.fsr;
 const c=$s('smc'),a=$s('sma0');
 c.querySelector('b').textContent=x.clr;c.querySelector('small').textContent=x.clrs;
 a.querySelector('b').textContent=x.abt;a.querySelector('small').textContent=x.abts;
 $s('sma').innerHTML=x.ab+'<p class="smf">'+x.ver+' '+(window.APP_VERSION||'')+'</p>'}

/* poloha pod ikonou, ktorá okno otvorila */
function place(){if(!isOpen||!anchor)return;
 const r=anchor.getBoundingClientRect();
 if(r.bottom<0||r.top>innerHeight){close(false);return}
 const vw=document.documentElement.clientWidth,w=sm.offsetWidth,top=Math.round(r.bottom+8);
 sm.style.top=top+'px';
 sm.style.right=Math.max(10,Math.min(vw-r.right,vw-w-10))+'px';
 sm.style.maxHeight=Math.max(160,innerHeight-top-12)+'px'}

function setView(v){view=v;
 $s('smm').hidden=v!=='m';$s('sma').hidden=v!=='a';$s('smb').hidden=v!=='a';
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
 if(view==='a')setView('m');else close(true);e.stopPropagation()},true);
addEventListener('resize',place);
addEventListener('scroll',()=>{if(isOpen)place()},{passive:true});

$s('smx').onclick=()=>close(true);
$s('smb').onclick=()=>{setView('m');$s('sma0').focus({preventScroll:true})};
$s('sma0').onclick=()=>{setView('a');$s('smb').focus({preventScroll:true})};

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
