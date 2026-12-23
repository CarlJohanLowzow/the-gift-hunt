// The hallway, the two runs and the tapered steps use the same local coordinates
// as house.js. Height disambiguates the overlapping stories in the plan view.
const stepSize=rise/18,frontZ=centerZ+outer,backZ=centerZ-outer;
const guideSamples=[];
for(let d=-foyerLength;d<endWalk;d+=.084)guideSamples.push({...path(d),d});
guideSamples.push({...path(endWalk),d:endWalk});
const doorTarget={x:entryX,z:entryZ-.66,y:topY,d:endWalk+1.54};
function stairFraction(x,u){
 if(x>=0)return u>0?5*(1-x/run):13+5*x/run;
 return 5+8*Math.atan2(-x,u)/PI
}
function stairSurface(x,z,level,open=false){
 const u=z-centerZ,dy=(level-landing)/rise;
 // Account for shoulders, hair and the lip of the rail, not just the feet.
 if(z>3.74||x< -outer+.419||x>doorPlane-.427)return;
 if(z<backZ+.419){
  if(open&&level>topY-.143&&Math.abs(x-entryX)<.209&&z>entryZ-.72)return {y:topY,d:endWalk,where:'landing',story:3};
  return
 }
 // Leave room for the projecting sill at the outside of the turn.
 if(x< -outer+.696&&Math.abs(u)<1.30)return;
 if(z>frontZ-.419){
  if(level>landing+.24||x<2.165||x>3.918)return;
  if(z>-.359&&(x<2.688||x>3.456))return;
  if(z> -1.887&&x<2.692)return;
  if(z< -2.251&&z> -4.718&&x>3.36)return;
  if(z< -4.956&&(x<2.886||x>3.427))return;
  const y=stepTop*clamp((1.065-z)/.929);
  const height=z<-.295?stepTop+(landing-stepTop)*clamp((-z-.30)/1.58):y;
  return {y:height,d:-foyerLength+1.76-z,where:'vest',story:0}
 }
 if(x>=run){
  const n=clampRange(Math.round(dy),0,3);
  if(Math.hypot(x-run,u)<inner+.427)return;
  if(n===0){
   if(x>3.677||x>2.725&&z< -6.121&&z> -7.311||x<2.436&&z< -6.563)return;
   if(z> -5.77&&(x<2.841||x>3.464)&&x>1.82)return;
   const lower=clamp((-z-6.817)/1.06);
   return {y:landing-lower*.525,d:-Math.hypot(x-run,z-firstZ),where:'entry',story:0}
  }
  if(n===1&&x>3.334&&z< -5.76&&z> -7.719)return;
  if(n===2&&x>2.344&&x<3.192&&z< -8.018)return;
  if(x>doorPlane-.427)return;
  const d=(n-1)*L+flight+(n===3?Math.max(0,x-run):radius*Math.atan2(x-run,-u));
  return {y:landing+n*rise,d,where:'landing',story:n}
 }
 if(Math.hypot(Math.min(x,0),u)<inner+.427)return;
 if(level<landing+.99&&Math.hypot(x-(run-.415),u-inner-.05)<.503)return;
 const step=stairFraction(x,u),n=Math.round(dy-step/18);
 if(n===3&&u>inner+.427&&x>.387)return {y:topY,d:endDistance,story:3,where:'landing'};
 if(n<0||n>2)return;
 const s=step<5?run*step/5:step<13?run+landingTurn*(step-5)/8:run+landingTurn+run*(step-13)/5;
 const k=Math.floor(step),f=step-k;
 // A slim eased strip at each riser keeps both ascent and descent continuous.
 const y=landing+n*rise+stepSize*Math.min(18,k+smooth(f/.27));
 return {y,d:n*L+s,where:'flight',story:n}
}
function stairCandidate(p,x,z,open){
 const place=stairSurface(x,z,p.y,open);
 if(!place||Math.abs(place.y-p.y)>.235)return;
 return {x,z,...place}
}
function stairSweep(w,dx,dz,open){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.036));
 for(let k=0;k<n;k++){
  const x=w.x+dx/n,z=w.z+dz/n;
  let v=stairCandidate(w,x,z,open);
  if(!v&&Math.abs(dx)>.00001)v=stairCandidate(w,x,w.z,open);
  if(!v&&Math.abs(dz)>.00001)v=stairCandidate(w,w.x,z,open);
  if(v){
   Object.assign(w,v);
   if(w.footprints)w.footprints.push(V(v.x,v.y,v.z))
  }
 }
}
function canReachStair(w,p){
 const n=Math.max(1,Math.ceil(gap(w,p)/.053));
 let prev=w;
 for(let j=1;j<=n;j++){
  const v=stairCandidate(prev,mix(w.x,p.x,j/n),mix(w.z,p.z,j/n),w.unlatched);
  if(!v)return false;
  prev=v
 }
 return Math.abs(prev.y-p.y)<.294
}
// Only the optional guide uses the centre of the stairway. A player can join it
// from a side landing, the recess by the downstairs door, or any of the winders.
function joinStairGuide(w){
 let entries=[];
 for(let i=0;i<guideSamples.length;i++){
  const p=guideSamples[i],d=gap(w,p);
  if(d<3.82&&Math.abs(p.y-w.y)<1.17)entries.push({i,cost:d+Math.abs(p.y-w.y)*.65})
 }
 entries.sort((a,b)=>a.cost-b.cost);
 for(let e of entries)if(canReachStair(w,guideSamples[e.i]))return e.i;
 return -1
}
function nextStairPoint(w){
 const last=guideSamples.length-1;
 if(w.guide==null)w.guide=joinStairGuide(w);
 if(w.guide<0)return null;
 if(w.unlatched&&w.story===3&&canReachStair(w,doorTarget))return doorTarget;
 while(w.guide<last&&gap(w,guideSamples[w.guide])<.207&&canReachStair(w,guideSamples[w.guide+1]))w.guide++;
 return guideSamples[w.guide]
}
// Camera assistance: look about a metre ahead along the stairway, and let a
// steady push forward follow the turns without steering.
function lookAlong(i,flow=1){
 const last=guideSamples.length-1,at=k=>guideSamples[clampRange(k,0,last)];
 let a=at(i+flow),b=at(i+flow*12);
 if(gap(a,b)<.4){a=at(flow>0?last-6:6);b=at(flow>0?last:0)}
 return bearing(a,b)
}
function stairAssist(w,right,forward){
 if(w.unlatched||w.where==='vest'||forward<.08||lookId!==null||t<(w.freeLook||0))return null;
 const weight=1-smooth((Math.abs(right)/forward-.4)/.45);
 if(weight<.02)return null;
 let i=-1,best=1.5;
 for(let k=0;k<guideSamples.length;k++){
  const p=guideSamples[k],d=gap(w,p)+Math.abs(p.y-w.y)*2;if(d<best){best=d;i=k}
 }
 if(i<0)return null;
 const c=cos(w.yaw-lookAlong(i));
 if(!w.flow)w.flow=c>-.35?1:-1;else if(c*w.flow<-.45)w.flow*=-1;
 if(w.flow<0&&w.where==='entry')return null;
 const next=guideSamples[clampRange(i+4*w.flow,0,guideSamples.length-1)];
 if(gap(w,next)<.13||!canReachStair(w,next))return null;
 return {weight,dir:bearing(w,next)+Math.atan2(right,forward)*.35,look:lookAlong(i,w.flow)}
}
function stairLights(w){
 return; // the glowing route is switched off
 // Reuse the street's warm floor lights. Put each one on the actual tread.
 const start=Math.max(0,Math.round((w.d+foyerLength)/.084));
 let visible=0;
 for(let i=0;i<sparks.length;i++){
  const j=(Math.floor(start/5)+1+i)*5,s=guideSamples[j],o=sparks[i];
  o.visible=false;
  if(!s||i>11||w.unlatched||s.y>w.y+1.89)continue;
  const a=stairSurface(s.x,s.z,s.y);
  if(!a)continue;
  const y=a.where==='flight'?landing+rise*a.story+stepSize*Math.ceil(stairFraction(s.x,s.z-centerZ)):a.y;
  o.visible=true;o.position.set(s.x,y+.035,s.z);
  o.scale.setScalar(.518+.115*sin(t*4.2-i*.94));visible++
 }
 dots.visible=visible>0
}
function atFrontDoor(w){
 return w.story===3&&Math.abs(w.x-entryX)<.673&&Math.hypot(w.x-entryX,w.z-entryZ)<1.07
}
// The rear walker trails by 0.93 m. Finish with both pairs of feet on the mat.
const foyerMatZ=-3.19;
function enterStair(w){
 Object.assign(w,{x:doorX,z:Math.min(w.z,1.76),y:0,eyeBase:0,flow:1,freeLook:0,d:-foyerLength,where:'vest',story:0,yaw:0,pitch:0,
  zone:'steps',angle:0,guide:null,stickBase:null,steer:false,stalled:0,unlatched:false,turnHint:false,crossing:false});
}
function releaseStair(w,dt,input){
 Object.assign(w,{zone:'street',z:2.94,route:null,near:false,steer:false,camDist:null,auto:false,unlatched:false,from:null,lastCheck:null,crossing:false});
 w.tipUntil=0;
 return walkingFloor(w,dt,input)
}
function walkToRoom(w,input){
 Object.assign(w,{zone:'flat',x:entryZ-.022-w.z,z:hallZ+w.x-entryX,yaw:w.yaw+PI/2,
  near:false,route:null,from:null,lastCheck:null,steer:true,stickBase:null,enteredAt:t});
 tip('Go down the hall. The living room is on the right.',4);
 return walkingFloor(w,0,input)
}
function walkingSteps(w,dt,input){
 const {right,forward,fast}=input,opened=smooth((t-w.ringAt-.164)/.828);
 let aptOpen=w.unlatched?smooth((t-w.knockAt-.279)/.986):0;
 const allowDoor=aptOpen>.91,old=point(w.x,w.z),speed=fast?2.843:1.836;
 let dx=0,dz=0;
 if(w.auto&&(Math.abs(right)+Math.abs(forward))>.02)w.auto=false;
 if(w.crossing&&forward<-.22)w.crossing=false;
 if(w.crossing){
  // Carry both walkers past the sill and up the short flight, using the
  // same swept steps and follower trail as free movement. Stop on level ground.
  w.stickBase=null;
  w.yaw=angleMix(w.yaw,0,1-Math.exp(-dt*9));
  dz=-Math.min(w.z-foyerMatZ,dt*1.93);
 }else if(w.auto){
  w.stickBase=null;
  const next=nextStairPoint(w);
  if(next){
   const dir=bearing(w,next),amount=Math.min(gap(w,next),dt*2.038);
   dx=sin(dir)*amount;dz=-cos(dir)*amount;
   if(lookId===null){
    const door=w.unlatched&&next===doorTarget;
    w.yaw=angleMix(w.yaw,door?bearing(w,doorTarget):lookAlong(w.guide),1-Math.exp(-dt*(door?6:4.2)))
   }
  }else w.auto=false
 }else{
  w.guide=null;
  const help=stairAssist(w,right,forward);
  let dir;
  if(help){
   dir=angleMix(w.yaw+Math.atan2(right,forward),help.dir,help.weight);
   w.yaw=angleMix(w.yaw,help.look,1-Math.exp(-dt*4.2*help.weight));w.stickBase=null
  }else dir=steerPair(w,dt,right,forward);
  const magnitude=Math.hypot(right,forward);
  if(w.where==='vest'&&forward>.05&&Math.abs(right)<.38*forward&&cos(dir)>.88){
   dir=bearing(w,point(doorX,w.z-1));
   w.yaw=angleMix(w.yaw,dir,1-Math.exp(-dt*8));w.stickBase=null
  }else if(w.unlatched&&forward>0&&Math.abs(right)<.17&&w.steer){
   dir=bearing(w,Math.abs(w.x-entryX)>.152?point(entryX,entryZ+.453):doorTarget);w.yaw=angleMix(w.yaw,dir,.3);w.stickBase=null
  }
  dx=sin(dir)*dt*speed*magnitude;dz=-cos(dir)*dt*speed*magnitude
 }
 if(opened>.724)stairSweep(w,dx,dz,allowDoor);
 if(w.crossing&&w.z<=foyerMatZ+.001){
  w.crossing=false;
  tip(mobileInput()?'Go through the arch, then swipe to turn left.':'Go through the arch, then turn left with Q or the mouse.',4)
 }
 if(w.z>2.077)return releaseStair(w,dt,input);
 if(!w.turnHint&&w.where==='entry'&&!w.auto&&old.z>=frontZ-.419){
  w.turnHint=true;
  tip('The stairs are on the left, just past the arch.',2.94)
 }
 const dist=gap(w,old);
 if(dist>.00001){
  w.tipUntil=Math.min(w.tipUntil,t+2.722)
 }
 if(w.auto&&dist<.00001&&opened>.724&&(!w.unlatched||allowDoor)){
  w.stalled+=dt;w.guide=null;
  if(w.stalled>.36){w.auto=false;tip('Move a little to the side and try again.')}
 }else w.stalled=0;
 const range=Math.hypot(w.x-entryX,w.z-entryZ);
 if(w.unlatched&&(range>2.38||w.story!==3)){w.unlatched=false;aptOpen=0}
 const was=w.near;
 w.near=!w.unlatched&&atFrontDoor(w);
 if(w.near){
  if(!was){fanfare([67,72,76]);w.faceDoor=true}
  if(w.faceDoor&&Math.hypot(right,forward)<.01&&lookId===null)w.yaw=angleMix(w.yaw,bearing(w,point(entryX,entryZ)),1-Math.exp(-dt*3.4));
  else w.faceDoor=false;
  w.auto=false
 }
 w.eyeBase=mix(w.eyeBase,w.y,1-Math.exp(-dt*17.27));
 let p=V(w.x,w.y,w.z);
 const doorMix=smooth((t-w.ringAt)/.76);
 p.lerp(w.fromPos,1-doorMix);
 w.angle=-w.yaw;
 const view=trailingView(p,w.yaw,w.pitch,'steps',w.eyeBase);
 const v=doorMix<1?cameraBetween(w.fromCamera,view,doorMix):view;
 if(allowDoor&&w.z<entryZ-.426)return walkToRoom(w,input);
 w.onStreet=p.z>.062;
 stairLights(w);
 return {p,angleY:w.angle,v,moving:Math.min(1.43,dist/Math.max(.001,dt)/1.766),indoor:!w.onStreet,inRoom:false,doorOpen:opened,aptOpen,opacity:1}
}
// When the door opens, show only the space beyond its threshold. The apartment
// and the stairwell otherwise occupy some of the same volume in the diorama.
const portalPlane=new T.Plane(V(0,0,-1),entryZ-.012);
const peek=mk(stairs);
for(const obj of living.children.slice()){
 if(!obj.isMesh||!obj.geometry.attributes.color)continue;
 const slab=new T.Mesh(obj.geometry,obj.material.clone());
 slab.material.clippingPlanes=[portalPlane];slab.position.copy(room.position);slab.rotation.copy(room.rotation);peek.add(slab)
}
peek.visible=false;
if(renderer)renderer.localClippingEnabled=true;
const pramModel=stairs.getObjectByName('pram');
const returnWall=mk(stairs);
for(let s of [-1,1])box(returnWall,doorX+s*.968,2.489,-.046,.379,4.162,.08,oldWhite);
box(returnWall,doorX,3.892,-.058,1.614,1.409,.086,oldWhite);
box(returnWall,doorX,3.715,-.113,1.476,.906,.065,'!#3d4055');
for(let i=-1;i<=1;i++)for(let s of [-1,1]){
 const u=i*.68,l=Math.max(-.436,-.727-u),r=Math.min(.436,.727-u);
 line(returnWall,[doorX+u+l,3.715+s*l,-.157],[doorX+u+r,3.715+s*r,-.157],.019,'#32453e')
}
for(let i=0;i<3;i++){let h=(i+1)*.175,l=.958-.311*i;box(returnWall,doorX,h/2,l/2,1.85,h,l,'#79625e');box(returnWall,doorX,h-.016,l*.501,1.87,.038,l+.046,'#a78d78')}
returnWall.visible=false;
box(stairs,4.099,.943,centerZ,.138,1.421,3.407,plaster);
// Close the guardrail at the far end of the upper landing.
line(stairs,[-.072,topY+.874,centerZ+inner],[-.072,topY+.874,centerZ+outer],.054,rail,12);
for(let i=0;i<7;i++)mesh(stairs,spindle,oldWhite,-.072,topY,centerZ+inner+i*.188,1,1.022,1);
function resetStairLayers(){
 nearDoor.visible=true;peek.visible=false;returnWall.visible=false;
}
function showStairLayers(w){
 const inStair=w.zone==='steps';
 if(inStair){
  stairs.visible=true;
  room.visible=false;peek.visible=w.unlatched;
  nearDoor.visible=w.onStreet;returnWall.visible=!w.onStreet;
  outside.visible=w.onStreet||(w.z>-.88&&w.story===0&&cos(w.yaw)<0);
 }else{
  nearDoor.visible=true;returnWall.visible=peek.visible=false
 }
 closedBack.visible=w.zone==='flat'&&w.x>1.29;
}
