// The narrow vestibule and the winding, right-handed stair have different floor levels.
const centerZ=-7,radius=.956,firstZ=centerZ+radius,lastZ=centerZ-radius,run=1.46,inner=.224,outer=1.666,landing=1.35,rise=3.36,topY=landing+3*rise,doorPlane=4.054;
const entryX=2.566,entryZ=centerZ-outer,hallZ=-.856;
const rail='#9c602e',oldWhite='#fffdf7',plaster='#faf9f5',lower='#dfd8cc',taupe='#b29e8b',edge='#714c34',ash='#d0b596',shoeBlack='#292735',hardware='#ae813d';
const interior=mk(stairs),aptHinge=mk(stairs,entryX+.554,topY,entryZ);
const landingTurn=PI*radius,flight=2*run+landingTurn,L=flight+landingTurn,endDistance=L*2+flight,endWalk=endDistance+entryX-run;
const foyerCurve=new T.CatmullRomCurve3([[3.05,0,1.76],[3.05,0,-.8],[3.05,0,-2.636],[3.148,0,-4.371],[3.138,0,-5.177],[2.931,0,-5.829],[2.329,0,-5.991],[run,0,firstZ]].map(a=>V(...a)),false,'centripetal');
const foyerLength=foyerCurve.getLength();
function floorHeight(z){return (1-smooth((z-.14)/.94))*stepTop+(landing-stepTop)*clamp((-z-.46)/1.58)}
function stairPoint(k,r=radius){
 if(k<=run)return [run-k,centerZ+r];
 if(k<=run+landingTurn){let a=(k-run)/radius;return [-r*sin(a),centerZ+r*cos(a)]}
 if(k<=flight)return [k-run-landingTurn,centerZ-r];
 let a=(k-flight)/radius;return [run+r*sin(a),centerZ-r*cos(a)]
}
function path(d){
 if(d<0){
 const q=foyerCurve.getPointAt(clamp(1+d/foyerLength));q.y=floorHeight(q.z);return q}
 if(d>=endDistance)return V(run+d-endDistance,topY,lastZ);
 const floor=Math.floor(d/L),k=d-L*floor;
 let [x,z]=stairPoint(k);const count=k<run?k/run*5:k<run+landingTurn?5+(k-run)/landingTurn*8:13+Math.min(1,(k-run-landingTurn)/run)*5;
 return V(x,landing+rise*(floor+count/18),z)
}
function bar(g,x,y,z,w,h,d,c,rot=0){let a=box(g,x,y,z,w,h,d,c);a.rotation.y=rot;return a}
function wholeWall(g,x,z,rot,w,h,base=0){
 let q=mk(g,x,base,z);q.rotation.y=rot;
 box(q,0,h/2,-.067,w,h,.134,plaster);
 box(q,0,.457,0,w,.913,.026,lower);box(q,0,.917,.021,w,.037,.045,'#c7b9a7');box(q,0,.942,.014,w,.023,.056,oldWhite);
 box(q,0,.054,.03,w,.106,.073,'#e1d8c8');box(q,0,.109,.029,w,.018,.077,oldWhite);
 return q
}
function pane(q,w,h,count=3){
 box(q,0,0,.062,w+.19,h+.189,.17,'#dad1c2');box(q,0,0,.148,w,h,.066,'#575151');
 for(let i=0;i<count;i++){
 let x=w*((i+.5)/count-.5);box(q,x,0,.191,w/count-.064,h-.088,.015,'!#38343b');box(q,x+.018,h*.141,.204,w/count-.115,h*.416,.012,'!#444047');
 if(i===1)box(q,x+.09,.042,.209,.118,.292,.012,'!#63544a');
 box(q,x,0,.221,w/count,.032,.055,trim);box(q,x,-.16*h,.21,w/count,.021,.046,oldWhite)}
 for(let i=0;i<=count;i++)box(q,w*(i/count-.5),0,.237,i===0||i===count?.084:.071,h+.083,.087,oldWhite);
 for(let i of [-.5,.19,.5])box(q,0,h*i,.238,w+.075,.073,.092,oldWhite);
 box(q,0,-h/2-.053,.154,w+.276,.081,.363,'#e6dccb')
}
function nickel(g,x,y,z,r,c){
 let q=cyl(g,x,y,z,r,r,.047,c,18);q.rotation.x=PI/2;return q
}
function apartmentDoor(g,x,y,z,rot,n,main=false){
 const q=mk(g,x,y,z);q.rotation.y=rot;
 for(let j of [-1,1]){
 for(let [b,w,d,k] of [[.644,.177,.054,'#d7cdbf'],[.627,.131,.088,'#f2ede5'],[.57,.026,.107,oldWhite],[.693,.022,.096,oldWhite]])box(q,j*b,1.186,.042,w,2.4,d,k)
 }
 for(let [h,b,d] of [[2.34,.174,.059],[2.327,.098,.091],[2.374,.033,.116]])box(q,0,h,.046,1.458,b,d,oldWhite);
 box(q,0,.012,.014,1.182,.024,.153,'#b58759');
 let f=main?mk(aptHinge,-.556,0,0):q;
 box(f,0,1.149,.004,1.115,2.293,.061,taupe);
 for(let j=0;j<5;j++){let h=.262+j*.444;
 box(f,0,h,.031,.871,.307,.016,'#836c5b');box(f,0,h,.037,.851,.288,.02,'#a8927f');
 box(f,0,h,.047,.725,.192,.025,'#b6a18e');box(f,0,h+.1,.061,.738,.012,.014,'#cdb8a6')}
 for(let a of [.434,1.452]){
 nickel(f,-.49,a,.065,.044,'#7c7772');nickel(f,-.49,a,.089,.034,'#c2b9a7');box(f,-.49,a,.117,.006,.029,.006,black)}
 box(f,-.49,1.071,.068,.061,.259,.034,hardware);
 nickel(f,-.49,1.114,.105,.034,hardware);line(f,[-.49,1.116,.114],[-.49,1.116,.166],.018,hardware);
 line(f,[-.502,1.117,.166],[-.364,1.117,.166],.014,'#d29d58');sphere(f,-.367,1.117,.166,.019,.018,.018,brass);
 box(f,-.49,1.014,.089,.009,.034,.011,black);
 box(f,0,.929,.065,.39,.086,.029,'#876438');box(f,0,.931,.082,.362,.063,.021,'#a17a44');
 nickel(f,0,1.865,.059,.026,trim);nickel(f,0,1.865,.077,.016,black);
 if(main){
 label(f,0,1.808,.079,.261,.05,DOERSKILT,'#564332','#f3e8d2','bold',.68);
 for(let j=0;j<70;j++){let h=j===0?1.154:rnd()*2.2,a=j===0?.12:pick([-.552+rnd()*.021,.543-rnd()*.02,rnd()-.5]);let r=j===0?.028:rnd()*.006;
 leaf(f,a,h,.063,r,.36*r,.002,pick(['#7b402e','#775c48','#dac6aa'])).rotation.z=rnd()*1.08}
 nickel(q,.637,1.223,.116,.032,ivory);nickel(q,.637,1.223,.135,.014,hardware)
 }
 if(n===2){ring(f,0,1.62,.12,.166,.026,'#294432');for(let j=0;j<42;j++){let a=j*TAU/42;leaf(f,.161*cos(a),1.621+.161*sin(a),.137,.034,.023,.021,pick(['#284634','#436036','#48643c']))}
 for(let s of [-1,1]){leaf(f,s*.043,1.782,.181,.055,.039,.028,coral);box(f,s*.036,1.716,.156,.036,.115,.019,'#bc2634').rotation.z=s*.277}}
 if(n!==1&&n>=0)box(q,0,.012,.421,.894,.023,.561,'#7a4d2d')
}
function shoePair(g,x,y,z,c,h,s=1){
 for(let side of [-1,1]){let q=mk(g,x+side*.075*s,y,z+rnd()*.036);q.scale.setScalar(s);q.rotation.y=side*.09;
 sphere(q,0,.055,0,.068,.063,.145,c);sphere(q,0,.016,.005,.073,.021,.155,'#584941');
 cyl(q,0,.068+h*.5,-.05,.074,.061,h,c,10);cyl(q,0,.07+h,-.05,.057,.058,.007,'#291f2b',10);
 if(h<.13)for(let k=0;k<3;k++)box(q,0,.112,.031*k,.085,.011,.012,ivory)}
}
function vest(){
 let g=interior;
 // First steps behind the entrance, recessed passage and the semicircular fanlight.
 for(let s of [-1,1]){let x=doorX+s*1.134;
 let a=mk(g,x,0,-2.668);a.rotation.y=-s*PI/2;box(a,0,2.536,-.074,5.55,4.582,.145,oldWhite);
 box(a,0,1.039,0,5.53,2.073,.024,'#d8cebb');box(a,0,2.077,.025,5.53,.036,.051,trim);
 box(a,0,.58,.02,5.56,.156,.056,trim)}
 box(g,doorX,4.518,-2.678,2.319,.182,5.548,oldWhite);
 box(g,doorX,.473,-.16,2.321,.105,.748,'#a18971');
 for(let i=0;i<5;i++){let h=stepTop+.165*(i+1),z=-.618-i*.316;
 box(g,doorX,h-.114,z,2.246,.221,.329,'#b8a58d');box(g,doorX,h-.017,z+.004,2.255,.033,.34,'#cbb399');box(g,doorX,h-.013,z+.172,2.25,.032,.017,'#62422e')}
 box(g,doorX,landing-.086,-3.69,2.265,.17,3.396,'#ceb89c');
 box(g,3.042,landing+.009,-2.641,1.553,.018,.887,'#755134');
 cord(g,[[2.062,1.398,-.211],[2.062,1.486,-.556],[2.062,2.187,-1.993],[2.062,2.236,-2.246]],.029,'#97816c');
 for(let z of [-.35,-1.86])line(g,[1.923,1.451+(-z-.351)*.456,z],[2.054,1.451+(-z-.351)*.456,z],.026,hardware);
 let post=mk(g,4.136,landing+1.234,-3.617);post.rotation.y=-PI/2;
 box(post,0,0,0,1.481,.951,.166,'#33373b');
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){let x=(i-1)*.477,y=(j-1)*.304;box(post,x,y,.095,.46,.291,.058,'#545559');
 box(post,x,y+.066,.128,.362,.033,.008,'#22232c');box(post,x+.046,y-.039,.129,.15,.043,.009,'#d5cdc0');nickel(post,x-.121,y-.034,.132,.013,'#b7b9b6')}
 let b=mk(g,3.921,landing,-3.49);b.rotation.y=-PI/2;b.scale.setScalar(.85);bike(b,0,0,0,'#e0d9c8');
 const arch=mk(g,doorX,landing,-5.321);
 box(arch,-.849,1.18,0,.581,2.362,.18,lower);box(arch,.971,1.18,0,.387,2.362,.18,lower);box(arch,0,2.314,.038,2.256,.112,.145,oldWhite);
 for(let x of [-.572,.783])box(arch,x,1.176,.063,.084,2.343,.149,oldWhite);
 for(let i=0;i<24;i++){let a=i*PI/24,b=(i+1)*PI/24;
 line(arch,[.105+.736*cos(a),2.334+.736*sin(a),.081],[.105+.736*cos(b),2.334+.736*sin(b),.081],.045,oldWhite);
 let x=.105+.74*cos((a+b)*.5),hh=2.334+.74*sin((a+b)*.5);
 box(arch,x,(hh+3.15)/2,0,Math.abs(.754*(cos(b)-cos(a)))+.017,3.15-hh,.104,plaster)}
 box(arch,.105,2.706,0,.061,.712,.09,trim);
 box(arch,-.835,2.734,-.02,.446,.866,.089,plaster);box(arch,1.012,2.734,-.02,.351,.866,.089,plaster);
 sphere(g,2.654,4.077,-5.684,.181,.185,.181,'!#fffdeb');glow(g,2.654,4.077,-5.63,1.47,.38);
 // The lower double door is visible straight ahead beneath the returning flight.
 let rear=mk(g,3.023,landing-.492,-8.559);
 box(rear,0,1.205,0,1.824,2.416,.074,trim);
 for(let d of [-1,1]){
 box(rear,.411*d,1.172,.05,.79,2.166,.084,'#c9bda9');box(rear,d*.406,2.297,.113,.793,.201,.026,'#443e39');
 for(let j=0;j<5;j++){box(rear,.41*d,.331+j*.388,.103,.58,.267,.026,'#a1917e');box(rear,.41*d,.329+j*.388,.116,.554,.245,.023,'#cec3b1')}}
 for(let i=0;i<3;i++)box(g,3.063,landing-.175*(i+1)-.059,-7.137-i*.359,1.962,.121,.372,'#b69e89');
 let pram=mk(stairs,3.795,landing-.06,-6.736);pram.name='pram';
 for(let i of [-1,1]){ring(pram,i*.23,.151,0,.142,.037,black);line(pram,[i*.25,.151,0],[i*.184,.81,-.26],.025,iron)}
 box(pram,0,.458,0,.532,.13,.648,'#323744');sphere(pram,0,.776,-.21,.322,.371,.244,'#31343b');
 box(pram,-.268,.115,.313,.851,.073,.32,'#372f5a');for(let s of [-1,1])box(pram,s*.422-.268,.124,.312,.046,.179,.35,'#c8413f').rotation.z=s*-.242;
}
const spindle=new T.LatheGeometry([[.035,0],[.035,.13],[.027,.149],[.023,.168],[.027,.196],[.039,.212],[.039,.232],[.023,.248],[.017,.327],[.018,.492],[.019,.553],[.034,.569],[.034,.587],[.02,.598],[.017,.622],[.028,.642],[.03,.666],[.021,.676],[.022,.746],[.034,.778],[.034,.861]].map(([x,y])=>new T.Vector2(x,y)),10);
function treadSec(i){
 let a=i*PI/8;
 if(i<0||i>8){let s=i<0?1:-1;let x=i<0?-i*run/5:(i-8)*run/5;return [[x,centerZ+s*outer],[x,centerZ+s*inner]]}
 let k=outer/Math.max(Math.abs(sin(a)),Math.abs(cos(a)));
 return [[-k*sin(a),centerZ+k*cos(a)],[-inner*sin(a),centerZ+inner*cos(a)]]}
function woodenStair(){
 let g=interior;const h=rise/18;
 box(g,1.222,.604,centerZ,6.016,.428,3.575,'#b39a81');
 box(g,.088,.963,centerZ,3.508,.721,3.475,'#d6c6ad');
 for(let s of [-1,1])box(g,1.18,.811,centerZ+s*outer,5.977,1.049,.074,plaster);
 box(g,-outer,.856,centerZ,.075,1.127,3.441,plaster);
 for(let s of [-1,1]){
 let q=mk(g,0,landing,centerZ+s*(outer+.061));q.rotation.y=s>0?PI:0;
 box(q,0,6.51,-.008,2*run+.008,13.349,.133,plaster);
 }
 box(g,-outer-.063,landing+6.483,centerZ,.128,13.364,outer*2+.23,plaster);
 box(g,1.22,topY+3.079,centerZ,6.253,.175,3.538,plaster);
 for(let n=0;n<4;n++){
 let y=landing+n*rise;
 // Landing edges and the multiple narrow doors at right angles.
 if(n===0){
 box(g,run+1.12,y-.116,centerZ+.951,2.978,.234,1.477,'#d7c6b0');
 box(g,run+.251,y-.116,centerZ-.643,.974,.232,1.908,'#d7c6b0');
 box(g,run+1.313,y+1.197,centerZ-1.742,2.685,3.934,.147,plaster);
 box(g,doorPlane+.083,y+1.612,centerZ,.147,3.814,3.384,plaster)
 }else{
 box(g,(run+doorPlane)/2,y-.134,centerZ,doorPlane-run+.053,.226,3.404,'#f3eee1');
 box(g,(run+doorPlane)/2,y-.024,centerZ,doorPlane-run+.069,.048,3.376,'#cab59e');
 // The first door sits on the left wall at the last riser. Two more doors
 // face the stairwell and the fourth sits alongside the next run.
 const width=doorPlane-run,midX=(run+doorPlane)/2;
 wholeWall(g,midX,centerZ+outer,PI,width,rise,y-.02);
 apartmentDoor(g,entryX,y,centerZ+outer-.023,PI,-1);
 wholeWall(g,doorPlane+.035,centerZ,-PI/2,outer*2+.152,rise,y-.02);
 for(const z of [lastZ+.125,firstZ-.125])apartmentDoor(g,doorPlane,y,z,-PI/2,-1);
 for(const [a,b] of [[run,entryX-.558],[entryX+.558,doorPlane+.085]])wholeWall(g,(a+b)/2,entryZ,0,b-a,rise,y-.02);
 box(g,entryX,y+2.827,entryZ-.067,1.138,1.09,.135,plaster);
 apartmentDoor(g,entryX,y,entryZ,0,n,n===3);
 // Slim painted conduits and junction box alongside the two landing doors.
 line(g,[doorPlane-.017,y+.138,centerZ],[doorPlane-.017,y+3.332,centerZ],.018,'#e1d8cc');
 line(g,[doorPlane-.017,y+3.309,centerZ],[2.65,y+3.309,centerZ],.014,'#e1d8cc');
 box(g,doorPlane-.035,y+1.669,centerZ,.074,.113,.103,'#b3a998');
 for(let i=0;i<6;i++)box(g,doorPlane-.02,y+.237+i*.582,centerZ,.06,.02,.042,'#d7cdbf');
 if(n===1){const boots=mk(g,3.704,y,centerZ+.343);boots.rotation.y=-PI/2;
 let i=0;for(let [c,ht,s] of [['#54362c',.041,1],['#272229',.277,1.08],['#73a4ae',.082,.92],['#ba3d62',.062,.9],['#d59d95',.05,.915],['#d7c3ac',.053,.827]]){shoePair(boots,-1.23+i*.298,0,0,c,ht,s);i++}}
 else if(n===2)shoePair(g,3.074,y,-8.414,'#36323a',.121);
 let globe=mk(g,2.65,y+3.119,centerZ);cyl(globe,0,.074,0,.213,.222,.086,oldWhite);sphere(globe,0,0,0,.21,.115,.21,'!#fffdeb');glow(globe,0,-.126,0,1.417,.43);
 }
 if(n===3)continue;
 let windowWall=mk(g,-outer+.006,y+rise*.5+1.495,centerZ);windowWall.rotation.y=PI/2;
 pane(windowWall,2.082,1.79,3);
 for(let i of [-1,1]){
  box(windowWall,i*1.14,.288,.068,.1,2.537,.18,'#f1e9db');
  for(let k of [-.57,.14,.67])box(windowWall,i*.678,k,.281,.026,.088,.036,'#a29a8d')
 }
 box(windowWall,0,1.016,.063,2.366,.155,.191,oldWhite);
 let railPts=[],under=[],wallLine=[];
 for(let i=0;i<18;i++){
 let a=treadSec(i-5),b=treadSec(i-4),Y=y+h*(i+1),mid=[mix(a[1][0],b[1][0],.49),mix(a[1][1],b[1][1],.49)];
 // Dark wooden nosing on top of a pale riser, with a triangular winder at the return.
 let step=[...a,...b.slice().reverse()];block(g,step,Y-h-.096,h+.073,'#e4d7c7');
 block(g,step,Y-.026,.026,pick(['#d0bea7','#cdb9a4','#d4c0ac','#c6b6a2']));
 // A continuous plaster soffit and curved closed stringer below the spindles.
 const A0=a[0],A1=a[1],B0=b[0],B1=b[1];
 function strip(a,b,c,d,top,bottom,color){
  let geo=cube.toNonIndexed(),ps=geo.attributes.position;
  for(let j=0;j<ps.count;j++){
   const end=ps.getZ(j)>0,outerEdge=ps.getX(j)>0;
   const q=end?(outerEdge?d:c):(outerEdge?b:a);
   ps.setXYZ(j,q[0],Y+(end?0:-h)+(ps.getY(j)>0?top:bottom),q[1])
  }
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const mat=material(color);
  mesh(g,geo,mat,0,0,0)
 }
 strip(A0,A1,B0,B1,-.027,-.204,'#eee8df');
 const along=(A,B,d)=>{let k=d/Math.hypot(B[0]-A[0],B[1]-A[1]);return [mix(A[0],B[0],k),mix(A[1],B[1],k)]};
 strip(along(A1,A0,.054),along(A1,A0,-.076),along(B1,B0,.054),along(B1,B0,-.076),.084,-.254,'#ede6dc');

 const v=V(a[1][0]-a[0][0],0,a[1][1]-a[0][1]),cx=(a[0][0]+a[1][0])/2,cz=(a[0][1]+a[1][1])/2;
 bar(g,cx,Y-.019,cz,v.length()+.017,.036,.027,edge,-Math.atan2(v.z,v.x));
 if(n||i>1)mesh(g,spindle,oldWhite,mid[0],Y-.055,mid[1],1,1.003,1);
 let sy=Y-h*.5;under.push([mid[0],sy-.071,mid[1]]);railPts.push([mid[0],sy+.895,mid[1]]);
 const A=a[0],B=b[0];let mX=(A[0]+B[0])/2,mZ=(A[1]+B[1])/2;
 const dx=B[0]-A[0],dz=B[1]-A[1],long=Math.hypot(dx,dz),orient=-Math.atan2(dz,dx);
 let wallPiece=mk(g,mX,sy,mZ);wallPiece.rotation.y=orient;
 const dadoPart=box(wallPiece,0,.399,-.002,long+.005,.966,.054,'#e0d6c6');
 for(let j=0;j<6;j++){
 const u=(rnd()-.5)*long*.81;
 leaf(wallPiece,u,.22+rnd()*.586+h*u/long,.028,.002+rnd()*.009,.002+rnd()*.008,.002,pick(['#b9ab97','#c6b7a5','#c1b19d']));
 }
 let geo=cube.clone();let pts=geo.attributes.position;for(let i=0;i<pts.count;i++)pts.setY(i,pts.getY(i)+pts.getX(i)*h/.966);dadoPart.geometry=geo;
 for(let [t,col,w] of [[.874,'#bbb09f',.034],[.9,'#f1e7d5',.022],[.117,'#f3ebdd',.067]]){
 let p=box(wallPiece,0,t,0,Math.hypot(long,h)+.013,w,.076,col);p.rotation.z=Math.atan2(h,long)}
 }
 if(n)railPts.unshift([run+.025,y+.864,centerZ+inner]);
 else railPts.splice(0,2,[run-.415,y+2*h+.89,centerZ+inner+.05],[run-.536,y+2*h+.904,centerZ+inner+.023]);
 railPts.push([run+.015,y+rise+.883,centerZ-inner]);
 under.unshift([run+.038,y-.049,centerZ+inner]);under.push([run+.012,y+rise-.066,centerZ-inner]);
 cord(g,under,.089,'#f1e8dc',66);cord(g,railPts,.053,rail,100);
 cord(g,railPts.map(([x,y,z])=>[x,y+.043,z]),.018,'#be8856',88);
 if(n===0){
  // The two lowest treads sweep round the newel. The return ends in the wall
  // dividing the stair from the short run down towards the double doors.
  for(let j=0;j<2;j++){
   const off=run-(j+1)*run/5,z=centerZ+inner+.114,r=j?.223:.319;
   const cx=off+run/5-r,t=y+h*(j+1),outline=[];
   for(let b=0;b<=32;b++){let a=b*PI/32;outline.push([cx+r*cos(a),z-r*sin(a)])}
   block(g,outline,t-h-.014,h+.009,'#e1d3c4');
   block(g,outline,t-.012,.016,'#d0bea8');
   const lip=outline.map(([x,z])=>[x,t-.012,z]);
   cord(g,lip,.017,edge,32)
  }
  const newel=mk(g,run-.415,y+2*h,centerZ+inner+.05);
  mesh(newel,spindle,oldWhite,0,0,0,2.29,1.039,2.29);
  cyl(newel,0,.079,0,.115,.131,.161,'#e3d8c8',24);
  for(const yy of [.164,.215,.629,.809])cyl(newel,0,yy,0,.094,.094,.028,oldWhite,24);
  cyl(newel,0,.885,0,.097,.103,.071,rail,24);
  // A rounded string board rises over the low double doors.
  const skirt=new T.Shape();
  skirt.moveTo(.68,-.042);skirt.lineTo(1.988,-.042);skirt.lineTo(1.988,3.119);
  skirt.lineTo(-.12,2.11);skirt.bezierCurveTo(.59,1.667,.822,1.173,.68,-.042);
  const carcass=new T.ExtrudeGeometry(skirt,{depth:.127,bevelEnabled:false});
  mesh(g,carcass,plaster,0,y,centerZ-inner-.037);
  box(g,1.985,y+1.516,centerZ-.852,.118,3.115,1.624,plaster);
  for(const s of [-1,1]){
   const board=mk(g,1.984,y,centerZ-.092+s*.032);
   box(board,0,1.052,-.066,.082,2.169,.184,oldWhite)
  }
 }
 let curve=[];for(let i=0;i<=12;i++){let a=PI*i/12,x=run+inner*sin(a),z=centerZ-inner*cos(a);curve.push([x,y+rise+.88,z]);if(i%3===0)mesh(g,spindle,oldWhite,x,y+rise,z,1.08,1.02,1.08)}
 cord(g,curve,.055,rail,32);cord(g,curve.map(([x,y,z])=>[x,y-.024,z]),.088,'#eaddc9',28).position.y=-.806;
 if(n===2){
 for(let j=0;j<=9;j++)mesh(g,spindle,oldWhite,run-j*.184,y+rise,centerZ+inner,1,1.036,1);
 line(g,[run,y+rise+.874,centerZ+inner],[0,y+rise+.874,centerZ+inner],.054,rail,12);
 box(g,.785,y+rise-.148,centerZ+.999,1.852,.293,1.39,'#d9c7af');
 }
 }
}
vest();woodenStair();batch(interior);batch(aptHinge);
for(const piece of interior.children)if(piece.isMesh&&piece.material.vertexColors)piece.material.side=T.DoubleSide;
room.position.set(entryX-hallZ,topY,entryZ-.022);room.rotation.y=PI/2;
const living=mk(room),parcel=mk(room,.447,.835,5.571),lid=mk(parcel,0,.683,0),stars=mk(room,.447,1.571,5.571);
parcel.scale.setScalar(.741);
const ivoryPaint='#fff6df',whitePaint='#fffdf8',hFloor='#e6cfae';
function artPrint(g,x,y,z,w,h,ang,col){
 let q=mk(g,x,y,z);q.rotation.y=ang;
 box(q,0,0,0,w,h,.039,'#855a35');box(q,0,0,.025,w-.031,h-.033,.011,ivoryPaint);box(q,0,0,.032,w-.115,h-.131,.006,col);box(q,0,-h*.127,.037,w-.119,h*.176,.006,'#84564b');
 nickel(q,-w*.124,h*.116,.029,.045,'#ffb25b')
}
function flatLamp(g,x,y,z){
 cyl(g,x,y+.347,z,.012,.014,.664,'#39302d');cyl(g,x,y+.083,z,.135,.502,.185,'!#fff7dd',8);cyl(g,x,y-.102,z,.502,.219,.147,'!#fffdeb',8);cyl(g,x,y-.018,z,.508,.508,.015,'#9b7955',8);glow(g,x,y-.193,z,1.877,.59)
}
function apartment(){
 const g=living;
 box(g,.16,2.964,1.823,7.372,.143,12.338,'#f8f2e7');
 for(let i=0;i<32;i++){
 let x=-3.416+i*.231;
 box(g,x,-.036,1.834,.229,.071,12.296,pick(['#e4ceaf','#e3c9aa','#eed9bf','#ddc6a9']));
 for(let j=0;j<3;j++)box(g,x,.002,-3.828+j*3.93+rnd()*3.2,.226,.004,.009,'#bfa487')}
 // Look straight down the hallway from the landing. The kitchen opens on
 // the left and the first opening on the right leads directly to the lounge.
 for(let [a,b] of [[-3.5,.949],[2.596,3.717]]){
  box(g,(a+b)/2,1.471,.094,b-a,2.96,.157,oldWhite);
  box(g,(a+b)/2,.089,-.007,b-a,.178,.065,whitePaint)
 }
 box(g,1.772,2.641,.094,1.677,.599,.157,ivoryPaint);
 for(let x of [.955,2.59])box(g,x,1.19,.094,.094,2.38,.268,whitePaint);
 box(g,1.772,2.352,.094,1.752,.116,.266,whitePaint);
 box(g,1.772,.012,.094,1.584,.026,.178,'#b58d64');
 for(let [a,b] of [[-3.5,.15],[1.562,3.716]]){box(g,(a+b)/2,1.47,-1.685,b-a,2.969,.128,'#f4dac2');box(g,(a+b)/2,.068,-1.583,b-a,.138,.074,trim)}
 box(g,.852,2.651,-1.645,1.446,.561,.142,oldWhite);
 for(let x of [.15,1.558])box(g,x,1.184,-1.646,.102,2.41,.2,whitePaint);
 for(const sign of [-1,1]){
  const z=hallZ+sign*.744;
  box(g,0,1.193,z,.151,2.391,.376,ivoryPaint);
  box(g,.057,1.187,hallZ+sign*.591,.105,2.376,.098,whitePaint)
 }
 box(g,0,2.626,hallZ,.154,.659,1.946,ivoryPaint);
 // Pale brick kitchen wall, extractor, steel oven and worktop.
 box(g,-.086,1.491,-4.084,6.718,2.971,.136,'#c7ab8e');
 for(let i=0;i<17;i++)for(let j=0;j<22;j++)box(g,-3.337+j*.308+(i%2?.15:0),1.022+i*.112,-3.994,.298,.103,.057,pick(['#aa7953','#cc9560','#d3ac81','#e1b78e','#b68b65','#ca8a62','#e8c89f']));
 box(g,-.117,.444,-3.538,6.434,.892,.777,whitePaint);
 box(g,-.117,.923,-3.535,6.487,.073,.885,'#cc9a68');
 for(let i=-4;i<=4;i++)if(i){box(g,i*.654,.506,-3.131,.633,.751,.049,'#fff9ee');box(g,i*.654,.78,-3.098,.229,.024,.021,'#a8a2a3')}
 box(g,0,.511,-3.073,.63,.694,.099,'#a3a2a5');box(g,0,.433,-3.004,.537,.398,.066,'#373539');box(g,0,.734,-2.998,.58,.103,.055,'#343337');
 box(g,0,.731,-2.96,.122,.046,.017,'!#98c2f4');box(g,0,.628,-2.947,.527,.032,.088,'#dbd5c6');
 box(g,.011,.975,-3.489,.687,.032,.514,'#363138');cyl(g,.139,1.055,-3.435,.186,.158,.092,iron,18);line(g,[.15,1.081,-3.5],[.577,1.085,-3.468],.023,black);
 box(g,0,2.398,-3.822,.441,1.057,.278,'#98938c');box(g,0,1.854,-3.691,.968,.091,.618,'#797577');
 line(g,[-1.21,1.553,-3.88],[-.404,1.553,-3.88],.021,iron);for(let i=0;i<4;i++){let x=-1.173+i*.15;line(g,[x,1.54,-3.87],[x,1.209,-3.81],.014,'#61615d');sphere(g,x,1.184,-3.813,.052,.09,.024,'#89807b')}
 for(let x of [-1.22,1.364]){
 line(g,[x,2.527,-3.972],[x,2.324,-3.515],.019,'#514136');cyl(g,x,2.22,-3.515,.056,.152,.213,'#413833');
 sphere(g,x,2.122,-3.515,.1,.041,.101,hot);glow(g,x,2.103,-3.513,.714,.413)
 }
 for(let i=0;i<7;i++){let x=.642+i*.127;cyl(g,x,1.093,-3.704,.047,.052,.315,pick(['#613a2c','#a45037','#354f40']));cyl(g,x,1.287,-3.704,.023,.023,.12,'#694631')}
 box(g,1.523,.516,-2.057,.666,1.03,.598,'#363233');box(g,1.458,1.218,-2.062,.463,.405,.414,'#88817b');box(g,1.459,1.211,-1.841,.308,.21,.062,'#332e2e');
 box(g,1.447,1.133,-1.786,.42,.029,.28,'#b4b2a7');nickel(g,1.335,1.278,-1.774,.044,'#2c272a');
 cyl(g,1.484,1.179,-1.749,.055,.048,.095,'#f3d8b8');line(g,[1.562,1.319,-1.775],[1.562,1.209,-1.737],.013,'#544742');
 for(let j=0;j<3;j++)artPrint(g,1.944+j*.612,1.731,-1.578,.371,.48,0,['#d39273','#758288','#bd9d72','#617669'][j]);
 box(g,3.674,2.758,-.732,.136,.504,1.916,ivoryPaint);
 for(let z of [-1.629,.032])box(g,3.674,1.399,z,.14,2.788,.286,ivoryPaint);
 let mirror=mk(g,3.589,1.271,-.838);mirror.rotation.y=-PI/2;// The mirrored corridor is a second, reversed piece of the hall behind the glass.
 for(let s of [-1,1]){box(mirror,s*.703,0,0,.055,2.51,.06,'#d3cec0');box(mirror,0,s*1.229,0,1.439,.064,.06,'#b8b29d')}
 box(mirror,0,-1.27,0,1.436,.048,.095,whitePaint);
 for(let s of [-1,1])box(mirror,s*.76,.05,-2.085,.134,2.82,4.196,'#c7ada0');
 box(mirror,0,-1.265,-2.092,1.669,.064,4.241,'#c49e74');
 box(mirror,0,1.391,-2.092,1.669,.068,4.241,'#f3d9b8');
 box(mirror,0,0,-4.154,1.777,2.911,.083,'#a39182');
 box(mirror,.021,-.08,-4.087,.824,2.36,.168,trim);
 box(mirror,.02,-.08,-3.96,.736,2.26,.158,'!#76939e');
 for(let i=0;i<4;i++){artPrint(mirror,-.677,.41,-.526-i*.795,.432,.477,PI/2,i%2?'#9e7b6e':'#586371');
 let z=-1.349-i*.236; sphere(mirror,.526,.026,z,.223,.62,.161,i%2?'#342f31':'#2e2e33');
 sphere(mirror,.52,.634,z,.188,.19,.15,'#352e2e');shoePair(mirror,.536,-1.231,z,'#332832',.06,.77)}
 box(mirror,.492,-1.009,-1.54,.462,.035,1.326,'#6d5645');
 sphere(mirror,0,1.122,-1.337,.181,.178,.182,'!#ffe6b4');
 const glass=new T.MeshBasicMaterial({color:0xb8ccdf,opacity:.11,transparent:true,depthWrite:false});
 plane(mirror,0,0,.018,1.372,2.407,glass);
 box(g,3.136,.223,-.182,1.045,.046,.388,'#755943');line(g,[2.686,2.02,-.181],[3.584,2.02,-.181],.02,iron);
 for(let j=0;j<4;j++){let x=2.806+j*.211,a=mk(g,x,0,-.213);shoePair(g,x,.249,-.198,j%2?'#32282d':'#7f6650',.062,.686);a.rotation.y=-.32+j*.191;
 let c=['#393037','#392f2d','#2d2d36','#1e2630'][j];sphere(a,0,1.349,0,.173,.641,.225,c);
 sphere(a,0,1.908,0,.16,.185,.204,c);for(let i=0;i<6;i++)sphere(a,0,.935+i*.158,.113,.142,.133,.188,c);
 line(a,[.079,1.832,-.188],[.08,.891,-.223],.008,'#9c8b7b');
 for(let k=0;k<5;k++)sphere(a,0,1.027+k*.174,-.067,.195,.121,.169,c);
 line(a,[-.078,1.751,-.159],[-.146,1.067,-.332],.105,c);shoePair(g,x,.014,-.363,c,.078,.705)}
 sphere(g,2.175,2.589,-.815,.221,.214,.221,hot);glow(g,2.176,2.546,-.812,1.63,.65);
 // The viewing axis now turns into the dining room, looking past the TV and French doors.
 for(let s of [-1,1])wholeWall(g,s<0?-3.36:3.675,3.921,s<0?PI/2:-PI/2,7.608,3.01);
 let face=mk(g,3.579,1.488,1.541);face.rotation.y=-PI/2;
 box(face,0,0,0,1.794,1.024,.071,'#22212c');
 const screen=texture(512,288,c=>{let b=c.createLinearGradient(0,0,431,281);b.addColorStop(0,'#101d44');b.addColorStop(.6,'#1466b8');b.addColorStop(1,'#2c93d1');c.fillStyle=b;c.fillRect(0,0,512,288);
 for(let j=0;j<5;j++){c.fillStyle=['#35426e','#60a1d1','#c08562','#233761','#647da8'][j];c.fillRect(18+96*j,199,88,56)}
 c.fillStyle='#ff5444';c.fillRect(25,109,26,6);c.fillStyle='#cbeaff';c.font='bold 31px Arial';c.fillText('MERRY CHRISTMAS',25,149);c.fillRect(25,166,86,4);c.fillRect(25,174,55,4)});
 plane(face,0,0,.042,1.746,.959,screen);
 let french=mk(g,3.583,0,3.987);french.rotation.y=-PI/2;box(french,0,1.253,0,2.219,2.521,.129,oldWhite);
 for(let s of [-1,1]){
 for(let i=0;i<2;i++)for(let j=0;j<5;j++)box(french,s*(.291+i*.455),.477+j*.409,.076,.404,.365,.039,pick(['#6e6667','#6a666b','#817a77']));
 line(french,[s*.069,1.157,.112],[s*.222,1.157,.112],.019,iron)}
 artPrint(g,3.577,1.643,6.134,.519,.833,-PI/2,'#aa8a6b');
 wholeWall(g,.141,7.795,PI,7.194,3.02);
 for(let x of [2.302,-.438,-2.527]){
 let q=mk(g,x,1.673,7.758);q.rotation.y=PI;pane(q,1.491,1.866,2);
 box(q,0,-1.365,.197,1.523,.614,.159,whitePaint);for(let i=0;i<25;i++)box(q,-.703+i*.059,-1.377,.288,.027,.577,.027,'#e0dbcf');
 for(let i of [-1,1])sphere(q,i*.363,.873,.313,.44,.121,.073,'#e8d1aa');
 box(q,0,.958,.272,1.771,.136,.152,'#ebd3a9');box(q,.509,-.859,.316,.145,.164,.134,'#bb835a')}
 const table=mk(g,.359,0,5.978);shadow(table,0,0,0,4.252,2.245);
 box(table,0,.791,0,2.746,.078,1.061,'#e5bf8c');
 for(let i of [-1,1])for(let s of [-1,1])box(table,i*1.253,.395,s*.437,.089,.799,.092,'#c69969');
 for(let [x,z,r] of [[.704,-.762,0],[-.586,-.753,0],[.708,.779,PI],[-.571,.74,PI],[1.624,0,-PI/2],[-1.597,0,PI/2]]){
 const q=mk(table,x,0,z);q.rotation.y=r;
 for(let a of [-1,1])for(let b of [-1,1])line(q,[a*.226,.01,b*.229],[a*.134,.512,b*.139],.015,'#8e8d87');
 sphere(q,0,.484,0,.267,.043,.241,'#292525');sphere(q,0,.717,-.216,.256,.242,.043,'#352f2d').rotation.x=-.24;
 for(let s of [-1,1])line(q,[s*.188,.469,-.093],[s*.209,.762,-.226],.015,'#8b8276')}
 for(let j of [-1,1]){let x=j*.575;
 cyl(table,x,.852,.067,.105,.114,.034,hardware);cyl(table,x,.998,.067,.022,.03,.274,hardware);cyl(table,x,1.134,.067,.047,.076,.085,hardware);cyl(table,x,1.286,.067,.025,.025,.255,trim);
 leaf(table,x,1.438,.067,.026,.057,.027,hot);glow(table,x,1.443,.067,.421)}
 flatLamp(g,.351,2.192,5.968);
 // Furnishings on the reverse side of the lounge.
 flat(g,-.956,.009,2.166,3.78,2.667,'#834834');for(let i of [-1,1])box(g,-.958,.014,2.166+i*1.278,3.774,.014,.086,'#293a52');
 const sofa=mk(g,-2.584,0,2.132);sofa.rotation.y=PI/2;box(sofa,0,.319,0,3.08,.498,1.1,'#7f8186');box(sofa,0,.758,-.447,3.128,.901,.33,'#989699');
 for(let x of [-1,0,1]){box(sofa,x,.586,0,.988,.193,.924,'#b5b1ac');box(sofa,x,.886,-.335,.961,.64,.28,'#a29e9f')}
 for(let s of [-1,1])box(sofa,s*1.42,.661,.033,.24,.571,1.124,'#98979c');
 plant(g,-2.291,0,4.415,1.61,'#b4755b');plant(g,-2.52,0,6.937,1.353,'#d7986e');
 for(let i=0;i<5;i++){box(g,-3.073,.366+i*.447,5.639,.443,.062,1.854,'#a56f48');
 for(let j=0;j<13;j++){let h=.244+rnd()*.16;box(g,-3.05,.402+i*.447+h*.5,4.88+j*.122,.267,h,.105,pick([pine,wood,brass,coral,black]))}}
 for(let j of [-1,1]){
 box(parcel,0,.343,j*.37,.926,.674,.05,'#c31938');box(parcel,0,.354,j*.371,.151,.69,.059,brass);
 box(parcel,j*.441,.343,0,.049,.674,.79,'#c31938');box(parcel,j*.444,.354,0,.054,.691,.139,brass)}
 box(parcel,0,.054,0,.914,.118,.774,'#9b1333');box(parcel,0,.596,0,.836,.07,.68,hot);
 glow(parcel,0,.633,0,1.238,.57);
 box(lid,0,0,0,1.036,.165,.875,'#ed3a45');box(lid,0,0,0,.164,.174,.886,'#ffb835');box(lid,0,0,0,1.049,.174,.148,'#ffb835');
 for(let s of [-1,1]){cord(lid,[[0,.121,0],[.159*s,.284,0],[.312*s,.263,-.01],[.279*s,.156,0],[.047*s,.105,0]],.045,'#ffbf35');box(lid,s*.166,.116,.133,.079,.03,.35,'#ffbf35').rotation.y=s*.77}
 leaf(lid,0,.143,0,.092,.076,.084,'#ffdc50');
 for(let i=0;i<17;i++){let q=mk(stars);box(q,0,0,0,.023,.132,.023,hot);box(q,0,0,0,.106,.022,.023,hot)}
 batch(g);batch(lid)
}
apartment();
