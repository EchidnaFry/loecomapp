/* ===== Zväčšovanie strán (komiks, rulebook) =====
   Pinch, dvojklik/dvojitý ťuk, ťahanie, koliesko myši, tlačidlá +/−.
   Pri nezväčšenej strane posun prstom doľava/doprava prelistuje stranu. */
(function(){
const el=document.getElementById('zm'),stage=document.getElementById('zms'),img=document.getElementById('zmg'),
 info=document.getElementById('zmi'),L=document.getElementById('zml'),R=document.getElementById('zmr');
const MAX=5,pts=new Map();
let pages=[],idx=0,onCh=null,s=1,tx=0,ty=0,pinch=null,pan=null,sw=null,lastTap=0,lastX=0,lastY=0,moved=false;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function lim(){const W=stage.clientWidth,H=stage.clientHeight,w=img.clientWidth*s,h=img.clientHeight*s;
 return [Math.max(0,(w-W)/2),Math.max(0,(h-H)/2)]}
function apply(){const [mx,my]=lim();tx=clamp(tx,-mx,mx);ty=clamp(ty,-my,my);
 img.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;
 const z=s>1.02;L.hidden=R.hidden=z;
 document.getElementById('zmo').disabled=s<=1.001;document.getElementById('zmp').disabled=s>=MAX-.001}
/* zoom okolo bodu (cx,cy) v súradniciach stage, relatívne k stredu */
function zoomAt(ns,cx,cy){ns=clamp(ns,1,MAX);const u=[(cx-tx)/s,(cy-ty)/s];s=ns;tx=cx-u[0]*s;ty=cy-u[1]*s;if(s<=1.001){s=1;tx=ty=0}apply()}
const ctr=e=>{const r=stage.getBoundingClientRect();return [e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2]};
function load(){s=1;tx=ty=0;img.style.transform='';img.src=pages[idx];info.textContent=(idx+1)+' / '+pages.length;
 L.disabled=idx<=0;R.disabled=idx>=pages.length-1;L.style.visibility=idx<=0?'hidden':'';R.style.visibility=idx>=pages.length-1?'hidden':'';
 [idx-1,idx+1].forEach(i=>{if(pages[i]){const p=new Image();p.src=pages[i]}});apply()}
function go(n){if(n<0||n>=pages.length)return;idx=n;load();if(onCh)onCh(idx+1)}
window.zoomOpen=(list,page,cb)=>{pages=list;idx=clamp(page-1,0,list.length-1);onCh=cb;
 el.classList.add('on');el.setAttribute('aria-hidden','false');document.documentElement.classList.add('zoomed');load()};
function close(){el.classList.remove('on');el.setAttribute('aria-hidden','true');document.documentElement.classList.remove('zoomed');pts.clear();pinch=pan=sw=null}
document.getElementById('zmc').onclick=close;
document.getElementById('zmp').onclick=()=>zoomAt(s*1.6,0,0);
document.getElementById('zmo').onclick=()=>zoomAt(s/1.6,0,0);
L.onclick=()=>go(idx-1);R.onclick=()=>go(idx+1);
img.addEventListener('load',apply);window.addEventListener('resize',()=>{if(el.classList.contains('on'))apply()});
document.addEventListener('keydown',e=>{if(!el.classList.contains('on'))return;
 if(e.key==='Escape')close();else if(e.key==='ArrowLeft'&&s<=1.02)go(idx-1);else if(e.key==='ArrowRight'&&s<=1.02)go(idx+1);
 else if(e.key==='+'||e.key==='=')zoomAt(s*1.4,0,0);else if(e.key==='-')zoomAt(s/1.4,0,0);else if(e.key==='0')zoomAt(1,0,0)});
stage.addEventListener('wheel',e=>{e.preventDefault();const [cx,cy]=ctr(e);zoomAt(s*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),cx,cy)},{passive:false});
stage.addEventListener('pointerdown',e=>{stage.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=false;
 if(pts.size===2){const [a,b]=[...pts.values()];pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,s:s,tx:tx,ty:ty,m:mid(a,b)};pan=sw=null}
 else if(pts.size===1){lastX=e.clientX;lastY=e.clientY;if(s>1.02){pan={x:e.clientX,y:e.clientY,tx:tx,ty:ty}}else sw={x:e.clientX,y:e.clientY}}});
function mid(a,b){const r=stage.getBoundingClientRect();return [(a[0]+b[0])/2-r.left-r.width/2,(a[1]+b[1])/2-r.top-r.height/2]}
stage.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);
 if(Math.hypot(e.clientX-lastX,e.clientY-lastY)>8)moved=true;
 if(pinch&&pts.size>=2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),m=mid(a,b);
  const ns=clamp(pinch.s*d/pinch.d,1,MAX),u=[(pinch.m[0]-pinch.tx)/pinch.s,(pinch.m[1]-pinch.ty)/pinch.s];
  s=ns;tx=m[0]-u[0]*s;ty=m[1]-u[1]*s;if(s<=1.001){s=1;tx=ty=0}apply()}
 else if(pan){tx=pan.tx+(e.clientX-pan.x);ty=pan.ty+(e.clientY-pan.y);apply()}});
function up(e){if(!pts.has(e.pointerId))return;const was=pts.size;pts.delete(e.pointerId);
 if(pinch&&pts.size<2){pinch=null;if(pts.size===1){const [p]=[...pts.values()];if(s>1.02)pan={x:p[0],y:p[1],tx:tx,ty:ty}}}
 if(was===1&&e.type==='pointerup'){
  if(sw&&s<=1.02){const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
   if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){go(idx+(dx<0?1:-1));sw=null;lastTap=0;return}}
  if(!moved){const now=Date.now();
   if(now-lastTap<320){const [cx,cy]=ctr(e);zoomAt(s>1.02?1:2.6,cx,cy);lastTap=0}else lastTap=now}}
 if(!pts.size)pan=sw=null}
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
/* tlačidlá lupy v komikse / rulebooku (otvárajú sa v comic.js a rules.js, ťuk na obrázok tiež) */
})();
