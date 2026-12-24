const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
let playing=true,ctx,master,beat=0,nextBeat=0;
function initSound(){
 try{
 // iPhone: play like a music app, also when the ringer is switched off.
 if(navigator.audioSession)try{navigator.audioSession.type='playback'}catch(e){}
 if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination);nextBeat=ctx.currentTime+.05}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})}catch(e){playing=false;$('#audio').hidden=true}
}
function tone(note,len=.65,vol=.09,delay=0,kind='sine',drop=0){
 if(!ctx||!playing)return;
 let o=ctx.createOscillator(),v=ctx.createGain(),t=ctx.currentTime+delay;
 o.type=kind;o.frequency.value=440*2**((note-69)/12);if(drop)o.frequency.exponentialRampToValueAtTime(drop,t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(vol,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(v).connect(master);o.start(t);o.stop(t+len+.06)
}
function fanfare(notes){notes.forEach((v,i)=>{tone(v,1.14,.136,i*.106);tone(v+12,1,.031,i*.106)})}
function soundUI(){$('#audio').innerHTML=icon(playing?'sound':'silent')+'<span>Sound '+(playing?'on':'off')+'</span>';$('#audio').setAttribute('aria-pressed',String(playing))}
soundUI();
$('#audio').onclick=()=>{playing=!playing;if(playing)initSound();if(ctx)master.gain.setTargetAtTime(playing?.5:0,ctx.currentTime,.042);soundUI();if(playing)fanfare([72,76,79])};
const frontLight=new T.PointLight(0xffc475,6.6,6.5,2);
frontLight.position.set(3.05,2.77,1.043);scene.add(frontLight);
const insideLamp=new T.PointLight(0xfff0d7,1.4,6.1,2);scene.add(insideLamp);
const presentLight=new T.PointLight(0xffca72,4.2,5.75,2);presentLight.position.copy(flatPos(.351,5.968,2.21));scene.add(presentLight);
const faceLight=new T.PointLight(0xffecc9,2.236,4.91,2);scene.add(faceLight);
// Cut only the scenery between the chase camera and the pair. The floor
// stays intact and both animated rigs keep their full silhouette at a wall.
const wallCut=new T.Plane(V(0,0,-1),1000),floorCut=new T.Plane(V(0,-1,0),0);
const shells=[stairs,room,outside];
const backPaint=new T.Color('#d7c8b3');
const protectedMats=new Set();
figure.traverse(o=>{if(o.isMesh)protectedMats.add(o.material)});
const cutMats=new Set();
for(const shell of shells)shell.traverse(o=>{
 if(!o.isMesh||o.material.clippingPlanes||protectedMats.has(o.material))return;
 cutMats.add(o.material)
});
for(const mat of cutMats){
 mat.clippingPlanes=[wallCut,floorCut];mat.clipIntersection=true
}
function framePair(p,yaw,inside,onFoot){
 scene.background=inside?backPaint:null;
 pramModel.visible=!onFoot||p.y<landing+2.42&&((3.725-p.x)*sin(yaw)-(-6.726-p.z)*cos(yaw)>.08);
 if(!onFoot){wallCut.constant=1000;return}
 // Keep the entire approach visible in the open. Trim the foreground only
 // when the camera line crosses a solid object or the façade.
 if(!inside){
  let clear=true;
  for(let d=.28;d<4.89;d+=.215){
   if(blockedAt(p.x-sin(yaw)*d,p.z+cos(yaw)*d,false,.22,1.22+.24*d)){clear=false;break}
  }
  if(clear){wallCut.constant=1000;return}
 }
 const dir=wallCut.normal.set(sin(yaw),0,-cos(yaw));
 // Leave the banister beside both walkers, even when they are on different treads.
 const tail=inside&&stairs.visible&&p.z>entryZ+.22?fileWeight:0;
 const rear=sisters.at(-1).root.position;
 wallCut.constant=-dir.dot(p)+(inside?.135:.278)+Math.max(0,rear.z)*tail;
 floorCut.constant=p.y+Math.min(0,rear.y)*tail+.018
}
// Keep a short track of accepted footsteps in world coordinates. The second
// sister retraces that path, including every turn, even if the camera turns
// while both sisters are standing still.
const tracks=[];
let rearAngle=0,previousZone='',fileWeight=0;
function resetFormation(){
 tracks.length=0;previousZone='';fileWeight=0
}
function bootHeight(x,z,level){
 const floor=stairSurface(x,z,level,true);
 if(!floor||Math.abs(floor.y-level)>.31)return null;
 if(floor.where==='flight'){
  const step=Math.ceil(stairFraction(x,z-centerZ)-.0001);
  return landing+rise*floor.story+stepSize*step
 }
 if(floor.where==='vest'){
  if(z>.01)return .175*clampRange(Math.ceil((.981-z)/.311),0,3);
  return stepTop+.165*clampRange(Math.ceil((-.446-z)/.316),0,5)
 }
 return floor.y
}
function appendTrack(p){
 const prev=tracks.at(-1),d=prev?gap(p,prev):0;
 if(prev&&d<.002)return;
 // On a U-turn unwind the same steps instead of doubling up on the same spot.
 if(prev&&tracks.length>2){
  let j=tracks.length-2;
  while(j>0&&prev.s-tracks[j].s<d+.012&&gap(p,tracks[j])<d*.65)j--;
  if(j<tracks.length-2)tracks.length=j+1
 }
 const last=tracks.at(-1);
 tracks.push({x:p.x,z:p.z,y:p.y,s:last?last.s+gap(last,p):0});
 while(tracks.length>2&&tracks.at(-1).s-tracks[1].s>4.24)tracks.shift()
}
function startTrack(p,angle,area){
 tracks.length=0;rearAngle=angle;
 if(area==='steps'&&p.z>=.4){
  for(let i=32;i>0;i--)appendTrack(V(doorX,0,p.z+i*.032))
 }else if(area==='steps'){
  // Starting from a skipped scene should still put the second sister on
  // the previous steps, not behind the landing wall.
  const at=joinStairGuide(p);
  if(at>=0)for(let i=Math.max(0,at-16);i<=at;i++)appendTrack(guideSamples[i])
 }
 appendTrack(p)
}
function followStep(p,angle,area,dt,prints){
 if(!tracks.length||gap(p,tracks.at(-1))>.78||Math.abs(p.y-tracks.at(-1).y)>.94)startTrack(p,angle,area);
 else{
  // Use the short collision sweeps themselves instead of cutting the corners
  // with a chord between two rendered frames on a slow phone.
  if(prints?.length)for(const step of prints)appendTrack(step);
  appendTrack(p)
 }
 const end=tracks.at(-1);let k=tracks.length-1;
 while(k>0&&(end.s-tracks[k].s<.93||gap(p,tracks[k])<.714))k--;
 const a=tracks[k],b=tracks[Math.min(k+1,tracks.length-1)];
 const f=clamp((end.s-.93-a.s)/Math.max(.00001,b.s-a.s));
 const back={x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),y:mix(a.y,b.y,f)};
 if(gap(p,back)<.689||!supportedSpot(back,area)){
  Object.assign(back,a);supportedSpot(back,area)
 }
 let prev=k,next=k;
 while(prev>0&&a.s-tracks[prev].s<.12)prev--;
 while(next<tracks.length-1&&tracks[next].s-a.s<.15)next++;
 const facing=next>prev?-bearing(tracks[prev],tracks[next]):angle;
 rearAngle=angleMix(rearAngle,facing,dt?1-Math.exp(-dt*12):1);
 return back
}
function supportedSpot(q,area){
 if(area==='steps'||area==='flat'&&q.z>entryZ-.39&&Math.abs(q.x-entryX)<.22){
  const y=bootHeight(q.x,q.z,q.y);
  if(y==null)return false;
  q.y=y;return true
 }
 const flat=area==='flat';
 if(flat?blockedAt(entryZ-.022-q.z,q.x-entryX+hallZ,true,.274):blockedAt(q.x,q.z,false,.315))return false;
 q.y=flat?topY:0;return true
}
function sideBySide(p,angle,area){
 const sx=cos(angle),sz=-sin(angle),dx=sin(angle),dz=cos(angle);
 const spot=(u,v)=>({x:p.x+sx*u+dx*v,z:p.z+sz*u+dz*v,y:p.y});
 const spread=area==='street'?.414:.351;
 for(const [side,lag] of [[spread,0],[.333,.044],[.316,.045],[.291,.164],[.195,.277],[0,.343]]){
  for(const shift of [0,.084,-.084,.178,-.178,.266,-.266,.343,-.343,.418,-.418]){
   const a=spot(shift-side,-lag),b=spot(shift+side,lag);
   if(supportedSpot(a,area)&&supportedSpot(b,area))return [a,b]
  }
 }
 // Free space can be asymmetric near a café chair or in an alcove.
 for(let i=0;i<24;i++){
  const theta=i*PI/12,q=spot(.694*cos(theta),.694*sin(theta));
  if(!supportedSpot(q,area))continue;
  if([.2,.4,.6,.8].every(f=>supportedSpot(spot(f*.694*cos(theta),f*.694*sin(theta)),area)))return [{...p},q]
 }
 return [{...p},{...p}]
}
function needsLift(q,yaw){
 return [0,.3,.62].some(d=>{
  const f=stairSurface(q.x-sin(yaw)*d,q.z-cos(yaw)*d,q.y,true);
  return f&&(f.where==='flight'||f.where==='vest')
 })?1:0
}
function placeSisters(p,angle,area,dt,prints){
 const inside=area!=='street',onStairs=area==='steps';
 if(!inside&&previousZone!=='street')resetFormation();
 if(sisters.length<2){
  const one={x:p.x,z:p.z,y:p.y},{root,size}=sisters[0];supportedSpot(one,area);
  root.position.set(0,one.y-p.y+.009,0);root.rotation.y=0;root.scale.setScalar(size*(inside?.914:1.04));
  previousZone=area;fileWeight=0;return [one,one]
 }
 const back=inside?followStep(p,angle,area,dt,prints):null;
 let weight=onStairs?smooth((1.76-p.z)/1.02):0;
 if(area==='flat')weight=1-smooth((p.x-entryX+hallZ-.98)/1.24);
 // Only spread out after both have cleared the door jamb.
 if(area==='flat'&&back.z>entryZ-.46)weight=1;
 const front={x:p.x,z:p.z,y:p.y};supportedSpot(front,area);
 let slots=[front,back];
 if(weight<1){
  const pair=sideBySide(p,angle,area);
  if(!weight)slots=pair;
  else{
   const blend=pair.map((q,i)=>({x:mix(q.x,slots[i].x,weight),y:mix(q.y,slots[i].y,weight),z:mix(q.z,slots[i].z,weight)}));
   const span=gap(...blend);
   if(span<.66&&span>.12){
    const [a,b]=blend,extra=(.66/span-1)*.5;
    const dx=(b.x-a.x)*extra,dz=(b.z-a.z)*extra;
    const wider=[{...a,x:a.x-dx,z:a.z-dz},{...b,x:b.x+dx,z:b.z+dz}];
    if(wider.every(q=>supportedSpot(q,area)))slots=wider;
    else if(blend.every(q=>supportedSpot(q,area)))slots=blend
   }else if(span>=.66&&blend.every(q=>supportedSpot(q,area)))slots=blend
  }
 }
 const c=cos(angle),s=sin(angle);
 for(let i=0;i<2;i++){
  const {root}=sisters[i],q=slots[i],x=q.x-p.x,z=q.z-p.z;
  root.position.set(c*x-s*z,q.y-p.y+.009,s*x+c*z);
  root.rotation.y=i?angleMix(0,rearAngle-angle,weight):0;
  root.scale.setScalar(sisters[i].size*(inside?.914:1.04));
  if(sisters[i].rollator)sisters[i].lift=area==='steps'?needsLift(q,angle+root.rotation.y):0
 }
 previousZone=area;fileWeight=weight;
 return slots
}
// One soft camera arm for the whole stairway. It follows position at once, but
// eases turns, treads and changes in formation. It lets go gently afterwards.
let arm=null;
function easeCamera(v,p,area,dt){
 if(area==='steps'){if(!arm)arm={eye:v.eye.clone().sub(p),aim:v.target.clone().sub(p),ey:v.eye.y,ay:v.target.y,free:0};else arm.free=0}
 else if(arm){arm.free+=dt;if(arm.free>.7)arm=null}
 if(!arm)return;
 const k=1-Math.exp(-dt*((lookId!==null?16:6.2)+arm.free*45)),ky=1-Math.exp(-dt*(5+arm.free*45));
 for(const [q,o,y] of [[v.eye,arm.eye,'ey'],[v.target,arm.aim,'ay']]){
  o.x=mix(o.x,q.x-p.x,k);o.z=mix(o.z,q.z-p.z,k);
  if(Math.abs(q.y-arm[y])>1.6)arm[y]=q.y;
  arm[y]=mix(arm[y],q.y,ky);q.set(p.x+o.x,arm[y],p.z+o.z)
 }
}
function frameLine(view,p,angle,back){
 // Track both walkers on turns. Keep their shoes above the mobile controls.
 if(!fileWeight)return;
 const k=fileWeight,dx=back.x-p.x,dz=back.z-p.z,dy=back.y-p.y;
 const lift=.71+.28*dy;
 view.eye.add(V(dx*.45+sin(angle)*.49,lift,dz*.45+cos(angle)*.49).multiplyScalar(k));
 view.target.add(V(dx*.46,dy*.4-.049,dz*.46).multiplyScalar(k));
 view.y-=k*.036
}
const glowingBell=glow(outside,1.958,1.731,.184,.68,.88);
let t=0,elapsed=0,state='home',paused=false,prev=0,homeView,turn=0,lastFoot=-1,sway=0,drag=false,lastX,lastY,pointer=0,goalX=0,walkBlend=0,curtainTimer=0;
const streetPath=new T.CatmullRomCurve3([[-29.08,0,23.91],[-24.32,0,22.199],[-18.187,0,19.36],[-11.971,0,17.432],[-5.085,0,14.738],[.747,0,12.178],[2.863,0,9.717],[3.032,0,6.246],[3.05,0,1.76]].map(p=>V(...p)),false,'centripetal');
const walkTime=26.89,acrossTime=18.769,approach=streetPath.getPointAt(1),endAt=path(endWalk);

function caption(str){
 if($('#speech').textContent===str)return;
 $('#speech').textContent=str;$('#speech').classList.remove('pop');void $('#speech').offsetWidth;$('#speech').classList.add('pop')
}
function action(ic,str,next){
 const a=$('#action');a.hidden=false;a.innerHTML=icon(ic)+str;a.onclick=()=>go(next)
}
function updatePause(){
 $('#pauseTour').innerHTML=icon(paused?'play':'pause');
 $('#pauseTour').title=paused?'Continue':'Pause';$('#pauseTour').setAttribute('aria-label',$('#pauseTour').title)
}
function go(next){
 const prior=state;state=next;elapsed=0;
 if(state==='home'){gedVaek();stopEffekter();spilMusik('jul')}
 else if(['depart','roam','plaza','cross','climb'].includes(state)&&prior!=='knock')spilMusik('tur');
 else if(state==='knock')spilMusik('');
 else if(['unbox','guess','found'].includes(state)){stopEffekter();spilMusik('jul');gedTilBordet()}
 blendAt=['knock','enter'].includes(state)||state==='roam'&&prior==='knock'?t:-9;blendFrom=lastCam;paused=false;document.body.dataset.state=state;
 stopPlayControls();if(!['door','enter'].includes(state))arm=null;for(let id of ['explore','home','journey','supper','finale','action','floor','playback'])$('#'+id).hidden=true;
 $('#restart').hidden=state==='home';caption('');drag=false;updatePause();
 if(state==='roam'&&prior==='knock')resumeAtDoor();else if(state==='roam'){resetFormation();beginPlay()}else if(state==='home'){
 resetFormation();
 $('#home').hidden=false;visValg();$('#rotateHint').style.opacity='';angle=defaultAngle;tilt=defaultTilt;turn=0;wideShot=false;
 $('#confetti').style.opacity=0;goalX=0;sway=0;stepPhase=0;walkBlend=0;lastFoot=-1;
 if(renderer)renderer.shadowMap.needsUpdate=true
 }else if(state==='depart'){homeView=valgtNu?portrait():overview(reduce?0:t);tone(72,.62,.13);tone(79,.91,.135,.17)}
 else if(state==='guess'){$('#supper').hidden=false;startGaet();fanfare([60,64,67,72,76])}
 else if(state==='found'){
 $('#finale').hidden=false;$('#place').textContent=gaet.ord;$('#place').classList.toggle('lang',gaet.ord.length>18);
 $('#foundLead').textContent='Your clue to the hiding place:';$('#foundName').textContent='To '+valgt.navn;
 fanfare([60,64,67,71,72,76,79,84]);party(.5,.43,163);
 }else{
 $('#journey').hidden=false;
 if(state==='plaza'){caption('Recognise the square?');action('pin','Walk to the door','cross')}
 if(['cross','climb','enter'].includes(state)){
 $('#playback').hidden=false;$('#skipBtn').innerHTML=icon('skip')+(state==='enter'?'To the gift':'To the door');
 $('#viewMode').hidden=false;updateViewText()
 }
 if(state==='bell'){caption('Psst … this is it!');action('bell','Ring the bell','climb')}
 if(state==='climb'){
 tone(76,1.49,.18);tone(72,1.67,.17,.4);tone(43,.24,.135,1.05,'triangle',53)
 }
 if(state==='door'){caption('3rd floor. You made it!');action('door','Knock','knock');knockFree=false;if(prior!=='door')fanfare([67,72])}
 if(state==='knock'){knock={end:bankLyd(),said:false,sung:false,ready:false};gedFrem()}
 if(state==='enter'){elapsed=1.05;gedAfsted()}
 if(state==='gift'){caption('There is a present for you.');action('gift','Open it','unbox')}
 if(state==='unbox'){fanfare([64,68,72,76,80,84]);party(.5,.53,87)}
 }
}
// Knock, wait, and meet the goat. Both ways of playing share this scene.
let knock=null,knockFree=false,lastCam=null,blendFrom=null,blendAt=-9;
function resumeAtDoor(){
 $('#explore').hidden=false;gedAfsted();
 const w=walker,p=tourRoom(0).p;
 Object.assign(w,{x:p.x,y:p.y,z:p.z,story:3,where:'landing',near:false,auto:false,steer:true,unlatched:true,knockAt:t-9,guide:null,pitch:0,stickBase:null});
 w.yaw=bearing(w,point(entryX,entryZ));w.angle=-w.yaw;w.eyeBase=w.y;w.action=null;hud(w);
 tip(mobileInput()?'Push the joystick forward and follow the G.O.A.T.':'Walk forward and follow the G.O.A.T.',4)
}
function knockScene(u){
 const p=tourRoom(0).p,open=smooth((u-knock.end-.1)/.75);
 if(u<knock.end)caption(u>knock.end*.41?'OPEN UP!':'KNOCK KNOCK KNOCK!');
 if(!knock.sung&&u>knock.end+.1){knock.sung=true;gedSynger();caption('')}
 if(!knock.said&&u>knock.end+.1+PATRICK.fra){knock.said=true;ged.taler=t+PATRICK.til-PATRICK.fra;caption('PATRICK!')}
 if(knock.said&&!knock.ready&&u>knock.end+.1+PATRICK.til){
  knock.ready=true;caption('');action('door','Follow the G.O.A.T',knockFree?'roam':'enter')
 }
 const shake=u<knock.end&&!reduce?.012*sin(u*60)*Math.exp(-3*(u%.6)):0;
 const wide=trailingView(p,0,0,'steps');wide.eye.x+=shake;
 const near={eye:V(entryX+.06,topY+1.12,entryZ+(small()?1.12:1.12)),target:V(entryX-.07,topY+(small()?.83:.92),entryZ-.47),fov:small()?66:58,x:.5,y:small()?.47:.47,near:.04};
 const close=smooth((u-knock.end+.1)/.95);
 return {p,open,close,v:cameraBetween(wide,near,close)}
}
function updateViewText(){$('#viewMode').innerHTML=icon('eyes')+(wideShot?'Closer view':'Wider view');$('#viewMode').setAttribute('aria-pressed',String(wideShot))}
$('#viewMode').onclick=()=>{wideShot=!wideShot;updateViewText();if(paused)animateScene(0)};
function launch(free){
 if(playing)initSound();manualStart=free;go(!renderer?'guess':reduce?(free?'roam':'plaza'):'depart')
}
$('#start').onclick=()=>launch(true);
$('#watch').onclick=()=>launch(false);
$('#restart').onclick=()=>go('home');
$('#again').onclick=()=>{valgtNu=false;go('home')};
$('#pauseTour').onclick=()=>{paused=!paused;updatePause()};
$('#skipBtn').onclick=()=>go(state==='enter'?'gift':state==='cross'?'bell':'door');
addEventListener('keydown',e=>{if(e.code==='Escape'&&!['home','guess','found'].includes(state))go('home');
 if(['Space','Enter'].includes(e.code)&&state==='knock'&&!e.repeat&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(!$('#action').hidden)$('#action').click()}
 if(e.code==='Space'&&['climb','cross','enter'].includes(state)&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();$('#pauseTour').click()}
 if(state==='home'&&['ArrowLeft','ArrowRight'].includes(e.code))angle+=(e.code==='ArrowLeft'?-.096:.096)});
world.onpointerdown=e=>{if(state!=='home')return;lastX=e.clientX;lastY=e.clientY;drag=true;world.setPointerCapture(e.pointerId)};
world.onpointermove=e=>{if(state==='roam')return;if(state!=='home'){goalX=(e.clientX/innerWidth-.5)*.212;return}if(!drag)return;
 const dx=e.clientX-lastX;turn=dx*.00072;angle+=dx*.0054;tilt=Math.min(1.34,Math.max(.32,tilt+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY;$('#rotateHint').style.opacity='.0'};
world.onpointercancel=world.onlostpointercapture=world.onpointerup=()=>drag=false;
function cameraBetween(a,b,p){
 const dirA=a.eye.clone().sub(a.target),dirB=b.eye.clone().sub(b.target),radius=dirA.length()*(dirB.length()/dirA.length())**p;
 let sat=new T.Spherical().setFromVector3(dirA),end=new T.Spherical().setFromVector3(dirB),theta=sat.theta+Math.atan2(sin(end.theta-sat.theta),cos(end.theta-sat.theta))*p;
 let target=a.target.clone().lerp(b.target,p);
 const eye=V().setFromSpherical(new T.Spherical(radius,mix(sat.phi,end.phi,p),theta)).add(target);
 return {eye,target,near:mix(a.near??.04,b.near??.04,p),fov:mix(a.fov,b.fov,p),x:mix(a.x??.5,b.x??.5,p),y:mix(a.y??.5,b.y??.5,p)}
}
function closeView(){return trailingView(approach,0,-.076,'street')}
// Meet the chosen figure face to face before the walk begins.
function portrait(){
 const p=streetPath.getPointAt(0),d=streetPath.getTangentAt(0),n=sisters.length>1,far=small()?(n?3.7:2.75):(n?3.1:2.7);
 const a=Math.atan2(d.x,d.z)+angle-defaultAngle;
 return {eye:V(p.x+sin(a)*far,1.12,p.z+cos(a)*far),target:V(p.x,.76,p.z),fov:small()?(n?58:52):44,near:.045,x:small()?.5:.7,y:small()?.32:.52}
}
function crossing(k){
 const pos=streetPath.getPointAt(k),d=streetPath.getTangentAt(k);
 return trailingView(pos,Math.atan2(d.x,-d.z),-.076,'street')
}
function apartmentView(eye,target,fov=66,x=.5,y=.48){
 const map=([a,b,c])=>flatPos(a,c,b);
 return {eye:map(eye),target:map(target),fov,x,y}
}
function giftView(){
 return apartmentView([.986+sway,1.41,3.808],[.414,1.139,5.718],small()?Math.min(83,Math.max(64,2*Math.atan(.318/camera.aspect)*180/PI)):53,.5,.456)}
function tableView(){
 return apartmentView([2.647+sway,1.644,2.795],[.511,1.202,5.822],small()?74:58,small()?.5:.667,small()?.285:.482)}
// The movie and the playable tour share the same threshold, first right
// turn and route past the television to the table.
const intoRoom=new T.CatmullRomCurve3([
 [entryX,topY,lastZ],[entryX,topY,entryZ-.21],
 ...[[.83,hallZ],[1.365,-.762],[1.682,-.513],[1.816,.138],[1.874,1.129],[1.662,2.55],[.831,4.047]].map(([x,z])=>flatPos(x,z).toArray())
].map(a=>V(...a)),false,'centripetal');
function tourRoom(u){
 const k=clamp((u-1.42)/6.92),p=intoRoom.getPointAt(k),d=intoRoom.getTangentAt(k);
 const yaw=Math.atan2(d.x,-d.z),inside=p.z<entryZ-.426;
 return {p,yaw,inside,view:trailingView(p,yaw,0,inside?'flat':'steps')}
}
function footPace(dt,moving){
 walkBlend=mix(walkBlend,moving,Math.min(1,dt*11));stepPhase+=dt*moving*9.02;
 let i=Math.floor(stepPhase/PI);
 if(i!==lastFoot&&moving>.26){lastFoot=i;tone(i%2?42:40,.142,.118,.005,'triangle',35)}
 pose(t,walkBlend)
}
function staging(inStairs,inRoom,onStage){
 const street=!inStairs&&!inRoom&&!onStage;
 outside.visible=street;stairs.visible=inStairs||state==='climb'||state==='knock'||(state==='enter'&&elapsed<3.36);room.visible=inRoom||state==='door'||state==='enter';
 theater.visible=onStage;frontLight.visible=street;
 insideLamp.visible=inStairs||inRoom;presentLight.visible=inRoom;
 sun.castShadow=street;
 env.color.setHex(inStairs?0xfffbf4:inRoom?0xfff3e7:0xebe4ff);
 env.groundColor.setHex(inStairs?0xe9dfd0:inRoom?0xffd49f:0xffb7ae);
 rim.color.setHex(inStairs?0xfff6e8:inRoom?0xf8e3cc:0x9eaaff);
 env.intensity=onStage?.72:street?1.331:inRoom?1.433:1.689;
 sun.intensity=onStage?1.61:street?2.23:inRoom?.784:.682;rim.intensity=street?1.85:inRoom?.457:.474;
}
function animateScene(dt){
 let u=elapsed,v,moving=0,p=approach,angleY=0,scale=1,indoor=false,inRoom=false,stage=false,doorOpen=0,aptOpen=0,showFig=true,opacity=1;
 if(state==='roam'){
 const r=playFrame(dt);
 if(!r)return;
 ({p,angleY,v,moving,indoor,inRoom,doorOpen,aptOpen,opacity}=r);
 showFig=opacity>.01;
 }else if(state==='home'||state==='depart'||state==='plaza'||state==='cross'){
 if(!drag){angle+=turn;turn*=Math.exp(-dt*7)}
 let k=state==='cross'?clamp(u/acrossTime):0;
 p=streetPath.getPointAt(k);
 let tangent=streetPath.getTangentAt(k);angleY=Math.atan2(-tangent.x,-tangent.z);
 if(state==='home')v=valgtNu?portrait():overview(reduce?0:t);
 else if(state==='depart'){
 let f=smooth(u/2.6);
 v=cameraBetween(homeView,manualStart?startCamera():crossing(0),f);
 if(f===1)go(manualStart?'roam':'plaza')
 }else{
 v=crossing(k);
 if(state==='cross'){moving=1.038;
 if(k<.236)caption('Across Gråbrødretorv …');else if(k>.535&&k<.738)caption('The pink house by the café.');else caption('');
 if(k===1||reduce)go('bell')}}
 }else if(state==='bell'){
 v=closeView();glowingBell.scale.setScalar(.68+.21*sin(t*4));
 }else if(state==='climb'){
 let k=clamp((u-1.146)/walkTime),d=mix(-foyerLength,endWalk,k);
 if(reduce){go('door');return}
 doorOpen=smooth((u-.779)/1.077);
 p=path(d);const facing=path(d+.092).sub(path(d-.092));angleY=Math.atan2(-facing.x,-facing.z);
 angleY=angleMix(angleY,0,smooth((d-endDistance+.12)/(endWalk-endDistance+.12)));
 const ahead=clamp((endDistance-d)/1.1),near=path(Math.min(d+.08,endWalk)),far=path(Math.min(d+.95,endWalk));
 let view=trailingView(p,angleMix(-angleY,bearing(near,far),smooth(ahead)),0,'steps');
 v=cameraBetween(closeView(),view,smooth((u-1.119)/1.436));
 moving=k>0&&k<1?.934:0;indoor=p.z<=.062;
 if(d>-.12){$('#floor').hidden=false;
 let floor=Math.min(3,Math.max(1,Math.floor((d+.276)/L)+1));$('.floorname').textContent='Up to the '+etage(floor);$('.track i').style.width=(k*100)+'%'}
 if(d>.32&&d<3.96)caption('Remember to breathe.');
 else if(d>10.024&&d<13.991)caption('The present weighs more than you. Maybe.');
 else if(d>19.451&&d<23.302)caption('Almost there!');
 else caption('');
 if(k===1)go('door')
 }else if(state==='knock'){
 const k=knockScene(u);p=k.p;v=k.v;aptOpen=k.open;indoor=true;
 // Seen through the visitors' own eyes once the camera has moved past them.
 showFig=k.close<.42;
 }else if(state==='door'||state==='enter'){
 const enter=state==='enter',shot=tourRoom(enter?u:0);
 p=shot.p;angleY=-shot.yaw;v=shot.view;
 aptOpen=enter?1:0;
 indoor=!shot.inside;inRoom=shot.inside;moving=enter&&u>1.42&&u<8.34?.699:0;
 if(enter&&(u>8.34||reduce))go('gift')
 }else{
 inRoom=true;showFig=false;
 v=state==='gift'?giftView():cameraBetween(giftView(),tableView(),state==='unbox'?smooth((u-.266)/1.366):1);
 if(state==='unbox'&&(u>1.675||reduce))go('guess')
 }
 if(!v)return;
 aptHinge.rotation.y=-aptOpen*1.548;doorHinge.rotation.y=doorOpen*1.566;
 let k=state==='unbox'?smooth(u/.92):['guess','found'].includes(state)?1:0;
 lid.position.set(-.86*k,.683+sin(k*PI)*.718-k*.246,.196*k);lid.rotation.set(-1.26*k,.26*k,-.47*k);
 stars.children.forEach((o,j)=>{let a=t*.69+j*2.39;o.position.set(cos(a)*(.547+.1*sin(j)),sin(a*1.836)*.337,sin(a)*.363);o.scale.setScalar(.448+.346*sin(j*6.28+t*3+j));o.rotation.z=j+t*.8});
 staging(indoor,inRoom,stage);
 if(state==='roam')playLayers();
 else if(['climb','door','knock','enter'].includes(state)){
  room.visible=inRoom;stairs.visible=!inRoom;
  outside.visible=!indoor&&!inRoom;peek.visible=aptOpen>0&&!inRoom;
  nearDoor.visible=outside.visible;returnWall.visible=!outside.visible;closedBack.visible=inRoom&&p.z<entryZ-1.29
 }
 if(['enter','roam'].includes(state)&&blendFrom&&t-blendAt<.5)showFig=false;
 figure.visible=showFig;
 const meet=state==='home'&&valgtNu;
 faceLight.visible=indoor||meet||(state==='enter'&&u<8.61);
 if(meet)faceLight.position.copy(v.eye).add(V(0,.5,0));
 if(indoor)faceLight.position.set(1.65,(state==='climb'||state==='roam'?p.y:topY)+2.389,centerZ-.315);
 else if(inRoom)faceLight.position.copy(flatPos(1.63,-.69,2.46));
 figure.position.copy(p);
 figure.rotation.y=angleY;figure.scale.setScalar(scale);footPace(dt,moving);
 if(showFig){
  const area=state==='roam'?walker.zone:inRoom?'flat':indoor||state==='climb'?'steps':'street';
  const slots=placeSisters(p,angleY,area,dt,state==='roam'?walker.footprints:null);
  frameLine(v,p,angleY,slots[1]);
  easeCamera(v,p,state==='climb'&&u<2.6||state==='roam'&&t-walker.ringAt<.8?'start':area,dt)
 }
 if(blendFrom&&t-blendAt<.95)v=cameraBetween(blendFrom,v,smooth((t-blendAt)/.95));
 lastCam={...v,eye:v.eye.clone(),target:v.target.clone()};
 tegnGed(aptOpen,dt);
 insideLamp.position.copy(v.eye);insideLamp.position.y+=.385;
 insideLamp.intensity=inRoom?1.627:indoor?1.025:0;
 insideLamp.color.setHex(inRoom&&((state==='enter'&&elapsed<7.8)||(state==='roam'&&walker.z<.1))?0xffbd78:0xffeed9);
 const walking=showFig&&!['home','depart'].includes(state);
 framePair(p,arm&&(indoor||inRoom)?bearing(v.eye,v.target):-angleY,indoor||inRoom,walking);
 look(v);atmosphere(t);
 if(renderer)renderer.render(scene,camera)
}
const conf=$('#confetti'),ink=conf.getContext('2d');let bits=[];
function party(x,y,n){
 if(reduce)return;conf.style.opacity=1;conf.width=innerWidth;conf.height=innerHeight;bits=[];
 for(let i=0;i<n;i++){let a=rnd()*TAU,r=(.36+rnd()*.8)*innerHeight;bits.push({x:innerWidth*x,y:innerHeight*y,vx:cos(a)*r,vy:sin(a)*r-317,q:rnd()*TAU,color:pick(['#ffcc55','#ff674c','#74dac1','#f5d6a5','#f4567e','#fa8b4c']),life:2+rnd()*1.576})}}
function burst(dt){if(!bits.length)return;ink.clearRect(0,0,conf.width,conf.height);bits=bits.filter(b=>{b.vx*=Math.exp(-1.923*dt);b.vy=b.vy*Math.exp(-dt*1.332)+dt*711;b.x+=b.vx*dt;b.y+=b.vy*dt;b.life-=dt;b.q+=dt*6.964;
 if(b.life<0)return false;ink.save();ink.translate(b.x,b.y);ink.rotate(b.q);ink.globalAlpha=Math.min(1,b.life);ink.fillStyle=b.color;ink.fillRect(-3,-6,7*sin(b.q*2),12);ink.restore();return true})}
function animate(now){
 let dt=Math.min(.0833,(now-prev)*.001||0);prev=now;
 if(!paused){t+=dt;elapsed+=dt;sway=mix(sway,goalX,dt*2);musik();animateScene(dt);burst(dt)}
 requestAnimationFrame(animate)
}
let valgtNu=false;
$('#people').replaceChildren(...PERSONER.map(p=>{
 const b=document.createElement('button'),i=document.createElement('i');
 i.textContent=p.navn[0];i.style.background=p.figurer[0].jakke;if(parseInt(p.figurer[0].jakke.slice(3,5),16)>190)i.style.color='#2b2140';b.append(i,p.navn);
 b.onclick=()=>{if(playing)initSound();vaelgPerson(p);valgtNu=true;angle=defaultAngle;turn=0;visValg();fanfare([67,72,76])};return b}));
// The opening words are shown once per visit, before anyone is chosen.
let sagaSet=false;
$('#sagaStart').textContent=SAGA.start;$('#sagaCitat').textContent='“'+SAGA.citat+'”';$('#sagaSlut').textContent=SAGA.slut;$('#sagaKnap').textContent=SAGA.knap;
$('#sagaKnap').onclick=()=>{sagaSet=true;if(playing)initSound();visValg();fanfare([60,64,67,72])};
function visValg(){
 document.body.classList.toggle('saga',!sagaSet);$('#saga').hidden=sagaSet;
 document.body.classList.toggle('met',valgtNu);$('#pick').hidden=valgtNu||!sagaSet;$('#ready').hidden=!valgtNu;
 if(valgtNu){$('#hello').textContent='Hi '+valgt.navn+'!';$('#lead').textContent='There is a present for you in my apartment. Can you find it?'}
}
$('#change').onclick=()=>{valgtNu=false;angle=defaultAngle;tilt=defaultTilt;turn=0;visValg()};
go('home');requestAnimationFrame(animate);
if(!renderer){
 $('#watch').hidden=true;$('#rotateHint').hidden=true;$('#world').hidden=true;
 $('#start').innerHTML=icon('gift')+'Open the present';
 $('#home').insertAdjacentHTML('beforeend','<div class="paperGift"><svg><use href="#gift"/></svg></div>');
}
world.addEventListener('webglcontextrestored',()=>{if(renderer){renderer.shadowMap.needsUpdate=true;resize()}});
world.addEventListener('click',e=>{
 if(!['plaza','bell','door','gift'].includes(state))return;
 const x=e.clientX/innerWidth,y=e.clientY/innerHeight;
 if(y>.14&&y<.83&&(state==='bell'||Math.abs(x-.5)<.35))$('#action').click()
});
