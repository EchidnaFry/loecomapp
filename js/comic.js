/* ===== KOMIKS ===== */
(function(){
const CMP=["assets/comic/01.jpg", "assets/comic/02.jpg", "assets/comic/03.jpg", "assets/comic/04.jpg", "assets/comic/05.jpg", "assets/comic/06.jpg", "assets/comic/07.jpg", "assets/comic/08.jpg", "assets/comic/09.jpg", "assets/comic/10.jpg", "assets/comic/11.jpg", "assets/comic/12.jpg", "assets/comic/13.jpg", "assets/comic/14.jpg", "assets/comic/15.jpg", "assets/comic/16.jpg", "assets/comic/17.jpg", "assets/comic/18.jpg", "assets/comic/19.jpg", "assets/comic/20.jpg", "assets/comic/21.jpg", "assets/comic/22.jpg", "assets/comic/23.jpg", "assets/comic/24.jpg", "assets/comic/25.jpg", "assets/comic/26.jpg", "assets/comic/27.jpg"];
const im=$('cmi'),pn=$('cmn');let cur=S.cp||1;
function page(n,sc){cur=Math.max(1,Math.min(CMP.length,n));im.src=CMP[cur-1];pn.value=cur;$('cmv').disabled=cur<=1;$('cmx').disabled=cur>=CMP.length;S.cp=cur;save();if(sc!==false)scrollTo(0,0)}
window.cmOpen=()=>{show('cm');page(S.cp||1,false)};
$('cmv').onclick=()=>page(cur-1);$('cmx').onclick=()=>page(cur+1);
pn.onchange=()=>page(+pn.value||1);
const zo=()=>zoomOpen(CMP,cur,n=>page(n,false));
im.addEventListener('click',zo);document.querySelector('[data-zoom="cm"]').onclick=zo;
let x0=null,y0=0;
im.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
im.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)page(cur+(dx<0?1:-1))});
document.addEventListener('keydown',e=>{if($('cm').classList.contains('on')&&document.activeElement!==pn){if(e.key==='ArrowRight')page(cur+1);if(e.key==='ArrowLeft')page(cur-1)}});
})();
