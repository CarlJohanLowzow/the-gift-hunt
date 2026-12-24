// Bogstavlaasen, der vises naar gaven er aaben.
const LYS=6;
let ALFABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
let gaet=null;
const bogstaver=s=>[...new Set([...s].filter(c=>ALFABET.includes(c)))];
function startGaet(){
 const mangler=!valgt.gemmested.trim();
 gaet={ord:(mangler?'Not decided yet':valgt.gemmested).trim().toLocaleUpperCase('da'),brugt:new Set(),fejl:0,lys:LYS,slut:false,besked:''};
 // The Danish letters only appear when a hiding place needs them.
 ALFABET='ABCDEFGHIJKLMNOPQRSTUVWXYZ'+(/[ÆØÅ]/.test(gaet.ord)?'ÆØÅ':'');
 $('#spor').textContent=valgt.spor||'';$('#spor').hidden=!valgt.spor;
 $('#gaetTest').hidden=!mangler;
 $('#keys').replaceChildren(...[...ALFABET].map(c=>{
  const b=document.createElement('button');b.textContent=c;b.dataset.c=c;b.onclick=()=>proev(c);return b}));
 tegnGaet()
}
function tegnGaet(nyt=''){
 const g=gaet;
 $('#word').replaceChildren(...g.ord.split(/\s+/).map(w=>{
  const d=document.createElement('div');
  for(const c of w){
   const s=document.createElement('span'),skjult=ALFABET.includes(c)&&!g.brugt.has(c);
   s.textContent=skjult?'':c;s.className=!ALFABET.includes(c)?'sign':skjult?'':'open'+(nyt===c?' new':'');d.append(s)}
  return d}));
 $('#word').style.setProperty('--n',Math.max(...g.ord.split(/\s+/).map(w=>w.length)));
 $('#word').setAttribute('aria-label',[...g.ord].map(c=>ALFABET.includes(c)&&!g.brugt.has(c)?'blank':c).join(' '));
 $('#lights').innerHTML=Array.from({length:LYS},(_,i)=>'<i class="'+(i<g.lys?'':'out')+'"></i>').join('');
 $('#lights').setAttribute('aria-label',g.lys+' of '+LYS+' lights left');
 for(const b of $('#keys').children){const c=b.dataset.c,u=g.brugt.has(c);b.disabled=u||g.slut;b.className=u?(g.ord.includes(c)?'hit':'miss'):''}
 const n=g.fejl>=4?2:g.fejl>=2?1:0,h=valgt.hints.slice(0,n).at(-1);
 $('#hint').textContent=[g.besked,h?'Hint: '+h:''].filter(Boolean).join(' ')||'Guess a letter. A wrong guess puts out a light.'
}
function proev(c){
 const g=gaet;if(!g||g.slut||g.brugt.has(c))return;
 g.brugt.add(c);g.besked='';
 if(g.ord.includes(c)){tone(76,.5,.13);tone(83,.6,.1,.09)}
 else{
  g.fejl++;g.lys--;tone(45,.3,.16,0,'triangle',60);
  if(!g.lys){
   // Ingen kan tabe: naar lysene er slukket, foraeres et bogstav.
   const c2=bogstaver(g.ord).find(x=>!g.brugt.has(x));
   g.brugt.add(c2);g.lys=LYS;g.besked='Here is a free letter: '+c2+'.';c=c2;fanfare([67,72])
  }
 }
 g.slut=bogstaver(g.ord).every(x=>g.brugt.has(x));
 tegnGaet(c);
 if(g.slut)setTimeout(()=>{if(state==='guess'&&gaet===g)go('found')},1150)
}
addEventListener('keydown',e=>{
 if(state!=='guess'||e.metaKey||e.ctrlKey||e.altKey)return;
 const c=e.key.toLocaleUpperCase('da');if(c.length===1&&ALFABET.includes(c)){e.preventDefault();proev(c)}
});
