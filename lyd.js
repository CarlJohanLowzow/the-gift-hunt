// Music and sound effects. Files in lyd/ are used when they exist; otherwise the
// game plays its own synthesised sounds.
const LYDFILER={jul:'lyd/jul.mp3',tur:'lyd/tur.mp3',bank:'lyd/bank.mp3',sang:'lyd/patrick-sang.mp3'};
// Start et stykke inde i musikken (sekunder), fx ved omkvaedet.
const LYDSTART={jul:0,tur:0,bank:0,sang:0};
const LYDSTYRKE={jul:.75,tur:.8,bank:1.4,sang:.85};
const lydData={},lydBuf={};
let lydMode='',lydNode=null,effekter=[],synthStep=0,noiseBuf=null;
for(const k in LYDFILER)lydData[k]=(window.laasOp?laasOp(LYDFILER[k]):fetch(LYDFILER[k]).then(r=>r.ok?r.arrayBuffer():null)).catch(()=>null);
let lydKlar=false;
function hentLyd(){
 if(lydKlar||!ctx)return;lydKlar=true;
 for(const k in lydData)lydData[k].then(a=>a&&ctx.decodeAudioData(a)).then(b=>{
  if(!b)return;lydBuf[k]=b;if(lydMode===k&&!lydNode)spilMusik(k,true)
 }).catch(()=>{})
}
function afspil(k,loop=false){
 const o=ctx.createBufferSource(),g=ctx.createGain();o.buffer=lydBuf[k];o.loop=loop;
 const s=Math.min(LYDSTART[k],Math.max(0,o.buffer.duration-1));if(loop)o.loopStart=s;
 g.gain.value=LYDSTYRKE[k];o.connect(g).connect(master);o.start(0,s);return {o,g}
}
function sluk(n,time=.5){if(!n)return;try{n.g.gain.setTargetAtTime(0,ctx.currentTime,time/4);n.o.stop(ctx.currentTime+time)}catch(e){}}
function spilMusik(mode,force){
 if(mode===lydMode&&!force)return;
 sluk(lydNode,mode?.6:.12);lydNode=null;lydMode=mode;synthStep=0;if(ctx)nextBeat=ctx.currentTime+.08;
 if(ctx&&lydBuf[mode])lydNode=afspil(mode,true)
}
function stopEffekter(){effekter.forEach(e=>sluk(e,.25));effekter=[];window.speechSynthesis?.cancel()}
// Plays one effect and returns how long it lasts.
function effekt(k){
 if(!ctx||!lydBuf[k])return 0;
 effekter.push(afspil(k));return lydBuf[k].duration-LYDSTART[k]
}
function stoej(len,vol,delay,freq,type='highpass'){
 if(!ctx||!playing)return;
 if(!noiseBuf){noiseBuf=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),t0=ctx.currentTime+delay;
 o.buffer=noiseBuf;f.type=type;f.frequency.value=freq;v.gain.setValueAtTime(vol,t0);v.gain.exponentialRampToValueAtTime(.0001,t0+len);
 o.connect(f).connect(v).connect(master);o.start(t0,Math.random()*.4);o.stop(t0+len+.02)
}
// "Jingle Bells" (1857, public domain): [note, beats]
const KLOKKER=(()=>{
 const a=[[76,1],[76,1],[76,2],[76,1],[76,1],[76,2],[76,1],[79,1],[72,1.5],[74,.5],[76,4],[77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5]];
 const out={},put=(l,s)=>{for(const [n,b] of l){out[s]=n;s+=b*2}return s};
 let s=put(a,0);s=put([[76,1],[74,1],[74,1],[76,1],[74,2],[79,2]],s);s=put(a,s);put([[79,1],[79,1],[77,1],[74,1],[72,4]],s);return out
})();
const KLOKKEBAS=[48,48,48,48,53,48,50,55,48,48,48,48,53,48,55,48];
function julTrin(i,at){
 const s=i%128,n=KLOKKER[s],b=KLOKKEBAS[s>>3];
 if(n){tone(n,.9,.27,at);tone(n+12,.6,.09,at,'triangle')}
 if(s%8===0)tone(b,.5,.28,at,'triangle');if(s%8===4)tone(b+7,.4,.19,at,'triangle');
 if(s%4===2)for(const k of [12,16,19])tone(b+k,.22,.05,at,'triangle');
 stoej(.05,s%2?.035:.07,at,7000)
}
// An original hard beat that holds the place until tur.mp3 is added.
const TURBAS=[33,0,0,33,0,0,36,0,0,0,33,0,31,0,0,0, 33,0,0,33,0,0,40,0,0,0,38,0,36,0,35,0];
function turTrin(i,at){
 const s=i%32,b=TURBAS[s];
 if(s%16===0||s%16===6||s%16===10)tone(43,.26,.5,at,'sine',38);
 if(b){tone(b,.42,.32,at,'triangle');tone(b+12,.2,.07,at,'sawtooth')}
 if(s%16===8){stoej(.17,.3,at,1500);stoej(.08,.2,at,900,'bandpass')}
 if(s%2===0||s%16>12)stoej(.035,.085,at,8500);
 if(i%64>31){const m={0:69,3:72,6:71,10:69,14:64,16:69,19:72,22:76,26:74,30:71}[s];if(m)tone(m,.3,.045,at,'square')}
}
function musik(){
 if(!ctx)return;
 hentLyd();
 if(lydNode)lydNode.g.gain.setTargetAtTime(paused?0:LYDSTYRKE[lydMode],ctx.currentTime,.05);
 if(!playing||paused||document.hidden||lydNode||!['jul','tur'].includes(lydMode))return;
 if(nextBeat<ctx.currentTime)nextBeat=ctx.currentTime+.03;
 while(nextBeat<ctx.currentTime+.14){
  const at=nextBeat-ctx.currentTime;lydMode==='jul'?julTrin(synthStep,at):turTrin(synthStep,at);
  synthStep++;nextBeat+=lydMode==='jul'?.15:.107
 }
}
document.addEventListener('visibilitychange',()=>{if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})});
// Browsers only allow sound after the first tap.
// Safari only accepts a finished tap, and may pause the sound after a call or a locked screen.
for(const e of ['pointerdown','touchend','click'])addEventListener(e,()=>{if(playing&&(!ctx||ctx.state!=='running')){initSound();hentLyd()}},{capture:true,passive:true});
addEventListener('gesturestart',e=>e.preventDefault());
function sig(tekst,rate,pitch){
 if(!playing||!window.speechSynthesis)return;
 const u=new SpeechSynthesisUtterance(tekst);u.lang='en-US';u.rate=rate;u.pitch=pitch;u.volume=1;speechSynthesis.speak(u)
}
function bankLyd(){
 // The file holds both the knocks and the shout.
 const d=effekt('bank');if(d)return Math.min(9,d+.05);
 for(const at of [0,.17,.34,.51,.95,1.12,1.29,1.46]){tone(45,.17,.6,at,'triangle',52);stoej(.07,.4,at,420,'lowpass')}
 setTimeout(()=>{if(state==='knock')sig('Open up!',1.05,.35)},1750);
 return 2.9
}
function braeg(at=0){
 if(!ctx||!playing)return;
 const o=ctx.createOscillator(),v=ctx.createGain(),l=ctx.createOscillator(),g=ctx.createGain(),t0=ctx.currentTime+at;
 o.type='sawtooth';o.frequency.setValueAtTime(330,t0);o.frequency.linearRampToValueAtTime(265,t0+.9);l.frequency.value=13;g.gain.value=38;l.connect(g).connect(o.frequency);
 const f=ctx.createBiquadFilter();f.type='bandpass';f.frequency.value=1100;f.Q.value=1.1;
 v.gain.setValueAtTime(.0001,t0);v.gain.exponentialRampToValueAtTime(.5,t0+.06);v.gain.setValueAtTime(.5,t0+.6);v.gain.exponentialRampToValueAtTime(.0001,t0+.95);
 o.connect(f).connect(v).connect(master);o.start(t0);l.start(t0);o.stop(t0+1);l.stop(t0+1)
}
// The song begins just before the shout of "Patrick" and plays until the present is opened.
const PATRICK={fra:.66,til:1.5};
function gedSynger(){
 spilMusik('sang');if(lydBuf.sang)return;
 braeg(.5);[60,64,67,64,65,69,67,0,60,64,67,72,71,67,72].forEach((n,i)=>{if(n){tone(n,.26,.13,1.6+i*.19,'square');tone(n-24,.2,.16,1.6+i*.19,'triangle')}})
}
