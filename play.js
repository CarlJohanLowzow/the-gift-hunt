// Floor coordinates are shared with the geometry in district.js and house.js.
let manualStart=false,walker=null;
const clampRange=(x,a,b)=>Math.max(a,Math.min(x,b));
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const point=(x,z)=>({x,z});
const bearing=(p,q)=>Math.atan2(q.x-p.x,p.z-q.z);
const angleMix=(a,b,k)=>a+Math.atan2(sin(b-a),cos(b-a))*k;
const flatPos=(x,z,y=0)=>V(entryX-hallZ+z,topY+y,entryZ-.022-x);
const hallSolids=[
 [-3.6,.18,-1.785,-1.576],[1.53,3.67,-1.785,-1.576],
 [-3.6,.993,-.03,.185],[2.539,3.72,-.03,.185],
 [2.598,3.667,-.562,0],[1.186,1.862,-2.368,-1.765],
 [-3.32,-1.985,.481,3.751,1.27],
 [-3.33,-2.821,4.63,6.65,2.47],[-2.94,-2.119,6.555,7.364,1.29],
 [-1.57,2.298,5.403,6.574,1.32],[-.551,1.39,4.921,7.061,1.02],
 [3.454,3.719,.83,5.614,2.57],[-3.61,3.71,7.365,7.9,.75]
].map(([a,b,c,d,h=4])=>({x:(a+b)/2,z:(c+d)/2,w:(b-a)/2,d:(d-c)/2,h,c:1,s:0}));
hallSolids.push({x:-2.291,z:4.415,r:.362,h:1.55});
function blockedAt(x,z,inside,r=inside?.284:.32,height=.35){
 if(inside){
  if(x< -3.272+r||x>3.548-r||z< -3.076+r||z>7.586-r)return true;
  if(z<.13&&x<.045+r&&z> -1.719-r)return true;
  if(z< -1.593&&x>3.054-r)return true;
 }else{
  if(x< -50.822+r||x>8.748-r||z>36.397-r||z<.35+r)return true;
  if(x< -14.36+r&&z<(x< -25.75+r?3.014+(-x-25.75)*.063:2.686)+r)return true;
  if(x> -2.732-r&&z>35.55-r)return true;
  if(Math.abs(x-doorX)<.975+r&&z<1.005+r)return true
 }
 const list=inside?hallSolids:streetSolids;
 for(let o of list){
  if(height>o.h+.116||height<(o.roof||0))continue;
  const dx=x-o.x,dz=z-o.z;
  if(o.r){if(dx*dx+dz*dz<(o.r+r)**2)return true}
  else if(Math.abs(dx*o.c-dz*o.s)<o.w+r&&Math.abs(dx*o.s+dz*o.c)<o.d+r)return true
 }
 return false
}
// The guide uses the same footprints as manual movement. Flood once from each goal,
// then choose visible points to avoid grid-shaped turns in the rendered trail.
const fields={};
function navField(inside){
 if(fields[+inside])return fields[+inside];
 const h=inside?.105:.29,X=inside?-3.36:-51,Z=inside?-3.15:0,W=inside?68:208,H=inside?105:128;
 const goal=inside?point(.69,4.136):point(doorX,1.76);
 const coord=i=>point(X+(i%W)*h,Z+Math.floor(i/W)*h);
 const grid=p=>Math.round((p.x-X)/h)+Math.round((p.z-Z)/h)*W;
 const score=new Int32Array(W*H).fill(-1),q=new Int32Array(W*H),parent=new Int32Array(W*H);
 for(let i=0;i<score.length;i++){const a=coord(i);if(blockedAt(a.x,a.z,inside,inside?.295:.349))score[i]=-2}
 let n=0,e=0;const start=grid(goal);q[e++]=start;score[start]=0;
 const dirs=[-W,1,W,-1,-W+1,W+1,W-1,-W-1];
 while(n<e){
  let a=q[n++];
  for(let s of dirs){
   const b=a+s;if(score[b]!==-1)continue;
   if(Math.abs(s)>1&&Math.abs(s)!==W){const v=s>0?W:-W;if(score[a+v]===-2||score[b-v]===-2)continue}
   score[b]=score[a]+1;parent[b]=a;q[e++]=b
  }
 }
 function direct(a,b){
  const k=Math.ceil(gap(a,b)/(inside?.034:.052));
  for(let i=1;i<=k;i++)if(blockedAt(mix(a.x,b.x,i/k),mix(a.z,b.z,i/k),inside))return false;
  return true
 }
 function from(p){
  if(direct(p,goal))return [goal];
  // Lead across the open stones on the fountain's east side, then between the hedges.
  const gate=point(3.008,9.81);
  if(!inside&&p.z>=gate.z&&direct(p,gate))return [gate,goal];
  let a=grid(p),best=Infinity,at=-1;
  for(let k=0;k<=7&&at<0;k++){
   for(let j=-k;j<=k;j++)for(let i=-k;i<=k;i++){
    let b=a+j*W+i;if(!(score[b]>=0))continue;
    let c=coord(b),d=gap(p,c)+score[b]*h*.12;
    if(d<best&&direct(p,c)){at=b;best=d}
   }
  }
  if(at<0)return [];
  let nodes=[point(p.x,p.z)];
  while(at!==start&&nodes.length<290){nodes.push(coord(at));at=parent[at]}
  nodes.push(goal);
  const corners=[];
  for(let i=0;i<nodes.length-1;){
   let j=nodes.length-1;
   while(j>i+1&&!direct(nodes[i],nodes[j]))j--;
   corners.push(nodes[j]);i=j
  }
  return corners
 }
 return fields[+inside]={goal,from,direct}
}
const dots=mk(scene),sparks=[];
for(let i=0;i<21;i++){
 const a=mk(dots);const light=flat(a,0,0,0,.53,.53,new T.MeshBasicMaterial({map:lightTex,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));
 const core=cyl(a,0,.009,0,.069,.069,.011,'!#ffe09a',10);core.castShadow=false;
 sparks.push(a)
}
dots.visible=false;
const closedBack=mk(room,.01,0,hallZ);closedBack.rotation.y=-PI/2;
box(closedBack,0,1.158,0,1.141,2.324,.074,taupe);
for(let j=0;j<5;j++)box(closedBack,0,.26+j*.446,-.048,.865,.314,.044,'#c7ae96');
line(closedBack,[-.5,1.087,-.116],[-.349,1.087,-.116],.02,hardware);
closedBack.visible=false;
// Close the walls outside the original cinematic camera's field of view.
for(const [x,z,w,d] of [[-3.401,-1.976,.181,4.244],[3.198,-2.884,.198,2.491],]){
 box(living,x,1.41,z,w,3.02,d,oldWhite)
}
function updateTrail(w,inside){
 let f=navField(inside);
 const moved=!w.lastCheck||gap(w,w.lastCheck)>.055;
 if(!w.route||!w.from||gap(w,w.from)>(inside?.209:.731)||(moved&&w.route.length&&!w.auto&&!w.steer&&!f.direct(w,w.route[0]))){
  w.route=f.from(w);w.from=point(w.x,w.z)
 }
 if(!w.route.length){w.dist=null;dots.visible=false;return}
 if(moved){
  w.lastCheck=point(w.x,w.z);
  while(w.route.length>1&&f.direct(w,w.route[1]))w.route.shift()
 }
 // Centre the pair before the narrow space between the planter and the tree.
 if(!inside&&w.z>8.82&&w.z<12.5&&w.x>-.6&&w.x<4.2){
  const gate=point(2.93,8.739);
  if(f.direct(w,gate))w.route=[gate,f.goal]
 }
 // Walk down the centre of the short hall before rounding the right jamb.
 if(inside&&w.z<.411&&w.x>.25&&w.x<2.516&&w.z> -1.463){
  const turn=point(1.742,-.813),through=point(1.746,.633);
  const preferred=w.x<1.437&&w.z<-.404?[turn,through,f.goal]:[through,f.goal];
  if(f.direct(w,preferred[0]))w.route=preferred
 }
 const first=w.route[0],distance=gap(w,first);
 let total=distance;
 for(let i=1;i<w.route.length;i++)total+=gap(w.route[i-1],w.route[i]);
 w.dist=total;
 const interval=inside?.426:1.04;
 let begin=w,index=0,len=distance;
 for(let j=0;j<sparks.length;j++){
  const spark=sparks[j];let along=(j+1)*interval;
  if(along>=total-.1){spark.visible=false;continue}
  while(len<along&&index<w.route.length-1){begin=w.route[index++];len+=gap(begin,w.route[index])}
  let to=w.route[index],k=1-(len-along)/Math.max(.0001,gap(begin,to));
  const x=mix(begin.x,to.x,k),z=mix(begin.z,to.z,k);
  spark.visible=true;spark.position.copy(inside?flatPos(x,z,.045):V(x,.053,z));
  spark.scale.setScalar((inside?.618:1)*(.827+.26*sin(t*4-j*.85)))
 }
 dots.visible=false; // the glowing route is switched off
}
const keyTaps=new Map(),playerKeys=new Set(),pad=$('#joy'),knob=$('#thumb'),autoButton=$('#assist'),lens=$('#perspective');
let joyId=null,lookId=null,jx=0,jy=0,px=0,py=0;
function releasePad(){joyId=null;jx=jy=0;pad.classList.remove('hold');knob.style.transform=''}
function clearInput(){if(walker)walker.stickBase=null;releasePad();lookId=null;playerKeys.clear();keyTaps.clear()}
function stopPlayControls(){
 clearInput();dots.visible=false;closedBack.visible=false;resetStairLayers();
 if(walker)walker.auto=false;
}
function stopOnBlur(){
 clearInput();if(walker)walker.auto=false
}
window.addEventListener('blur',stopOnBlur);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopOnBlur()});
function movePad(e){
 if(e.pointerId!==joyId||state!=='roam')return;
 let b=pad.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2;
 let r=b.width*.321,d=Math.hypot(dx,dy),amount=clamp((d/r-.103)/.897);
 jx=amount*dx/(d||1);jy=-amount*dy/(d||1);
 knob.style.transform='translate('+jx*r+'px,'+(-jy*r)+'px)';
 if(amount>.01)walker.auto=false
}
pad.addEventListener('pointerdown',e=>{
 if(joyId!==null||state!=='roam')return;e.preventDefault();
 joyId=e.pointerId;pad.setPointerCapture(joyId);pad.classList.add('hold');movePad(e)
});
pad.addEventListener('pointermove',movePad);
for(let ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(joyId===e.pointerId)releasePad()});
world.addEventListener('pointerdown',e=>{
 if(state!=='roam'||lookId!==null)return;
 lookId=e.pointerId;px=e.clientX;py=e.clientY;world.setPointerCapture(lookId)
});
function panBy(dx,dy){
 const w=walker;if(!w)return;
 w.auto=false;w.guide=null;w.tipUntil=Math.min(w.tipUntil,t+.687);if(w.stickBase!=null)w.stickBase+=dx;
 w.freeLook=t+1.1;
 w.yaw+=dx;w.pitch=clampRange(w.pitch+dy,-.23,.33);w.steer=false;
}
world.addEventListener('pointermove',e=>{
 if(e.pointerId!==lookId||state!=='roam')return;
 const s=.60*PI/Math.max(300,Math.min(880,innerWidth));
 const dx=(px-e.clientX)*s,dy=(py-e.clientY)*s*.5;
 if(dx||dy)panBy(dx,dy);px=e.clientX;py=e.clientY
});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(ev,e=>{if(e.pointerId===lookId)lookId=null});
const walkKeys=['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','KeyQ','KeyE','ShiftLeft','ShiftRight'];
window.addEventListener('keydown',e=>{
 if(state!=='roam'||e.metaKey||e.altKey||e.ctrlKey)return;
 if(walkKeys.includes(e.code)){
  e.preventDefault();
  if(!e.repeat&&!e.code.startsWith('Shift'))keyTaps.set(e.code,t+.105);
  playerKeys.add(e.code);walker.auto=false;
 }else if((e.code==='Space'||e.code==='Enter'||e.code==='KeyF')&&!e.repeat){
  if(e.code!=='KeyF'&&document.activeElement?.matches('button:focus-visible'))return;
  e.preventDefault();doAction()
 }else if(e.code==='KeyV'&&!e.repeat)lens.click()
});
window.addEventListener('keyup',e=>playerKeys.delete(e.code));
function inputs(dt){
 let down=(k,a)=>+(playerKeys.has(k)||playerKeys.has(a)||keyTaps.get(k)>t||keyTaps.get(a)>t);
 let right=jx+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),forward=jy+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
 let turn=(down('KeyE')-down('KeyQ'))*dt*1.29;
 if(turn)panBy(turn,0);
 let size=Math.max(1,Math.hypot(right,forward));
 return {right:right/size,forward:forward/size,fast:down('ShiftLeft','ShiftRight')}
}
// Both distances remain behind the sisters, even in narrow passages.
let wideShot=false;
function renderLens(){
 const msg=wideShot?'Move the camera closer':'See more of the surroundings';
 lens.innerHTML=icon(wideShot?'person':'eyes');lens.title=msg;lens.setAttribute('aria-label',msg);
 lens.setAttribute('aria-pressed',String(wideShot))
}
lens.onclick=()=>{wideShot=!wideShot;renderLens()};
const mobileInput=()=>matchMedia('(pointer:coarse)').matches||innerWidth<710;
const etage=n=>['1st','2nd','3rd'][n-1]+' floor';
function tip(str,duration=5.4){
 const h=$('#controlsHint');h.textContent=str;walker.tipUntil=t+duration;h.classList.remove('faded')
}
function hud(w){
 let stair=w.zone==='steps',apt=w.zone==='flat',ico='pin',title='Find the green door',text='',amount=0;
 if(stair){
  if(w.crossing)title=t-w.ringAt<.68?'The door opens':'Into the stairwell';
  else if(w.where==='vest')title=w.z>-.45?'Enter the stairwell':'Go through the arch';
  else if(w.where==='entry')title='Find the stairs';
  else if(w.unlatched)title='Enter the apartment';
  else if(w.near)title='3rd floor';
  else if(w.where==='landing')title=w.story===3?'Find the door':w.story?etage(w.story):'Ground floor';
  else title='Up to the '+etage(w.story+1);
  ico='steps';amount=clamp((w.d+foyerLength)/(endWalk+foyerLength))*100
 }else{
  if(apt){title=w.near?'A present for you':w.z<.18?'Living room on the right':'Find the present';ico='gift'}
  else if(w.near)title='Walk in or ring the bell';
  if(!w.near&&w.dist!=null)text=Math.max(1,Math.round(w.dist))+' m'
 }
 if(w.hud!==title+text){
  $('#objective').textContent=title;$('#metres').textContent=text;$('#metres').hidden=!text;
  $('#missionIcon use').setAttribute('href','#'+ico);w.hud=title+text
 }
 $('#progressBar').style.width=amount+'%';
 const active=w.auto||w.crossing;
 let action=w.near?(apt?'Open it':stair?'Knock':'Ring the bell'):(active?'Stop':'Show the way');
 if(w.action!==action){
  let symbol=w.near?(apt?'gift':stair?'door':'bell'):(active?'pause':'pin');
  autoButton.className=w.near?'primary':'top';autoButton.innerHTML=icon(symbol)+action;
  autoButton.title=w.near?action:active?'Stop here':'Walk there automatically';
  w.action=action
 }
 $('#controlsHint').classList.toggle('faded',t>w.tipUntil||w.near||apt&&w.z>.05);
}
function startCamera(){
 let p=streetPath.getPointAt(0);
 return roamingCamera({x:p.x,z:p.z,yaw:bearing(p,point(3,9.81)),pitch:0},false).view
}
function beginPlay(){
 const p=streetPath.getPointAt(0);wideShot=false;sway=goalX=0;
 walker={zone:'street',x:p.x,z:p.z,yaw:bearing(p,point(3,9.81)),pitch:0,d:-foyerLength,drift:0,
  auto:false,steer:true,angle:-bearing(p,point(3,9.81)),near:false,opened:0,unlatched:false};
 $('#explore').hidden=false;renderLens();navField(false);
 tip(mobileInput()?'Walk with the joystick. Swipe to look around.':'Walk with WASD or the arrow keys. Drag to look around.',9)
}
function openStreetDoor(w){
 // Keep the active pointer/key. A continuous push must work across both scenes.
 w.fromCamera=roamingCamera(w,false).view;w.ringAt=t;
 w.fromPos=V(w.x,0,w.z);
 w.near=w.auto=w.walkIn=false;
 enterStair(w);
 w.crossing=true;
 w.tipUntil=0;
 tone(76,1.49,.18);tone(72,1.67,.17,.4);tone(43,.24,.135,1.05,'triangle',53);
}
function doAction(){
 if(state!=='roam')return;
 const w=walker;
 if(w.crossing){w.crossing=false;w.stickBase=null;clearInput();hud(w);return}
 if(!w.near){
  w.auto=!w.auto;w.steer=w.auto;w.guide=null;w.pitch=0;
  if(w.auto){clearInput();w.tipUntil=0}
  hud(w);return
 }
 if(w.zone==='flat'){go('unbox');return}
 if(w.zone==='street'){
  openStreetDoor(w)
 }else{
  w.near=false;w.auto=false;clearInput();knockFree=true;go('knock');return
 }
 hud(w)
}
autoButton.onclick=doAction;
function trailingView(p,yaw,pitch,area,base=p.y){
 // A fixed distance and a common bearing keep both walkers framed.
 const street=area==='street',steps=area==='steps',s=sin(yaw),c=cos(yaw);
 const far=wideShot?.79:0,d=(street?3.98:steps?2.642:2.796)+far;
 const elevation=(street?2.48:steps?2.145:2.082)+far*.43+pitch*d*.79;
 const eye=V(p.x-s*d,base+elevation,p.z+c*d);
 const ahead=street?1.074:.438,h=(street?1.214:steps?1.144:1.066)-pitch*.43;
 const target=V(p.x+s*ahead,base+h,p.z-c*ahead);
 const fov=small()?(street?65:steps?76:72):(street?57:steps?65:62);
 return {eye,target,fov,near:.045,y:street?.424:.431}
}
function roamingCamera(w,inFlat){
 const p=inFlat?flatPos(w.x,w.z):V(w.x,0,w.z);
 return {view:trailingView(p,w.yaw-(inFlat?PI/2:0),w.pitch,inFlat?'flat':'street')}
}
// Capture a reference bearing once for a held joystick. Turning the camera
// never feeds back into the same input and causes the player to spin.
function steerPair(w,dt,right,forward){
 const size=Math.hypot(right,forward);
 if(size<.01){w.stickBase=null;return w.yaw}
 if(w.stickBase==null)w.stickBase=w.yaw;
 // Fine steering near straight ahead, with the full turning range at the rim.
 const a=Math.atan2(right,forward);
 const aim=w.stickBase+a*(.60+.40*smooth(Math.abs(a)/(PI/2)));
 w.yaw=angleMix(w.yaw,aim,1-Math.exp(-dt*7.62));
 return aim
}
function moveOnPlane(w,inFlat,dx,dz){
 // Short sweeps let a held diagonal slide past furniture even on slower phones.
 const count=Math.ceil(Math.hypot(dx,dz)/.058);
 for(let i=0;i<count;i++){
  const x=w.x+dx/count,z=w.z+dz/count;
  if(!blockedAt(x,z,inFlat)){w.x=x;w.z=z}
  else if(!blockedAt(x,w.z,inFlat))w.x=x;
  else if(!blockedAt(w.x,z,inFlat))w.z=z
  if(inFlat&&w.footprints)w.footprints.push(flatPos(w.x,w.z))
 }
}
function walkingFloor(w,dt,input){
 const inside=w.zone==='flat',map=inside?flatPos:(x,z)=>V(x,0,z);
 const last=point(w.x,w.z);let dx=0,dz=0;
 const {right,forward,fast}=input,amount=Math.hypot(right,forward);
 if(Math.abs(right)>.19||forward<-.11)w.steer=false;
 if(amount>.01&&w.auto)w.auto=false;
 const speed=inside?(fast?2.63:1.934):(fast?6.17:3.942);
 if(!w.route)updateTrail(w,inside);
 const nudge=w.steer&&forward>.012&&Math.abs(right)<.19&&!w.near;
 if(w.auto||nudge||amount<.01)w.stickBase=null;
 if((w.auto||nudge)&&w.route?.length){
  const next=w.route[0],distance=gap(w,next),dir=bearing(w,next);
  let length=Math.min(distance,speed*dt*(w.auto?1:amount));
  dx=sin(dir)*length;dz=-cos(dir)*length;
  w.yaw=angleMix(w.yaw,dir,1-Math.exp(-dt*(inside?5.84:3.64)));
  if(distance<=length+.012&&w.route.length>1)w.from=null
 }else if(amount>.01){
  const dir=steerPair(w,dt,right,forward);
  dx=sin(dir)*speed*dt*amount;dz=-cos(dir)*speed*dt*amount
 }
 moveOnPlane(w,inside,dx,dz);
 const travel=gap(w,last);
 if(travel>.00001){
  w.tipUntil=Math.min(w.tipUntil,t+2.6)
 }
 const prevNear=w.near;
 w.near=inside?gap(w,point(.45,5.57))<1.977:Math.abs(w.x-doorX)<.823&&w.z<2.85;
 // Use intended motion, even if the street collision already stopped the feet.
 // Releasing the stick or walking past the house must not activate the bell.
 w.walkIn=!inside&&w.near&&amount>.03&&forward>=0&&dz<-.17*Math.hypot(dx,dz)
  &&(w.z<2.42||prevNear&&travel<.00001);
 if(w.near){
  if(!prevNear){fanfare(inside?[76,79,84]:[72,76]);w.auto=false}
  if(w.steer&&lookId===null){
   const dest=inside?point(.447,5.57):point(doorX,0);
   w.yaw=angleMix(w.yaw,bearing(w,dest),1-Math.exp(-dt*4.85));
   if(inside&&prevNear&&forward>0&&right===0&&gap(w,dest)<1.552){w.x=last.x;w.z=last.z}

  }
 }
 if(!w.near&&w.auto&&travel<.00001&&dt>.001){w.from=null;w.stuck=(w.stuck||0)+dt;if(w.stuck>.42){w.auto=false;tip('Take a few steps to the side and try again.')}}else w.stuck=0;
 updateTrail(w,inside);
 w.angle=(inside?PI/2:0)-w.yaw;
 const v=roamingCamera(w,inside).view;
 return {p:map(w.x,w.z),angleY:w.angle,v,moving:Math.min(1.47,gap(w,last)/Math.max(.001,dt)/(inside?1.68:3.3)),
  indoor:false,inRoom:inside,doorOpen:0,aptOpen:0,opacity:1}
}
function walkFrame(w,dt,input){
 dots.visible=false;
 w.footprints=[];
 if(w.zone==='steps')return walkingSteps(w,dt,input);
 const view=walkingFloor(w,dt,input);
 if(!w.walkIn)return view;
 openStreetDoor(w);
 return walkingSteps(w,0,input)
}
function playFrame(dt){
 const view=walkFrame(walker,dt,inputs(dt));
 hud(walker);return view
}
function playLayers(){showStairLayers(walker)}
