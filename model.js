const T=window.THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),rnd=randomSeed(282),pick=a=>a[Math.floor(rnd()*a.length)],scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.038,630),world=$('#world');
let renderer;
try{renderer=new T.WebGLRenderer({canvas:world,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){}
const mk=(p,x=0,y=0,z=0)=>{let g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const outside=mk(scene),stairs=mk(scene),room=mk(scene),theater=mk(scene),figure=mk(scene),effects=mk(scene);
let geoCache={},matCache={},env=new T.HemisphereLight(0xebe4ff,0xffb7ae,1.42),sun=new T.DirectionalLight(0xffdab0,2.1),rim=new T.DirectionalLight(0x9eaaff,1.8);
scene.add(env,sun,rim);
sun.position.set(-19,48,35);rim.position.set(6,5,-10);
if(renderer){renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true}
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-53,right:28,top:28,bottom:-48,near:.1,far:128});sun.shadow.normalBias=.018;sun.shadow.bias=-.00035;
const cube=new T.BoxGeometry(1,1,1),quad=new T.PlaneGeometry(1,1),ballGeo=new T.SphereGeometry(1,14,10),bushGeo=new T.DodecahedronGeometry(1,0),stoneGeo=new T.IcosahedronGeometry(1,0);
function material(col){if(col.isMaterial)return col;if(matCache[col])return matCache[col];return matCache[col]=col[0]==='!'?new T.MeshBasicMaterial({color:col.slice(1)}):new T.MeshLambertMaterial({color:col,flatShading:false})}
function mesh(g,geo,col,x,y,z,w=1,h=1,d=1){
 const o=new T.Mesh(geo,material(col));g.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=!o.material.isMeshBasicMaterial;return o}
const box=(g,x,y,z,w,h,d,c)=>mesh(g,cube,c,x,y,z,w,h,d),
 sphere=(g,x,y,z,w,h,d,c,geo=ballGeo)=>mesh(g,geo,c,x,y,z,w,h,d),
 leaf=(g,x,y,z,w,h,d,c)=>sphere(g,x,y,z,w,h,d,c,bushGeo),
 plane=(g,x,y,z,w,h,c)=>mesh(g,quad,c,x,y,z,w,h,1),
 cyl=(g,x,y,z,a,b,h,c,n=12)=>{let k=[a/b,n].join();return mesh(g,geoCache[k]??=new T.CylinderGeometry(a/b,1,1,n),c,x,y,z,b,h,b)},
 ring=(g,x,y,z,r,t,c)=>mesh(g,new T.TorusGeometry(r,t,6,24),c,x,y,z);
function line(g,from,to,r,c,n=7){const a=V(...from),b=V(...to),v=b.clone().sub(a);let o=cyl(g,...a.add(b).multiplyScalar(.5).toArray(),r,r,v.length(),c,n);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function cord(g,pts,r,c,steps=24){const crv=new T.CatmullRomCurve3(pts.map(k=>V(...k)));return mesh(g,new T.TubeGeometry(crv,steps,r,6,false),c,0,0,0)}
function texture(w,h,paint,lit=false){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const c=cv.getContext('2d');paint(c,w,h);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return new (lit?T.MeshLambertMaterial:T.MeshBasicMaterial)({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false})}
const shadowMat=texture(128,128,c=>{let b=c.createRadialGradient(64,64,0,64,64,64);b.addColorStop(0,'#200c21ae');b.addColorStop(.56,'#240c2255');b.addColorStop(1,'#12071a00');c.fillStyle=b;c.fillRect(0,0,128,128)});
function shadow(g,x,y,z,w,d){let o=plane(g,x,y+.012,z,w,d,shadowMat);o.rotation.x=-PI/2;return o}
const lightTex=texture(128,128,c=>{const b=c.createRadialGradient(64,64,0,64,64,64);for(let [p,v] of [[0,'#fff5b4df'],[.17,'#ffbf5680'],[.5,'#ff7b262f'],[1,'#ff792100']])b.addColorStop(p,v);c.fillStyle=b;c.fillRect(0,0,128,128)}).map;
const haloMats={};
function glow(g,x,y,z,d=1,opacity=.74){const o=new T.Sprite(haloMats[opacity]??=new T.SpriteMaterial({map:lightTex,blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false}));o.position.set(x,y,z);o.scale.setScalar(d);g.add(o);return o}
function label(g,x,y,z,w,h,str,ink,bg,font='bold',size=.62){
let m=texture(768,Math.round(768*h/w),(c,a,b)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,a,b)}
c.fillStyle=ink;c.font=font+' '+Math.round(b*size)+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(str,a*.5,b*.53,a*.95)});return plane(g,x,y,z,w,h,m)}
// Batch stationary models in their own coordinate systems for mobile GPUs.
function batch(g){
 g.updateWorldMatrix(true,true);
 const inv=g.matrixWorld.clone().invert(),lists=[[],[]],m4=new T.Matrix4(),n3=new T.Matrix3(),v=V();
 g.traverse(o=>{if(o.isMesh&&!o.material.map&&!o.material.transparent&&!o.userData.dynamic)lists[+!!o.material.isMeshBasicMaterial].push(o)});
 lists.forEach((ls,basic)=>{if(!ls.length)return;
 let count=0,ic=0;
 for(let o of ls){let a=o.geometry;count+=a.attributes.position.count;ic+=a.index?.count||a.attributes.position.count}
 let pos=new Float32Array(count*3),nor=new Float32Array(count*3),colors=new Float32Array(count*3),ix=new (count>65535?Uint32Array:Uint16Array)(ic),cur=0,j=0;
 for(let o of ls){const a=o.geometry,p=a.attributes.position,n=a.attributes.normal,co=o.material.color;m4.multiplyMatrices(inv,o.matrixWorld);n3.getNormalMatrix(m4);
 for(let i=0;i<p.count;i++){let k=(cur+i)*3;v.fromBufferAttribute(p,i).applyMatrix4(m4).toArray(pos,k);v.fromBufferAttribute(n,i).applyNormalMatrix(n3).toArray(nor,k);co.toArray(colors,k)}
 if(a.index)for(let k of a.index.array)ix[j++]=cur+k;else for(let k=0;k<p.count;k++)ix[j++]=cur+k;
 cur+=p.count;o.removeFromParent()}
 let geo=new T.BufferGeometry();for(let [key,arr] of [['position',pos],['normal',nor],['color',colors]])geo.setAttribute(key,new T.BufferAttribute(arr,3));
 geo.setIndex(new T.BufferAttribute(ix,1));let m=new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true});mesh(g,geo,m,0,0,0)
 });
}
const ivory='#ffe1b2',wood='#955135',brass='#e9ac51',black='#272236',green='#115147',dark='#162d38',gold='!#ffcb59',hot='!#fff0ae',pine='#33614a',coral='#e45449';
function plant(g,x,y,z,s=1,pot='#c65e39'){
 let q=mk(g,x,y,z);q.scale.setScalar(s);
 shadow(q,0,0,0,.81,.65);cyl(q,0,.17,0,.23,.162,.34,pot);cyl(q,0,.33,0,.249,.24,.079,pot);cyl(q,0,.38,0,.202,.202,.02,'#3c2230');
 for(let i=0;i<11;i++){let a=TAU*i/11,r=.16+rnd()*.16,b=.16+rnd()*.33,d=rnd()*.13;let l=leaf(q,r*.68*cos(a),.47+b*.48+d,r*.68*sin(a),.087,b,.074,pick(['#2d6553','#4f884d','#8aa544','#386744']));l.quaternion.setFromUnitVectors(V(0,1,0),V(cos(a)*r,b,sin(a)*r).normalize())}return q}
function flowers(g,x,y,z,w){
 box(g,x,y,z,w,.18,.27,'#983c30');box(g,x,y+.08,z,w+.05,.06,.33,'#d86749');
 for(let i=0;i<w*10;i++){let a=x+(rnd()-.5)*w;leaf(g,a,y+.16,z+.05,.14,rnd()*.14+.1,.148,pick([pine,'#599043','#78a346']));if(i%2)leaf(g,a,y+.26+rnd()*.07,z+.13,.064,.071,.066,pick(['#ffcc6d','#f75062','#f8908b']))}}
function lamp(g,x,y,z,s=1,post=false){
 let q=mk(g,x,y,z);q.scale.setScalar(s);
 if(post){cyl(q,0,-1.83,0,.045,.086,2.92,dark);cyl(q,0,-3.04,0,.126,.19,.5,dark);cyl(q,0,-3.23,0,.24,.24,.14,dark);for(let b of [-2.84,-.64,-.42])cyl(q,0,b,0,.105,.11,.08,brass)}
 cyl(q,0,-.34,0,.249,.165,.13,dark,6);cyl(q,0,0,0,.29,.21,.6,hot,6);
 for(let j=0;j<6;j++){let a=j*PI/3;line(q,[sin(a)*.223,-.32,cos(a)*.223],[sin(a)*.30,.3,cos(a)*.30],.018,dark)}
 cyl(q,0,.35,0,.08,.398,.22,dark,6);cyl(q,0,.49,0,.042,.065,.16,brass);sphere(q,0,.58,0,.072,.072,.072,dark);glow(q,0,0,.22,2.65,.86)}
function bulbs(g,a,b,dip,n){
 const point=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-dip*4*t*(1-t),mix(a[2],b[2],t)];
 cord(g,[0,.25,.5,.75,1].map(point),.016,black);
 for(let i=1;i<n;i++){let [x,y,z]=point(i/n);cyl(g,x,y-.054,z,.033,.036,.1,dark);sphere(g,x,y-.15,z,.073,.098,.073,i%4?hot:gold);if(i%2)glow(g,x,y-.15,z,.71,.64)}}
function tree(g,x,z,s=1){
 let t=mk(g,x,0,z);t.scale.setScalar(s);shadow(t,0,.01,0,3.8,2.6);
 cyl(t,0,1.38,0,.081,.177,2.76,'#62413e',8);
 for(let i=0;i<9;i++){let a=i*2.39,b=.35+rnd()*.71,k=2.28+i*.23,u=cos(a)*b,v=sin(a)*b;line(t,[0,1.3+i*.135,0],[u,k,v],.067,'#78443c');let col=pick(['#2c7260','#3d8163','#4e905b','#1d5947','#adc049','#729843']);leaf(t,u,k,v,.84,.83,.88,col).rotation.y=a;
 for(let j=0;j<7;j++){let u1=u+rnd()*1.28-.64,v1=v+rnd()*1.28-.64;leaf(t,u1,k+rnd()*.96-.32,v1,.36,.33,.41,j%3?col:pick(['#478452','#7f9e45','#a3ac51']))}}
 leaf(t,0,4.14,0,.86,.92,.75,'#8eac56')}
function bike(g,x,y,z,c){let q=mk(g,x,y,z);q.rotation.y=-.12;
 for(let a of [-.61,.61]){ring(q,a,.4,0,.384,.048,black);ring(q,a,.4,0,.342,.016,'#bba288');for(let i=0;i<7;i++)line(q,[a,.4,0],[a+cos(TAU*i/7)*.34,.4+sin(TAU*i/7)*.34,0],.007,'#adb1ac')}
 for(let [a,b] of [[[-.61,.4],[-.17,.92]],[[-.61,.4],[0,.39]],[[0,.39],[-.23,1.05]],[[0,.39],[.481,.91]],[[.61,.4],[.412,1.15]],[[-.14,.86],[.48,.93]]])line(q,[...a,.01],[...b,.01],.035,c);
 sphere(q,-.22,1.03,0,.17,.052,.09,'#663929');line(q,[.412,1.135,-.18],[.412,1.135,.19],.029,black);ring(q,0,.4,.06,.14,.026,black);box(q,.73,.92,0,.32,.23,.31,'#bb7946');shadow(q,0,0,0,2,.41)}
// A figure is built from the traits in personer.js.
const tint=(c,to,k)=>'#'+new T.Color(c).lerp(new T.Color(to),k).getHexString();
function makeRollator(root){
 const g=mk(root),tube='#b3263a',grey='#c3c8cf',tyre='#2a2833';
 for(const s of [-1,1]){
  const x=s*.236;
  line(g,[x,.6,-.2],[x,.6,-.33],.027,tyre,10);
  line(g,[x,.6,-.32],[x,.33,-.4],.015,grey,8);
  line(g,[x,.36,-.39],[x,.085,-.62],.017,tube,8);
  line(g,[x,.36,-.39],[x,.085,-.27],.017,tube,8);
  line(g,[x,.2,-.33],[x,.2,-.53],.012,tube,8);
  line(g,[x,.565,-.33],[x,.5,-.3],.007,tyre,6);
  for(const z of [-.27,-.62]){
   const w=cyl(g,x,.078,z,.074,.074,.034,tyre,18);w.rotation.z=PI/2;
   const hub=cyl(g,x,.078,z,.032,.032,.042,grey,12);hub.rotation.z=PI/2
  }
 }
 line(g,[-.236,.33,-.4],[.236,.33,-.4],.012,grey,8);line(g,[-.236,.2,-.53],[.236,.2,-.53],.012,grey,8);
 box(g,0,.36,-.42,.42,.03,.17,tyre);
 box(g,0,.245,-.5,.35,.15,.16,'#6b4a36');box(g,0,.325,-.5,.37,.018,.18,'#8d6549');
 const s=shadow(g,0,.004,-.44,.72,.62);s.userData.floor=true;
 batch(g);return g
}
function makeFigur(f){
 const root=mk(figure),body=mk(root,0,.473,0),coat=mk(body),head=mk(body,0,.671,-.012),tail=mk(head),feet=[],hands=[];
 const skin=f.hud||'#ffbd90',hair=f.haarfarve||'#8a5a38',light=tint(hair,'#ffd9a0',.17),shade=tint(hair,'#40201c',.22),style=f.haar||'kort';
 const wool=f.jakke||'#5085bb',knit=tint(wool,'#ffffff',.4),hem=f.kjole?tint(wool,'#b9a58c',.25):tint(wool,'#1a1030',.45),scarf=f.toerklaede!=='ingen',accent=scarf&&f.toerklaede||'#fff1c1',root0=f.haarrod||hair,sleeve=f.kjole?skin:wool,legCol=f.kjole?skin:f.bukser||'#30334e',sole='#fff1db',size=f.hoejde||1;
 shadow(root,0,.004,0,.812,.569);
 cyl(coat,0,.157,0,.181,.235,.391,wool,20);
 sphere(coat,0,.327,0,.208,.111,.166,wool);
 cyl(coat,0,-.028,0,.238,.243,.054,hem,20);
 cyl(coat,0,.009,0,.236,.239,.014,knit,20);
 if(f.knapper)for(let k=0;k<3;k++)sphere(coat,-.024,.053+k*.095,-.228+.013*k,.018,.018,.014,f.knapper);
 const radius=y=>.235-.054*(y+.0385)/.391;
 const band=(y,h,c,e=.003)=>cyl(coat,0,y,0,radius(y+h/2)+e,radius(y-h/2)+e,h,c,20);
 const stripe=(a,w,c)=>{const p=(y,e)=>[sin(a)*(radius(y)+e),y,-cos(a)*(radius(y)+e)];line(coat,p(0,-w*.35),p(.33,-w*.35),w,c,5)};
 if(f.moenster==='tern'){
  for(let k=0;k<4;k++){band(.05+k*.085,.022,'#39455f');band(.083+k*.085,.007,'#c9b7a2',.004)}
  for(let k=0;k<12;k++)stripe(TAU*(k+.5)/12,.011,k%2?'#39455f':'#c9b7a2')
 }
 if(f.moenster==='tweed'){
  for(let k=0;k<3;k++)band(.07+k*.1,.006,'#6b5a38');
  for(let k=0;k<12;k++)stripe(TAU*(k+.5)/12,.006,'#a39a66')
 }
 if(f.moenster==='nordisk'){
  const cream='#e9dcc6';
  band(.045,.016,cream);band(.115,.012,cream);band(.305,.014,cream);
  for(let k=0;k<16;k++){
   const a=TAU*k/16,put=(y,s,h)=>{const o=mesh(coat,bushGeo,cream,sin(a)*radius(y),y,-cos(a)*radius(y),s,h,s*.5);o.rotation.y=-a};
   put(.21,.03,.058);if(k%2)put(.08,.017,.017);put(.268,.014,.014)
  }
 }
 if(f.kjole){cyl(coat,0,-.135,0,.232,.315,.26,wool,20);cyl(coat,0,-.26,0,.315,.319,.018,hem,20);cyl(coat,0,.2,0,.206,.21,.016,hem,20)}
 if(f.lynlaas){line(coat,[0,.44,-.226],[0,.24,-.203],.012,'#c9ccd2');box(coat,0,.225,-.21,.022,.035,.012,'#e7e8ea')}
 for(let side of [-1,1]){
  const arm=mk(body,.188*side,.311,0),leg=mk(root,.101*side,.464,0);feet.push(leg);hands.push(arm);
  sphere(arm,.036*side,-.143,0,.081,.217,.092,sleeve);
  if(f.moenster==='nordisk'||f.moenster==='tern')for(let k=0;k<3;k++)cyl(arm,.038*side,-.08-k*.06,0,.083-.002*k*k,.083-.002*k*k,.012,f.moenster==='tern'?'#39455f':'#e9dcc6');
  if(!f.kjole)cyl(arm,.045*side,-.283,0,.079,.075,.069,knit);
  if(!f.kjole)for(let k of [-1,1])cyl(arm,.045*side,-.286+k*.017,0,.081,.081,.009,hem);
  sphere(arm,.048*side,-.341,0,.056,.069,.056,skin);
  cyl(leg,0,-.18,0,.093,.076,.367,legCol);if(!f.kjole)cyl(leg,0,-.336,0,.085,.081,.061,tint(legCol,'#1a1030',.3));
  cyl(leg,0,-.374,0,.072,.076,.06,sole);
  sphere(leg,0,-.404,-.031,.095,.063,.149,f.sko||'#a8552f');
  sphere(leg,0,-.437,-.035,.098,.035,.152,sole);
  for(let k=0;k<2;k++)box(leg,0,-.363,-.079-k*.033,.116,.013,.024,sole);
 }
 if(scarf)cyl(coat,0,.397,0,.219,.231,.109,accent,20);
 else cyl(coat,0,.41,0,.12,.15,.09,skin,16);
 if(f.halskaede){const n=ring(coat,0,.408,-.012,.168,.008,'#e8b24c');n.rotation.x=PI/2-.24;sphere(coat,0,.362,-.186,.016,.02,.012,'#e8b24c')}
 if(f.sjal){
  sphere(coat,0,.335,.05,.245,.085,.19,accent);
  for(const s of [-1,1])line(coat,[s*.15,.37,-.13],[0,.285,-.226],.045,accent,10);
  sphere(coat,0,.28,-.235,.055,.045,.04,tint(accent,'#ffffff',.15));
  for(const s of [-1,1])box(coat,s*.045,.15,-.236,.078,.23,.036,s<0?accent:tint(accent,'#40201c',.12)).rotation.z=s*.09
 }
 if(!f.kjole&&!f.moenster)for(const side of [-1,1])cord(coat,[[side*.174,.317,.087],[side*.175,.202,.123],[side*.198,.035,.119]],.008,knit,8);
 if(f.taske){
  const satchel=mk(coat,.124,.083,.194);
  cord(coat,[[-.137,.36,.115],[0,.225,.21],[.159,.109,.191]],.019,'#713f33',10);
  box(satchel,0,0,0,.184,.146,.069,'#b46b40');box(satchel,0,.033,.036,.201,.081,.033,'#dc9062');
  sphere(satchel,0,.006,.056,.019,.018,.009,brass)
 }
 sphere(head,0,0,-.017,.242,.265,.233,skin);
 const bald=['ingen','krans','karse'].includes(style),long=['langt','skulder'].includes(style),curly=style==='kroellet',bare=bald||curly;
 if(bald)sphere(head,0,.05,.012,.25,.26,.25,skin);else sphere(head,0,.073,.028,.275,.267,.266,root0);
 for(let s of [-1,1]){
  sphere(head,s*(bald?.246:.227),-.042,-.018,.044,.062,.047,skin);
  sphere(head,s*.092,-.041,-.23,.026,.043,.014,'#382c38');
  sphere(head,s*.092,-.03,-.242,.008,.01,.006,'!#fff8e4');
  sphere(head,s*.136,-.092,-.205,.038,.015,.013,'#fd927a');
  cord(head,[[s*.069,.026,-.234],[s*.101,.037,-.23],[s*.131,.028,-.219]],.008,shade,8);
  if(f.briller){const g=ring(head,s*.094,-.041,-.252,.062,.0085,'#40303c');g.castShadow=false;line(head,[s*.156,-.036,-.247],[s*.238,-.02,-.05],.007,'#40303c')}
  if(f.oereringe){const e=ring(head,s*.252,-.135,-.03,.038,.0075,'#edb94f');e.castShadow=false}
  if(f.fregner)for(const [a,b] of [[.05,-.075],[.078,-.092],[.105,-.078],[.028,-.06]])sphere(head,s*a,b,-.243+a*.12,.006,.005,.005,'#d98560');
  if(style==='krans'){for(let k=0;k<3;k++)sphere(head,s*(.236-.004*k),.045-.03*k,.0+.05*k,.034,.075,.06,k%2?light:hair)}
  if(bare)continue;
  if(style!=='kort')sphere(head,s*.126,.168,-.167,.113,.169,.074,f.haarrod?tint(root0,'#c98a50',.1):light).rotation.z=s*.74;
  if(style!=='kort')sphere(head,s*.226,-.012,-.066,.054,.188,.081,hair).rotation.z=.125*s;
  if(style==='langt')sphere(head,s*.218,-.235,-.105,.058,.2,.064,hair).rotation.z=-.06*s;
  if(style==='page')sphere(head,s*.222,-.1,-.05,.064,.135,.1,hair)
 }
 if(f.briller)line(head,[-.034,-.036,-.256],[.034,-.036,-.256],.0085,'#40303c');
 cord(head,[[-.042,-.112,-.221],[0,-.127,-.22],[.042,-.112,-.221]],.008,'#963e39',8);
 if(f.skaeg)for(let k=-3;k<=3;k++)sphere(head,k*.056,-.196+.014*k*k,-.168+.013*k*k,.062,.083,.066,k%2?hair:light);
 if(style==='karse')sphere(head,0,.07,.03,.256,.257,.25,hair,new T.SphereGeometry(1,28,20));
 if(style==='krans')for(let j=0;j<11;j++){
  const a=-.05+3.24*j/10;sphere(head,.222*cos(a),-.045,.205*sin(a)+.012,.062,.105,.058,[hair,light,hair,shade][j%4])
 }
 if(curly)for(let j=0;j<74;j++){
  // A golden spiral of curls over the crown, leaving the face free.
  const y=1-1.45*(j+.5)/74,q=Math.sqrt(1-y*y),a=j*2.39996,x=q*cos(a),z=q*sin(a);
  if(z<-.3&&y<.5)continue;
  const r=.052+.014*sin(j*3.1);sphere(head,x*.272,.075+y*.27,.028+z*.262,r,r,r,j%4?hair:j%8?light:shade)
 }
 if(!bare)for(let j=0;j<13;j++){
  const a=-.132+3.406*j/12,b=long?.19:style==='kort'?.02:style==='page'?.15:.115;
  const tuft=sphere(head,.215*cos(a),.053-b*.148,.212*sin(a)+.022,.066,b+.113,.069,[hair,light,hair,hair,shade][j%5]);
  tuft.rotation.z=.207*cos(a);tuft.rotation.x=-.14*sin(a)
 }
 if(style==='hestehale'){
  tail.position.set(0,f.hue?.09:.213,f.hue?.24:.228);
  sphere(tail,0,-.001,.063,.126,.118,.139,hair);
  for(let j=-2;j<=2;j++){
   const h=sphere(tail,j*.041,-.216,.164,.079,.269-Math.abs(j)*.036,.094,j===0?light:j<0?shade:hair);
   h.rotation.x=-.28;h.rotation.z=j*.092;
   sphere(tail,j*.042,-.416,.224,.059,.104,.071,j===0?light:hair).rotation.x=.347
  }
 }else if(long){
  tail.position.set(0,.001,.012);tail.scale.y=style==='langt'?1.32:.95;
  for(let j=-4;j<=4;j++){
   const u=j/4,z=.203-.125*u*u,h=.227+.047*cos(j*2.7);
   let tuft=sphere(tail,u*.201,-.172,z,.081,h,.088,[hair,shade,hair,light,hair][(j+4)%5]);
   tuft.rotation.z=u*.211;tuft.rotation.x=-.111;
   sphere(tail,u*.231,-.336+.046*cos(j*2.7),z+.025,.064,.108,.073,j%3===0?light:hair).rotation.z=u*.54
  }
 }else if(style==='knold'){
  tail.position.set(0,f.hue?.05:.25,f.hue?.29:.17);
  sphere(tail,0,0,.03,.135,.128,.125,light);ring(tail,0,-.004,-.02,.105,.024,shade)
 }
 if(f.sloejfe){
  const bow=mk(head,0,.23,.31);
  for(let d of [-1,1])sphere(bow,.086*d,0,0,.104,.074,.042,'#db1c44').rotation.z=d*.377;
  sphere(bow,0,0,.03,.05,.046,.039,'#fc5c62')
 }
 if(f.hue){
  const hat=mk(head,0,.17,.035);hat.rotation.x=.17;
  const brim=ring(hat,0,.03,0,.262,.055,'#fff4e2');brim.rotation.x=PI/2;
  cyl(hat,0,.17,0,.155,.262,.27,f.hue,20);
  line(hat,[0,.27,0],[.09,.4,.05],.125,f.hue,14);sphere(hat,.03,.31,.012,.152,.105,.15,f.hue);
  line(hat,[.08,.39,.045],[.2,.36,.11],.074,f.hue,12);sphere(hat,.09,.4,.05,.115,.08,.11,f.hue);
  sphere(hat,.235,.32,.125,.076,.076,.076,'#fff4e2')
 }
 const rollator=f.rollator?makeRollator(root):null;
 batch(tail);head.remove(tail);batch(head);head.add(tail);batch(coat);
 for(const a of [...feet,...hands])batch(a);
 return {root,body,head,tail,feet,hands,size,rollator,lift:0,lifted:0}
}
// "sisters" holds the one or two figures of the chosen person.
const sisters=[],rigs={};
let valgt=null;
const du=(en,flere)=>sisters.length>1?flere:en;
function vaelgPerson(p){
 for(const s of sisters)s.root.visible=false;
 valgt=p;sisters.length=0;
 sisters.push(...(rigs[p.id]??=p.figurer.map(makeFigur)));
 for(const s of sisters)s.root.visible=true
}
vaelgPerson(PERSONER[0]);
let stepPhase=0;
function pose(elapsed,walk=0){
 for(let j=0;j<sisters.length;j++){
  const {feet,hands,head,body,tail}=sisters[j],a=stepPhase+j*2.17,u=sin(a),v=elapsed+j*1.83;
  for(let i=0;i<2;i++){
   const d=i?1:-1;
   feet[i].rotation.x=d*u*.579*walk;feet[i].position.y=.464+Math.max(0,cos(a)*d)*.107*walk;
   hands[i].rotation.x=-d*u*.533*walk;hands[i].rotation.z=d*.065
  }
  const r=sisters[j];
  if(r.rollator){
   // Push it on the flat, carry it up the stairs.
   r.lifted+=(r.lift-r.lifted)*.14;
   r.rollator.position.y=.3*r.lifted+.012*Math.abs(u)*walk*r.lifted;
   for(let i=0;i<2;i++){hands[i].rotation.x=.93+.93*r.lifted;hands[i].rotation.z=0}
  }
  body.position.y=.473+.009*sin(v*2.7)+.035*Math.abs(u)*walk;body.rotation.y=.095*u*walk;
  head.rotation.y=.093*sin(v*1.42)+(j?1:-1)*.142*(1-clamp(walk));
  head.rotation.x=.021*sin(v*1.23)-.052;
  tail.rotation.z=(j?.071:.144)*u*walk+.035*sin(v*1.8);
  tail.rotation.x=(j?-.043:-.115)*walk*(1+.36*cos(a*2))
 }
}
function resize(){if(!renderer)return;renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2950000/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
resize();addEventListener('resize',resize);
function look({eye,target,fov=54,x=.5,y=.5,near}){camera.position.copy(eye);camera.near=near??Math.max(.035,Math.min(3,eye.distanceTo(target)*.008));camera.far=Math.max(630,eye.distanceTo(target)+95);camera.fov=fov;camera.lookAt(target);camera.updateProjectionMatrix();camera.projectionMatrix.elements[8]=1-2*x;camera.projectionMatrix.elements[9]=2*y-1;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()}
for(let i=0;i<562;i++)rnd();
stairs.visible=theater.visible=room.visible=false;
