// Gråbrødretorv. The origin is at the line of the south façades. Positive Z faces the square.
// Round and box-shaped footprints used by the visitor and by the follow camera.
const streetSolids=[];
function streetBlock(x,z,w,d,h,angle=0){streetSolids.push({x,z,w:w*.5,d:d*.5,h,c:cos(angle),s:sin(angle)})}
function streetPost(x,z,r,h){streetSolids.push({x,z,r,h})}
const doorX=3.05, stepTop=.525,exterior=mk(outside),nearDoor=mk(outside),doorHinge=mk(outside,doorX-.79,stepTop,.022);
const palette=['!#ffc473','!#ffdd9c','!#f4a765','!#ffcf83','!#4b4358','!#3b3c58','!#393147','!#64526a'];
const trim='#fff1db',stone='#92828a',iron='#242936',roof='#374354',smoke=[],sprays=[];
function flat(g,x,y,z,w,d,c){let m=plane(g,x,y,z,w,d,c);m.rotation.x=-PI/2;return m}
function pool(g,x,z,d,h=d,a=.52){flat(g,x,.019,z,d,h,new T.MeshBasicMaterial({map:lightTex,transparent:true,opacity:a,blending:T.AdditiveBlending,depthWrite:false}))}
function block(g,p,y,height,col){
 const shape=new T.Shape();p.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false});geo.rotateX(-PI/2);return mesh(g,geo,col,0,y,0)}
function tiledFloor(g,x,y,z,w,d,rx,ry,fn){
 let m=texture(1024,1024,fn,true);m.map.wrapS=m.map.wrapT=T.RepeatWrapping;m.map.repeat.set(rx,ry);m.transparent=false;m.depthWrite=true;m.side=T.FrontSide;
 return flat(g,x,y,z,w,d,m)
}
function paving(c,w,h){
 c.fillStyle='#423b4a';c.fillRect(0,0,w,h);
 for(let j=0;j<28;j++){let v=j*h/28,k=0;for(let i=-1;i<21;i++){
 const a=(i+(j%2)*.5)*w/20,b=v+rnd()*1.7,f=w/20-2.1,d=h/28-2.8;
 const tone=pick(['#6b6371','#7d7380','#786d76','#6d6775','#90818a','#897782','#685e67']);
 c.fillStyle=tone;c.beginPath();c.roundRect(a,b,f,d,4+rnd()*5);c.fill();
 c.fillStyle='rgba(222,212,214,'+(.065+rnd()*.27)+')';c.fillRect(a+6,b+1,f-13,1.9);c.fillStyle='#241f312e';c.fillRect(a+5,b+d-2,f-10,2.1);
 for(let q=0;q<28;q++){c.fillStyle=rnd()>.5?'#f7d8c720':'#15152927';c.fillRect(a+rnd()*f,b+rnd()*d,rnd()*3,1.8)}
 }}
}
function buildGround(){
 let g=exterior;
 for(let [w,d,y,h,c] of [[85.4,54.1,-1.97,1.1,'#211d36'],[86.2,54.6,-1.21,.68,'#614153'],[86.2,54.6,-.61,.64,'#3b354e'],[86.2,54.6,-.19,.321,'#7c7275']])box(g,-15.9,y,17,w,h,d,c);
 tiledFloor(g,-15.9,0,17,86.2,54.6,17,11,paving);
 for(let [x,z,len,rot] of [[-16,9,83,0],[-16,9.86,83,0],[6,22,27,PI/2],[-39,18,29,PI/2]]){
 const q=mk(g,x,.011,z);q.rotation.y=rot;
 for(let i=0;i<len;i++)box(q,i-len/2,.002,0,.988,.013,.32,pick(['#a69b9c','#968c92','#9b9391']))}
}
function cityWindow(g,x,y,z,w,h,style=0,lit=null){
 const ink=lit||pick(palette),frame=style===2?'#36403e':trim;
 box(g,x,y,z,w+.14,h+.179,.168,frame);box(g,x,y,z+.089,w-.055,h-.071,.048,ink);
 for(let [j,a,b] of [[0,.057,h],[.164,w,.06]])box(g,x,y+j*h,z+.139,a,b,.049,frame);
 if(style===1||style===3){
 box(g,x,y-h*.139,z+.121,w,.026,.043,frame);
 box(g,x,y+h*.54,z+.079,w+.299,.094,.231,trim);
 box(g,x,y-h*.536,z+.085,w+.296,.119,.294,trim);
 if(ink.startsWith('!#ff')){for(let s of [-1,1])box(g,x+s*w*.403,y,z+.117,w*.123,h-.086,.013,'!#e39455')}
 }
}
function gable(q,w,y,h,color,offset=0){
 const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.closePath();
 let geo=new T.ExtrudeGeometry(s,{depth:.23,bevelEnabled:false});mesh(q,geo,color,offset,y,.009);
 for(let i of [-1,1])box(q,offset+i*w*.25,y+h*.5,.191,Math.hypot(w/2,h)+.19,.116,.281,ivory).rotation.z=-i*Math.atan2(h,w/2)
}
// Smaller rear openings and gutters remain visible while rotating the square.
function backElevation(parent,x,z,w,ht,n,stories,angle=PI){
 let q=mk(parent,x,0,z);q.rotation.y=angle;
 for(let [y,h,c] of [[.267,.522,'#62505b'],[ht-.165,.23,trim],[ht/stories,.156,ivory]])box(q,0,y,.048,w,h,.244,c);
 for(let i=0;i<n;i++)for(let j=0;j<stories;j++){
 let pitch=w/n,u=(i+.5)*pitch-w/2,h=ht/stories;
 if(!j&&i===1){box(q,u,1.281,.061,1.178,2.569,.154,'#374041');box(q,u,2.25,.148,1.017,.426,.076,gold)}
 else cityWindow(q,u,(j+.506)*h,0,Math.min(pitch*.51,1.13),Math.min(1.663,h*.548),0,((i*3+j*5+Math.round(w))%7)<2?'!#ffcd85':'!#38354b')
 }
 for(let s of [-1,1])cyl(q,s*(w/2-.157),ht*.497,.116,.067,.067,ht*.992,'#504854',7)
}
function townHouse(x,z,rot,w,ht,n,c,kind,stories=4){
 let q=mk(exterior,x,0,z);q.rotation.y=rot;
 const deep=7.6,red=kind==='gable',mansard=kind==='mansard',t=red?3.7:mansard?2.36:3.2;
 box(q,0,ht/2,-deep/2,w,ht,deep,c);
 backElevation(q,0,-deep,w,ht,n,stories);
 if(x< -52||z>39||x>20||Math.abs(x+2.9)<5||z>35&&x< -32||x===-51.11)for(let s of [-1,1])backElevation(q,s*w*.5,-deep/2,deep,ht,3,stories,s*PI/2);
 box(q,0,.235,.047,w,.46,.13,'#50404a');box(q,0,ht-.24,.022,w+.133,.258,.33,trim);
 if(!red)box(q,0,3.519,.01,w+.082,.229,.321,ivory);
 const tile=red||kind==='ochre'?pick(['#974739','#c05d44','#ac503e']):pick(['#494552','#3d4055','#384761']);
 for(let s of [-1,1]){
 const roofPart=mk(q,0,ht+t/2,-deep/2+s*deep/4);roofPart.rotation.x=s*Math.atan2(t,deep/2);
 box(roofPart,0,0,0,w+.08,.16,Math.hypot(t,deep*.5)+.32,tile);
 for(let i=0;i<Math.floor(w*1.35);i++)box(roofPart,-w/2+.24+i*.74,.078,0,.056,.06,Math.hypot(t,deep*.5)+.276,red?'#d57c53':'#666070')
 }
 let end=mk(q,0,ht,-deep/2);end.rotation.y=PI/2;
 let tri=new T.Shape();tri.moveTo(-deep/2,0);tri.lineTo(deep/2,0);tri.lineTo(0,t);tri.closePath();mesh(end,new T.ExtrudeGeometry(tri,{depth:w-.08,bevelEnabled:false}),c,0,0,-w/2+.04);
 if(red){
  gable(q,w*.78,ht-.22,t+.216,c);box(q,0,ht+.845,-1.203,w*.525,1.977,2.661,tile);
  for(let i of [-1,1])cityWindow(q,i*.677,ht+.729,.23,.833,1.216);
  cityWindow(q,0,ht+2.199,.193,.711,.825);
 }else{
 for(let i=0;i<n;i+=2){const u=(i+.791)*w/n-w/2;if(u>w*.5-.4)continue;box(q,u,ht+.742,-.802,1.645,1.49,1.866,tile);box(q,u,ht+1.528,-.804,1.837,.115,2.04,'#302f3c');cityWindow(q,u,ht+.705,.144,1.036,1.144)}
 }
 for(let i=0;i<Math.ceil(w/10);i++){
 let cx=-w/2+w*(.23+.625*i/Math.ceil(w/10));box(q,cx,ht+t+.255,-3.69,.795,1.871,.85,'#9b5547');box(q,cx,ht+t+1.197,-3.69,.983,.16,.982,'#d58d68')
 }
 for(let j=0;j<stories;j++)for(let i=0;i<n;i++){
 let pitch=w/n,u=-w/2+(i+.5)*pitch,y=j===0?1.779:3.72+(j-.48)*(ht-3.74)/(stories-1);
 if(!j&&(i===0||i===n-1&&n>6)){
 box(q,u,1.441,.072,pitch*.68,2.886,.151,pick([dark,'#3a3b46','#2b4c42']));box(q,u,2.51,.157,pitch*.57,.568,.099,gold);
 for(let b of [-1,1])box(q,u+b*pitch*.151,1.171,.161,pitch*.245,1.755,.071,'#394143')
 }else cityWindow(q,u,y,.016,Math.min(pitch*.58,1.32),!j?1.989:Math.min(1.74,ht/stories*.584),!j?2:kind==='classic'?1:0)
 }
 if(kind==='ochre'){
 label(q,-.24,2.91,.334,4.708,.67,'PEDER OXE','#ffeacc','#4f2832','bold',.713);
 for(let x of [-2.4,2.4])box(q,x,2.72,.881,3.83,.129,1.921,'#ebdcc9').rotation.x=.17
 }
 for(let j of [-1,1]){cyl(q,j*(w/2-.142),ht*.491,.127,.072,.076,ht*.982,'#725554');box(q,j*(w/2-.11),.319,.15,.198,.6,.192,'#54414a')}
 shadow(q,0,0,.158,w*1.43,4)
}
function quarter(){
 // Adjoining red townhouses, ochre corner, pastels and the three other sides.
 townHouse(-10.821,0,0,7.36,11.06,4,'#a2383c','gable');
 townHouse(-20.162,2.476,0,11.32,12.41,6,'#d39045','ochre');
 const tones=['#b63c39','#ba5544','#9e3436','#b34c43','#9b3733'];
 for(let i=0;i<5;i++)townHouse(-28.599-5.571*i,2.68+i*.339,-.055,5.61,11.12+sin(i)*.67,3,tones[i],'gable');
 townHouse(12.794,0,0,8.06,13.553,4,'#b3c6b6','classic');townHouse(21.508,0,0,9.277,12.396,5,'#e1ac68','mansard');
 townHouse(17.422,8.302,PI,17.205,11.411,7,'#dbaf7a','classic');
 townHouse(8.94,15.954,-PI/2,15.38,11.43,7,'#dfcea7','classic');
 townHouse(8.94,30.117,-PI/2,12.816,11.95,6,'#c7c9b2','mansard');
 townHouse(8.94,40.453,-PI/2,7.66,11.572,4,'#f1d8ae','classic');
 townHouse(-7.015,36.64,PI,8.63,13.635,4,'#a3877a','classic');
 townHouse(-22.209,36.641,PI,21.76,13.691,11,'#b97d58','mansard');
 townHouse(-38.852,36.64,PI,11.556,11.76,6,'#c2bb95','mansard');
 townHouse(-54.241,36.647,PI,8.947,11.1,4,'#ad755f','gable');
 townHouse(-51.11,17.686,PI/2,15.255,10.36,7,'#f0d7b6','mansard');
 townHouse(-51.137,30.91,PI/2,10.975,11.26,5,'#bf795d','classic')
}
function phenix(){
 const g=nearDoor,rose='#ea8d8a',pale='#f2b0ad',ctr=.83,left=-7.138,right=8.798,floor=4.74;
 let built=(a,b,h,low,color)=>box(g,(a+b)/2,(h+low)/2,-3.895,b-a,h-low,7.79,color);
 built(left,right,14.61,floor,pale);
 backElevation(g,ctr,-7.79,right-left,14.61,7,4);built(left,doorX-.79,floor,0,rose);built(doorX+.79,right,floor,0,rose);
 built(doorX-.79,doorX+.79,floor,4.27,rose);
 for(let [x,w] of [[-2.443,9.4],[6.313,4.96]]){
 box(g,x,.166,.024,w,.323,.126,'#3d323b');box(g,x,3.708,.032,w,.157,.129,trim)}
 for(let [h,s,d] of [[4.621,.207,.351],[4.832,.168,.433],[8.174,.134,.227],[11.399,.146,.245],[14.373,.236,.361],[14.626,.188,.541]]){
 box(g,ctr,h,0,15.997,s,d,trim);box(g,ctr,h-.128,.039,15.97,.044,d+.036,'#da9a84')}
 for(let f=0;f<3;f++)for(let j=0;j<7;j++){
 let x=ctr+(j-3)*2.222,h=[6.292,9.782,12.882][f];cityWindow(g,x,h,.049,1.263,[2.066,1.896,1.785][f],1,j===4&&f===2?'!#ffdc84':null)}
 for(let i=0;i<4;i++){let x=ctr+(i-3)*2.222;cityWindow(g,x,2.977,.052,1.326,2.109,1,'!#ffb554');cityWindow(g,x,.964,.048,1.306,1.136,1,'!#ffca6e')}
 box(g,ctr,15.474,-3.95,15.916,1.779,6.353,roof);
 box(g,ctr,15.742,-.328,16.041,2.486,.183,roof).rotation.x=-.403;
 for(let j=0;j<43;j++)box(g,left+.12+j*.374,15.775,-.232,.026,2.398,.082,'#586072').rotation.x=-.403;
 box(g,ctr,16.866,-4.331,16.083,.174,7.202,'#383646');
 for(let [x,w,n] of [[-3.754,4.46,4],[1.65,2.391,2],[5.48,2.392,2]]){
 box(g,x,15.602,-.382,w,1.755,1.226,roof);box(g,x,16.493,-.415,w+.21,.124,1.58,'#292d3a');
 for(let j=0;j<n;j++){let xc=x+(j-(n-1)/2)*(w-.27)/n;box(g,xc,15.624,.259,(w-.218)/n-.08,1.303,.079,pick(palette));box(g,xc,15.819,.31,(w-.22)/n,.054,.044,roof)}}
 for(let x of [-5.534,3.8,7.064]){box(g,x,17.195,-4.183,.77,1.659,.84,'#a7594d');box(g,x,18.016,-4.183,.966,.155,1.021,'#cf7960');
 for(let k=0;k<6;k++){let o=leaf(outside,0,0,0,1,1,1,'#e5bfcc');o.material=new T.MeshBasicMaterial({color:'#dbc3d2',transparent:true,opacity:.2,depthWrite:false});smoke.push({o,x,y:18.12,z:-4.19,k})}}
 // Carriage entrance is to the right of the much narrower residential doorway.
 box(g,6.391,2.126,.061,3.284,4.252,.146,trim);box(g,6.391,2.051,.15,3.034,4.12,.132,'#162a27');
 for(let j=0;j<5;j++)box(g,5.203+j*.591,3.552,.229,.527,1.01,.026,'!#38383d');
 for(let s of [-1,1])for(let i=0;i<4;i++){let x=6.391+s*.722;box(g,x,.445+i*.69,.234,1.322,.601,.107,'#2a3731');box(g,x,.445+i*.69,.299,1.165,.468,.07,'#162821')}
 for(let x of [doorX-.826,doorX+.826])box(g,x,2.434,.023,.08,3.867,.199,trim);
 box(g,doorX,4.303,.091,1.727,.112,.228,trim);
 box(g,doorX,3.697,.002,1.575,1.061,.144,'#162622');
 box(g,doorX,3.688,.098,1.464,1.001,.059,'!#48545a');
 for(let s of [-1,1])for(let j=-1;j<2;j++){
 let u=j*.706,z=Math.max(-.497,(-.728-u)),e=Math.min(.497,.728-u);
 line(g,[doorX+u+z,3.689+s*z,.142],[doorX+u+e,3.689+s*e,.142],.018,'#253431')}
 for(let i=0;i<3;i++){let h=(i+1)*.175,l=.958-.311*i;box(g,doorX,h/2,l/2,1.85,h,l,'#79625e');box(g,doorX,h-.016,l*.501,1.87,.038,l+.046,'#a78d78')}
 const leafGreen='#122f26';
 box(doorHinge,.79,1.331,-.048,1.58,2.667,.113,leafGreen);
 for(let i of [0,1])for(let j=0;j<4;j++){let x=.4+i*.783,y=.346+j*.652;
 box(doorHinge,x,y,.027,.692,.573,.052,'#28443a');box(doorHinge,x,y,.051,.591,.465,.064,'#0b211d');box(doorHinge,x,y,.088,.503,.392,.052,'#19332a')}
 box(doorHinge,.79,1.34,.101,.087,2.674,.071,'#203c31');
 box(doorHinge,.84,1.075,.148,.135,.361,.034,'#976041');
 line(doorHinge,[.843,1.106,.151],[.843,1.106,.242],.026,brass);
 line(doorHinge,[.841,1.106,.234],[1.052,1.106,.234],.023,brass);
 sphere(doorHinge,.848,1.491,.155,.05,.05,.026,'#be884f');
 let panel=mk(g,2.062,1.727,.089);box(panel,0,0,0,.304,.806,.076,'#3c3438');
 for(let j=0;j<8;j++){box(panel,0,.14-j*.066,.046,.169,.049,.01,j===2?hot:'!#d4c194');sphere(panel,.116*(j%2===0?-1:1),.14-j*.066,.053,.019,.019,.012,j===2?gold:brass)}
 for(let j=0;j<8;j++)box(panel,(j-3.5)*.021,.285,.054,.009,.112,.021,black);
 box(g,doorX,4.142,.177,.292,.184,.023,'#24332e');
 box(g,doorX,4.143,.193,.079,.079,.016,'#d7ad71').rotation.z=PI*.25;
 line(g,[doorX,3.593,0],[doorX,3.593,.46],.025,iron);lamp(g,doorX,3.174,.439,.706);
 for(let i of [left+.11,right-.12])cyl(g,i,7.321,.14,.088,.081,14.615,'#845758');
 batch(doorHinge);batch(g)
}
function parasol(x,z,r,col='#e9d8bd',brand=false,shut=false){
 streetPost(x,z,.312,3.04);
 if(!shut)streetSolids.push({x,z,r:r*.982,h:3.11,roof:2.245});
 const q=mk(exterior,x,0,z),y=brand?2.54:2.458;
 cyl(q,0,y*.5,0,.048,.067,y,iron);cyl(q,0,.053,0,.39,.456,.11,dark);
 if(shut){cyl(q,0,1.948,0,.061,.274,2.644,col,9);cyl(q,0,1.51,0,.226,.222,.083,'#875948');return}
 let t=cyl(q,0,y+.275,0,.051,r,.545,col,8);t.rotation.y=PI/8;
 cyl(q,0,y+.563,0,.043,.088,.157,dark);
 for(let i=0;i<8;i++){let a=TAU*i/8,d=r*.917;let q1=mk(q,d*sin(a),y-.094,d*cos(a));q1.rotation.y=a;
 box(q1,0,0,0,r*.771,.203,.044,col);
 if(brand&&[0,1,2].includes(i))label(q1,0,-.013,.028,r*.701,.195,'CAFÉ PHENIX','#452526',null,'bold',.813);
 if(brand&&i%2===0){sphere(q1,.66,-.093,0,.056,.073,.052,hot);glow(q1,.66,-.094,0,.83,.67)}}
 shadow(q,0,.026,0,r*2.7,r*2.7);
 if(brand){pool(q,0,0,r*2,r*2,.68);glow(q,.326,1.916,.414,3.988,.47)}
}
function cafeTable(g,x,z,side=0){
 streetBlock(x,z,2.053,.662,1.02,side);
 const q=mk(g,x,0,z);q.rotation.y=side;
 cyl(q,0,.384,0,.047,.079,.76,dark,7);cyl(q,0,.061,0,.237,.245,.097,iron,9);cyl(q,0,.749,0,.448,.45,.065,'#b67a46',15);
 cyl(q,0,.893,0,.061,.075,.233,hot,8);
 for(let d of [-1,1]){
 let a=mk(q,d*.743,0,0);box(a,0,.445,0,.461,.048,.464,'#94583b');
 for(let s of [-1,1]){for(let k of [-1,1])line(a,[s*.207,0,k*.207],[s*.153,.455,k*.173],.021,iron,5);
 line(a,[d*.178,.453,s*.19],[d*.254,.914,s*.19],.021,'#855640',5)}
 for(let i of [0,1,2])box(a,d*(.202+i*.027),.624+i*.123,0,.044,.08,.431,'#b68451')}
}
function hedge(x,z,len){
 streetBlock(x,z,.612,len+.07,1.49);
 let q=mk(exterior,x,0,z);box(q,0,.248,0,.543,.496,len,'#243534');box(q,0,.487,0,.556,.045,len,'#1c292a');
 for(let i=0;i<Math.floor(len*7);i++){let b=-len/2+.116+i/7;leaf(q,0,.843,b,.299,.57+rnd()*.183,.29,pick(['#254334','#3f613d','#324d2f','#566939']));
 for(let j=0;j<4;j++){let h=.654+rnd()*.811;leaf(q,(j%2?1:-1)*.231,h,b,.102,.127,.1,pick(['#507240','#24452f','#718444','#587844']),stoneGeo)}}
}
function saucer(g,x,z){
 streetPost(x,z,.156,3.85);
 let q=mk(g,x,0,z);cyl(q,0,1.794,0,.044,.107,3.588,'#394249');cyl(q,0,.172,0,.118,.165,.344,iron);cyl(q,0,3.652,0,.458,.128,.26,'!#fff3c9',20);cyl(q,0,3.794,0,.499,.48,.052,iron,18);cyl(q,0,3.834,0,.098,.496,.076,'#545963',18);glow(q,0,3.662,.046,2.879,.89);pool(q,0,0,5.095,4.632,.57)
}
function branches(x,z,s){
 streetPost(x,z,.125*s,5.1);
 let q=mk(exterior,x,0,z);q.scale.setScalar(s);
 cyl(q,0,2.36,0,.067,.116,4.722,'#63544d',9);
 for(let i=0;i<15;i++){let a=2.4*i,r=.34+rnd()*.746,h=2.23+i*.18,t=[sin(a)*r,h+.95,cos(a)*r];line(q,[0,h,0],t,.03,'#63554b',5);line(q,t,[sin(a)*r*1.466,h+1.49,cos(a)*r*1.31],.013,'#634942',5)}
 cyl(q,0,.019,0,.511,.506,.032,'#493f39',14)
}
function terrace(){
 const g=exterior;
 for(let x of [-4.78,-.527])for(let z of [2.523,6.122]){
 parasol(x,z,2.32,'#f3ad45',true);for(let a of [-1,1])cafeTable(g,x,z+a*.826)}
 for(let x of [1.959,4.136])hedge(x,4.683,5.744);
 for(let x of [-5.62,1.942]){plant(g,x,0,7.708,.946,trim);streetPost(x,7.708,.202,1.06)}
 for(let z of [2.34,6.523]){parasol(6.182,z,2.131,'#ead2a9',false,true);cafeTable(g,5.927,z-1.159);cafeTable(g,6.207,z+.982)}
 for(let x of [-10.415,-16.831,-21.736,-26.565,-31.25,-36.95,-42.48,-47.18]){parasol(x,x<-13?5.25:3.629,2.335);cafeTable(g,x+.623,x<-13?6.615:4.901)}
 for(let x of [-39.25,-34.131,-28.879,-23.465,-18.05,-12.52,-6.91]){parasol(x,33.275,2.72);cafeTable(g,x-.766,31.884)}
 for(let [x,z] of [[-21,14.585],[-24.66,17.844],[-25.116,13.236],[5.133,22.86],[5.337,29.348],[10.78,4.02],[15.035,3.82]]){parasol(x,z,2.536);cafeTable(g,x+.94,z-.866)}
 for(let [x,z] of [[.021,8.873],[7.464,13],[-12.68,8.21],[-28.68,10.55],[-41.765,10.648],[-6.655,28.923],[-31.35,27.775],[-44.883,24.673]])saucer(g,x,z);
 for(let [x,z] of [[-1.44,8.31],[5.864,8.217],[-9.611,8.25],[-14.976,7.863],[7.138,15.123],[7.021,15.823],[-35,8.1]]){bike(g,x,.023,z,pick(['#2f4246','#d19a60','#496351',black]));streetBlock(x,z,2.05,.29,1.11,-.12)}
 branches(3.627,8.152,1.11);branches(-8.183,7.16,1.036);
 for(let [x,z,s] of [[-35.64,19.832,3.834],[-2.881,35.788,2.231],[16.65,5.87,1.947],[8.09,33.2,1.87]]){tree(g,x,z,s);streetPost(x,z,.173*s,5)}
 for(let [x,z] of [[-39,15.83],[-31.78,23.61],[-33.11,14.98],[-40.612,20.36],[-43.727,15.823],[-17.18,13.24],[-20.05,22.613],[-6.32,11.027]]){
 let p=mk(g,x,.016,z);p.rotation.y=rnd()*PI;streetBlock(x,z,2.012,.602,.626,p.rotation.y);for(let i=0;i<4;i++)box(p,0,.552,i*.157-.212,1.976,.088,.125,'#965438');
 for(let i of [-1,1])box(p,.73*i,.275,0,.104,.53,.425,dark)}
 for(let j=0;j<107;j++){let x=rnd()*51-47,z=rnd()*27+7;mesh(g,stoneGeo,pick(['#cb763e','#d99c44','#956449']),x,.034,z,.081,.013,.126).rotation.y=rnd()*TAU}
}
function fountain(){
 streetPost(-13.68,13.81,2.425,.28);streetBlock(-13.68,13.81,2.59,1.523,3.05,.27);
 let q=mk(exterior,-13.68,0,13.81);q.rotation.y=.27;
 cyl(q,0,.106,0,2.358,2.44,.211,'#a69b90',44);cyl(q,0,.224,0,2.136,2.152,.031,'#536378',44);
 for(let i=0;i<5;i++){
 let j=mk(q,.095*(i-2),.545+i*.552,0);
 j.rotation.z=(i-2)*.036;box(j,0,0,0,2.124,.468,1.006,i%2?'#91867f':'#a69683');for(let s of [-1,1])cyl(j,0,.014,s*.475,.246,.246,2.11,'#aba196',12).rotation.z=PI/2;
 box(j,0,.262,0,1.934,.117,.702,'#534942')}
 for(let j=0;j<26;j++){let m=mesh(outside,stoneGeo,'!#b4d7e3',0,0,0,.021,.089,.02);sprays.push(m)}
}
buildGround();quarter();phenix();terrace();fountain();batch(exterior);
const defaultAngle=-.48,defaultTilt=.92;
let angle=defaultAngle,tilt=defaultTilt;
function overview(t){
 const x=small()?.5:.694,y=small()?.311:.484;
 let a=angle+.045*sin(t*.4),target=V(-15.9,5.21,17);
 const fit=Math.min(innerWidth*(small()?.939:.57)/104,innerHeight*(small()?.431:.772)/79);
 let d=innerHeight/(2*fit*Math.tan(13*PI/180));
 let eye=V(d*sin(a)*cos(tilt),d*sin(tilt),d*cos(a)*cos(tilt)).add(target);
 return {eye,target,fov:26,x,y}}
function atmosphere(t){
 if(!outside.visible)return;
 for(let {o,x,y,z,k} of smoke){let f=(t*.159+k/6)%1;o.scale.setScalar(.133+f*.79);o.position.set(x+f*f*2.972,y+f*3.971,z-.2*sin(f*5));o.material.opacity=.265*(1-f)}
 sprays.forEach((m,j)=>{let f=(j*.289+t*.82)%1;m.position.set(-13.68+sin(j*3.21)*.924,3.036-2.788*f*f,13.81+(j%2?1:-1)*(.49+f*.444))})}
