/* ===== PRAVIDLÁ (rulebook: vyhľadávač + strany) ===== */
(function(){
const D=RULES_D;  // dáta: js/data/rules-data.js
const RLP=["assets/rulebook/01.jpg", "assets/rulebook/02.jpg", "assets/rulebook/03.jpg", "assets/rulebook/04.jpg", "assets/rulebook/05.jpg", "assets/rulebook/06.jpg", "assets/rulebook/07.jpg", "assets/rulebook/08.jpg", "assets/rulebook/09.jpg", "assets/rulebook/10.jpg", "assets/rulebook/11.jpg", "assets/rulebook/12.jpg", "assets/rulebook/13.jpg", "assets/rulebook/14.jpg", "assets/rulebook/15.jpg", "assets/rulebook/16.jpg", "assets/rulebook/17.jpg", "assets/rulebook/18.jpg", "assets/rulebook/19.jpg", "assets/rulebook/20.jpg", "assets/rulebook/21.jpg", "assets/rulebook/22.jpg", "assets/rulebook/23.jpg", "assets/rulebook/24.jpg", "assets/rulebook/25.jpg", "assets/rulebook/26.jpg", "assets/rulebook/27.jpg", "assets/rulebook/28.jpg", "assets/rulebook/29.jpg", "assets/rulebook/30.jpg", "assets/rulebook/31.jpg", "assets/rulebook/32.jpg", "assets/rulebook/33.jpg", "assets/rulebook/34.jpg", "assets/rulebook/35.jpg", "assets/rulebook/36.jpg", "assets/rulebook/37.jpg", "assets/rulebook/38.jpg", "assets/rulebook/39.jpg", "assets/rulebook/40.jpg"];
const N=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const L=(a,b)=>S.lang==='en'?b:a;
const ENX=RULES_ENX;  // dáta: js/data/rules-data.js
const PE={"Základy": "Basics", "Exploration": "Exploration", "Rolls": "Rolls", "Postava": "Character", "Combat": "Combat", "Spoločníci": "Companions", "Setup": "Setup", "Dodatok": "Appendix"};
const TE={"Support v Combat": "Support in Combat", "Items v Combat": "Items in Combat", "Ikony a skratky": "Icons & abbreviations"};
const XT=o=>S.lang==='en'&&ENX[o.id]?ENX[o.id]:o.x,PT=o=>S.lang==='en'?(PE[o.part]||o.part):o.part,TTL=o=>S.lang==='en'?(TE[o.t]||o.t):o.t;
const byId={};
D.forEach(d=>{const o={id:d[0],t:d[1],p:d[2],part:d[3],x:d[4],a:d[5],see:d[6]?d[6].split(","):[]};
 o.tw=N(o.t).split(/\W+/).filter(Boolean);o.aw=N(o.a+" "+(TE[o.t]||"")).split(/\W+/).filter(Boolean);o.xw=N(o.x+" "+(ENX[o.id]||"")).split(/\W+/).filter(Boolean);byId[o.id]=o});
const R=Object.values(byId),out=$('rlo'),q=$('rlq'),info=$('rli'),pg=$('rlp'),pn=$('rln');
let cur=1,open=null;
function lev1(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,e=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++}else{if(++e>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++}}}return e+(a.length-i)+(b.length-j)<=1}
function score(o,tk){let s=0;for(const t of tk){let m=0;
 if(o.tw.some(w=>w.startsWith(t)))m=10;else if(o.aw.some(w=>w.startsWith(t)))m=8;else if(o.xw.some(w=>w.startsWith(t)))m=2;
 else if(t.length>=5&&[...o.tw,...o.aw].some(w=>lev1(t,w)))m=4;
 if(!m)return 0;s+=m}return s}
const E=s=>s.replace(/[&<>]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;"}[c]));
function hl(t,tk){const h=E(t);if(!tk.length)return h;return h.replace(new RegExp("("+tk.map(x=>x.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).join("|")+")","gi"),"<mark>$1</mark>")}
function snip(o,tk){const X=XT(o),n=N(X);let i=-1;for(const t of tk){i=n.indexOf(t);if(i>=0)break}if(i<0)return E(X.slice(0,110))+"…";const a=Math.max(0,i-40);return(a?"…":"")+hl(X.slice(a,a+120),tk)+"…"}
function card(o,tk,op){return `<div class="rlc${op?" o":""}"><button data-id="${o.id}" aria-expanded="${!!op}"><span class="rlpg">${L("str.","p.")} ${o.p}</span><span class="rlt1">${hl(TTL(o),tk)}</span><div class="rls">${op?PT(o):PT(o)+" – "+(tk.length?snip(o,tk):E(XT(o).slice(0,100))+"…")}</div></button><div class="rlb">${hl(XT(o),tk)}${o.see.length?`<span class="rlsee">${L("Pozri aj:","See also:")} ${o.see.filter(k=>byId[k]).map(k=>`<a data-go="${k}">${TTL(byId[k])}</a>`).join("")}</span>`:""}<a class="rlo" data-pg="${o.p}">${L("Otvoriť str. "+o.p+" v knihe","Open p. "+o.p+" in the book")}</a></div></div>`}
function render(){const tk=N(q.value).split(/\s+/).filter(Boolean);let h="";
 if(!tk.length){let last="";R.forEach(o=>{if(o.part!==last){h+=`<div class="rlp">${PT(o)}</div>`;last=o.part}h+=card(o,tk,o.id===open)});info.textContent=R.length+L(" sekcií · píš slovensky alebo anglicky"," sections · search in Slovak or English")}
 else{const r=R.map(o=>[score(o,tk),o]).filter(a=>a[0]>0).sort((a,b)=>b[0]-a[0]);h=r.map(a=>card(a[1],tk,r.length===1||a[1].id===open)).join("");info.textContent=r.length?r.length+L(" výsledkov"," results"):"";
  if(!r.length)h='<div class="rle">'+L('Nič som nenašiel. Skús jedno slovo, napr. „osud“, „reroll“, „cover“.','Nothing found. Try a single word, e.g. “fate”, “reroll”, “cover”.')+'</div>'}
 out.innerHTML=h}
function tab(r){$('rlr').style.display=r?"block":"none";$('rls').style.display=r?"none":"block";$('rlts').classList.toggle('pri',!r);$('rltr').classList.toggle('pri',r)}
function page(n){cur=Math.max(1,Math.min(RLP.length,n));pg.src=RLP[cur-1];pn.value=cur;$('rlv').disabled=cur<=1;$('rlx').disabled=cur>=RLP.length;S.rp=cur;save()}
function rlTr(){const tx=(el,v)=>{if(el&&el.lastChild&&el.lastChild.nodeType===3)el.lastChild.textContent=v};
 tx($("rlts"),L("HĽADAŤ","SEARCH"));q.placeholder=L("fate, cover, osud, kocky, smrť…","fate, cover, reroll, death, dice…");
 $("rlv").setAttribute("aria-label",L("Predošlá strana","Previous page"));$("rlx").setAttribute("aria-label",L("Ďalšia strana","Next page"));pn.setAttribute("aria-label",L("Číslo strany","Page number"));pg.alt=L("Strana rulebooku","Rulebook page");
 const TC={2:["Obsah","Contents"],7:["Základy","Basics"],11:["Postava","Character"],15:["Detailné pravidlá","Detailed rules"],20:["Combat","Combat"],28:["Príklad boja","Combat example"],40:["Dodatok","Appendix"]};
 document.querySelectorAll("#rlr .rltoc a[data-p]").forEach(a=>{const c=TC[a.dataset.p];if(c)a.textContent=L(c[0],c[1])});render()}
window.rlTr=rlTr;
window.rlOpen=()=>{show('rl');tab(false);rlTr()};
window.rlPage=n=>{show('rl');tab(true);rlTr();page(n)};
$('rlts').onclick=()=>{tab(false);scrollTo(0,0)};
$('rltr').onclick=()=>{tab(true);rlTr();page(S.rp||cur);scrollTo(0,0)};
$('rlv').onclick=()=>{page(cur-1);scrollTo(0,0)};$('rlx').onclick=()=>{page(cur+1);scrollTo(0,0)};
pn.onchange=()=>page(+pn.value||1);
const zo=()=>zoomOpen(RLP,cur,n=>page(n));
pg.addEventListener('click',zo);document.querySelector('[data-zoom="rl"]').onclick=zo;
$('rlr').addEventListener('click',e=>{const a=e.target.closest('[data-p]');if(a){page(+a.dataset.p);scrollTo(0,0)}});
q.addEventListener('input',()=>{open=null;render()});
out.addEventListener('click',e=>{const op=e.target.closest('[data-pg]');if(op){rlPage(+op.dataset.pg);return}
 const g=e.target.closest('[data-go]');if(g){q.value="";open=g.dataset.go;render();const c=out.querySelector('.rlc.o');if(c)c.scrollIntoView({block:'start'});return}
 const b=e.target.closest('button[data-id]');if(!b)return;open=open===b.dataset.id?null:b.dataset.id;const y=scrollY;render();scrollTo(0,y)});
document.addEventListener('keydown',e=>{if($('rlr').style.display==='block'&&$('rl').classList.contains('on')&&document.activeElement!==pn){if(e.key==='ArrowRight')page(cur+1);if(e.key==='ArrowLeft')page(cur-1)}});
cur=S.rp||1;
})();
