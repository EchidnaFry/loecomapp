/* ===== Zvuk: jemné fantasy cvaknutia + pokojná hudba na pozadí =====
   Všetko sa generuje priamo v prehliadači (Web Audio), takže netreba žiadne zvukové súbory,
   funguje to offline a nič sa nesťahuje. Nastavenia: S.sfx (zvuky tlačidiel, predvolene zapnuté),
   S.mus (hudba, predvolene vypnutá), S.mv (hlasitosť hudby 0–1). Ovládanie je v paneli Nastavenia (settings.js).
   Prehliadače pustia zvuk až po prvom ťuknutí, preto sa kontext vytvára lenivo pri prvom geste.
   Pozor: S je v app.js deklarované cez let, takže NIE JE vlastnosťou window. Čítame ho cez getS(). */
(function(){
const AC=window.AudioContext||window.webkitAudioContext;
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const mtof=m=>440*Math.pow(2,(m-69)/12);
const getS=()=>{try{return typeof S!=='undefined'?S:null}catch(_){return null}};
const sfxOn=()=>{const s=getS();return !s||s.sfx!==false};
const musOn=()=>{const s=getS();return !!(s&&s.mus)};
const noiseCache=new WeakMap();
function noise(c){let b=noiseCache.get(c);if(!b){const n=Math.floor(c.sampleRate*1);b=c.createBuffer(1,n,c.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;noiseCache.set(c,b)}return b}
function impulse(c,sec,dec){const n=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,n,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,dec)}return b}
function env(g,t,peak,att,dur){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+dur)}

/* ---------- zvuky tlačidiel: krátke sklenené „cink“ + jemné drevené cvaknutie ---------- */
function tone(c,o,t,f,vol,dur,type){const x=c.createOscillator(),g=c.createGain();x.type=type||'sine';x.frequency.value=f;
 env(g,t,vol,.003,dur);x.connect(g);g.connect(o);x.start(t);x.stop(t+dur+.03)}
function chime(c,o,t,f,vol,dur){tone(c,o,t,f,vol,dur);tone(c,o,t,f*2.76,vol*.28,dur*.55);tone(c,o,t,f*5.4,vol*.08,dur*.3)}
function knock(c,o,t,vol,lp){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=noise(c);
 f.type='lowpass';f.frequency.value=lp||2200;env(g,t,vol,.002,.022);s.connect(f);f.connect(g);g.connect(o);s.start(t,Math.random()*.8,.04)}
const TICKS=[1175,1397,1568,1760];/* d, f, g, a: pentatonika, ladí s hudbou */
const SFX={
 tick(c,o,t){chime(c,o,t,pick(TICKS)*rnd(.99,1.01),.085,.16);knock(c,o,t,.035)},
 soft(c,o,t){chime(c,o,t,659*rnd(.99,1.01),.09,.2);tone(c,o,t,330,.05,.1,'triangle');knock(c,o,t,.03,1500)},
 choice(c,o,t){tone(c,o,t,150,.2,.11);knock(c,o,t,.04,1000);chime(c,o,t+.035,880,.08,.28);chime(c,o,t+.11,1175,.07,.36)},
 on(c,o,t){chime(c,o,t,880,.08,.2);chime(c,o,t+.08,1319,.08,.3)},
 off(c,o,t){chime(c,o,t,1319,.07,.2);chime(c,o,t+.08,880,.07,.3)}
};

/* ---------- hudba: pokojná fantasy melódia (d mol), harfa + mäkký pad + zvonivá melódia ----------
   Žiadny šum ani vietor. 8-taktová slučka, 66 úderov za minútu. Všetko sa plánuje dopredu (pump). */
const BEAT=60/66;
const PROG=[
 {b:38,n:[50,57,62,65,69],p:[50,57,62,65]},/* Dm */
 {b:34,n:[46,53,58,62,65],p:[46,53,58,62]},/* B♭ */
 {b:41,n:[53,60,65,69,72],p:[53,60,65,69]},/* F */
 {b:36,n:[48,55,60,64,67],p:[48,55,60,64]},/* C */
 {b:38,n:[50,57,62,65,69],p:[50,57,62,65]},/* Dm */
 {b:43,n:[43,55,58,62,67],p:[43,55,58,62]},/* Gm */
 {b:34,n:[46,53,58,62,65],p:[46,53,58,62]},/* B♭ */
 {b:36,n:[48,55,60,64,67],p:[48,55,60,64]} /* C */
];
const ARP=[0,1,2,3,4,3,2,1];
/* melódia: [začiatok v dobách, tón, dĺžka v dobách] pre každý takt */
const MEL=[
 [[0,74,1.5],[1.5,72,.5],[2,69,2]],
 [[0,70,1.5],[1.5,69,.5],[2,65,2]],
 [[0,72,1],[1,69,1],[2,72,1],[3,77,1]],
 [[0,76,2],[2,72,1],[3,67,1]],
 [[0,74,1.5],[1.5,77,.5],[2,76,1],[3,74,1]],
 [[0,74,1],[1,70,1],[2,67,2]],
 [[0,70,1],[1,74,1],[2,72,1],[3,70,1]],
 [[0,72,1],[1,69,1],[2,67,2]]
];
function buildMusic(c,out,rev){
 const live=[];/* {o, end} – aby sa dalo všetko naraz zastaviť */
 const now=c.currentTime;
 const to=(g,wet)=>{g.connect(out);const s=c.createGain();s.gain.value=wet==null?.5:wet;g.connect(s);s.connect(rev)};
 /* ozvena pre melódiu a harfu (stlmená, aby neznela ostro) */
 const dl=c.createDelay(2),fb=c.createGain(),dlp=c.createBiquadFilter(),dlo=c.createGain();
 dl.delayTime.value=BEAT*.75;fb.gain.value=.3;dlp.type='lowpass';dlp.frequency.value=2200;dlo.gain.value=.4;
 dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(dlo);to(dlo,.4);
 const track=(o,end)=>{live.push({o,end});return o};
 function pluck(t,m,vel,pan){const f=mtof(m),g=c.createGain(),o1=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain();
  o1.type='sine';o2.type='sine';o1.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.22;
  const dur=2.2;env(g,t,.075*vel,.005,dur);o1.connect(g);o2.connect(g2);g2.connect(g);
  let p=g;if(c.createStereoPanner){const sp=c.createStereoPanner();sp.pan.value=pan;g.connect(sp);p=sp}
  to(p,.55);p.connect(dl);
  o1.start(t);o2.start(t);o1.stop(t+dur+.1);o2.stop(t+dur+.1);track(o1,t+dur+.1);track(o2,t+dur+.1)}
 function pad(t,m,dur,vol){const f=mtof(m);
  [-4,4].forEach(d=>{const o=c.createOscillator(),g=c.createGain(),lp=c.createBiquadFilter();
   o.type='triangle';o.frequency.value=f;o.detune.value=d;lp.type='lowpass';lp.frequency.value=1200;lp.Q.value=.3;
   const a=1.4,r=1.8;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+dur-.2);g.gain.linearRampToValueAtTime(.0001,t+dur+r);
   o.connect(lp);lp.connect(g);to(g,.6);o.start(t);o.stop(t+dur+r+.1);track(o,t+dur+r+.1)})}
 function bass(t,m,dur){const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=mtof(m+12);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.07,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);to(g,.15);o.start(t);o.stop(t+dur+.1);track(o,t+dur+.1)}
 function lead(t,m,beats){const f=mtof(m),dur=Math.max(.5,beats*BEAT),o=c.createOscillator(),o2=c.createOscillator(),g=c.createGain(),g2=c.createGain();
  o.type='sine';o2.type='triangle';o.frequency.value=f;o2.frequency.value=f*2;g2.gain.value=.12;
  const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=5;lg.gain.value=3;lfo.connect(lg);lg.connect(o.detune);
  const pk=.07;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(pk,t+.05);g.gain.setTargetAtTime(pk*.55,t+.1,.5);
  g.gain.setValueAtTime(pk*.5,t+dur);g.gain.exponentialRampToValueAtTime(.0001,t+dur+.9);
  o.connect(g);o2.connect(g2);g2.connect(g);to(g,.7);g.connect(dl);
  const end=t+dur+1;o.start(t);o2.start(t);lfo.start(t);o.stop(end);o2.stop(end);lfo.stop(end);track(o,end);track(o2,end);track(lfo,end)}
 const st={t:now+.4,bar:0,cycle:0,melody:true};
 function bar(t){const ch=PROG[st.bar%PROG.length],bl=BEAT*4;
  bass(t,ch.b,bl*.95);
  ch.p.forEach((m,k)=>pad(t+k*.04,m,bl,.014));
  ARP.forEach((ix,k)=>{const tt=t+k*BEAT/2+rnd(-.008,.008);pluck(tt,ch.n[ix],(k%4===0?1:.7)*rnd(.85,1),rnd(-.5,.5))});
  if(st.melody)MEL[st.bar%MEL.length].forEach(n=>lead(t+n[0]*BEAT+rnd(0,.02),n[1],n[2]));
  st.bar++;if(st.bar%PROG.length===0){st.cycle++;st.melody=Math.random()<.75}
  st.t+=bl}
 return{pump(until){while(st.t<until)bar(st.t);const n=c.currentTime;for(let i=live.length-1;i>=0;i--)if(live[i].end<n)live.splice(i,1)},
  stop(){live.forEach(v=>{try{v.o.stop()}catch(_){}});live.length=0}}}

/* ---------- ovládanie ---------- */
let ctx=null,sfxBus,musBus,rev,music=null,timer=null,pend=null;
const volGain=()=>{const s=getS(),v=(s&&s.mv!=null)?s.mv:.5;return v*v*1.6};
function ensure(){if(ctx)return ctx;if(!AC)return null;
 try{ctx=new AC()}catch(_){return null}
 const master=ctx.createGain(),comp=ctx.createDynamicsCompressor();master.connect(comp);comp.connect(ctx.destination);
 sfxBus=ctx.createGain();sfxBus.gain.value=.55;sfxBus.connect(master);
 musBus=ctx.createGain();musBus.gain.value=0;musBus.connect(master);
 const cv=ctx.createConvolver(),tone=ctx.createBiquadFilter();cv.buffer=impulse(ctx,2.8,2.6);tone.type='lowpass';tone.frequency.value=2600;
 rev=ctx.createGain();rev.gain.value=.5;rev.connect(cv);cv.connect(tone);tone.connect(musBus);
 return ctx}
function startMusic(){const c=ensure();if(!c)return;if(c.state==='suspended')c.resume();
 if(pend){clearTimeout(pend.to);pend.m.stop();pend=null}
 if(!music)music=buildMusic(c,musBus,rev);
 musBus.gain.cancelScheduledValues(c.currentTime);musBus.gain.setTargetAtTime(volGain(),c.currentTime,1.2);
 clearInterval(timer);const m=music;m.pump(c.currentTime+6);timer=setInterval(()=>{if(c.state==='running')m.pump(c.currentTime+6)},1000)}
function stopMusic(){if(!music||!ctx)return;const m=music;music=null;clearInterval(timer);
 musBus.gain.cancelScheduledValues(ctx.currentTime);musBus.gain.setTargetAtTime(0,ctx.currentTime,.5);
 pend={m,to:setTimeout(()=>{m.stop();pend=null},2500)}}
function play(kind){if(!sfxOn())return;const f=SFX[kind];if(!f)return;const c=ensure();if(!c)return;
 if(c.state==='suspended')c.resume();f(c,sfxBus,c.currentTime+.005)}

window.Snd={
 sfx:play,
 music(on){if(on)startMusic();else stopMusic()},
 vol(){if(ctx&&music)musBus.gain.setTargetAtTime(volGain(),ctx.currentTime,.08)},
 _t:{buildMusic,SFX,impulse,volGain}};

/* kliknutia: tlačidlá, karty, odkazy a voľby v príbehu. Počúvame vo fáze „capture“, aby to
   nezastavil ani prekreslenie obrazovky, ani iný obslužný kód. */
const CLICKABLE='button,a[data-g],a[data-p],a[data-go],a[data-pg],.rlo,.mc,.sc,.ch[data-g],.fo,summary,[role=button]';
document.addEventListener('click',e=>{if(!sfxOn())return;
 const el=e.target.closest&&e.target.closest(CLICKABLE);
 if(!el||el.disabled||el.matches('[role=switch]'))return;
 play(el.matches('.gb,.ch[data-g],a[data-g]')?'choice':el.matches('.mc,.sc,.fo')?'soft':'tick')},true);
/* prehliadač pustí zvuk až po geste: hudba sa rozbehne pri prvom ťuknutí (ak je v nastaveniach zapnutá) */
function unlock(){if(musOn()&&!music)startMusic();else if(ctx&&ctx.state==='suspended'&&!document.hidden)ctx.resume()}
['pointerdown','keydown','touchend'].forEach(ev=>addEventListener(ev,unlock,{passive:true}));
document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden)ctx.suspend();else if(musOn()||sfxOn())ctx.resume()});
})();
