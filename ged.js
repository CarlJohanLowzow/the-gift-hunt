// The GOAT who opens the door and leads the way to the present.
const ged=(()=>{
 const g=mk(scene),r=makeFigur({haar:'ingen',hud:'#f1ebdf',jakke:'#24232d',toerklaede:'#24232d',bukser:'#3a3f55',sko:'#f4f1ea',hoejde:1.06});
 g.add(r.root);
 const x=mk(r.head),kaebe=mk(r.head,0,-.125,-.2);
 const hvid='#f6f0e4',graa='#cfc5b6',horn='#8b7a66';
 sphere(x,0,-.085,-.25,.112,.092,.165,hvid);sphere(x,0,-.052,-.392,.046,.03,.026,'#5a4640');
 for(const s of [-1,1]){
  sphere(x,s*.02,-.05,-.415,.008,.009,.006,'#2c201d');
  // Ears that hang out to the side, and two swept-back horns.
  const e=sphere(x,s*.305,.045,-.005,.125,.05,.07,hvid);e.rotation.z=-s*.42;
  const i=sphere(x,s*.31,.04,-.03,.09,.028,.052,'#e3a99b');i.rotation.z=-s*.42;
  const h=[[s*.1,.2,-.07],[s*.14,.33,-.07],[s*.2,.43,-.01],[s*.27,.46,.09]];
  for(let k=0;k<3;k++)line(x,h[k],h[k+1],.05-k*.011,horn,10);
  for(let k=0;k<4;k++)sphere(x,...h[k],.05-k*.01,.05-k*.01,.05-k*.01,k%2?'#a3917b':horn)
 }
 for(let k=0;k<5;k++)sphere(x,(k-2)*.05,.235,-.1+.015*Math.abs(k-2),.055,.06,.06,k%2?graa:hvid);
 sphere(kaebe,0,-.02,-.06,.09,.04,.1,hvid);
 for(let k=0;k<3;k++)sphere(kaebe,0,-.075-k*.06,-.085+k*.008,.05-k*.012,.055,.045-k*.01,k?graa:hvid);
 // Gold chain with a medal.
 const kaede=mk(r.body);
 for(let k=-6;k<=6;k++){const a=k*.2;sphere(kaede,sin(a)*.2,.315-.13*cos(a*1.25),-.05-.165*cos(a),.018,.018,.015,'#ffc93f')}
 const m=cyl(kaede,0,.135,-.245,.062,.062,.02,'#ffc93f',20);m.rotation.x=PI/2;
 batch(x);batch(kaebe);batch(kaede);
 label(kaede,0,.135,-.259,.1,.05,'GOAT','#5b3510',null,'900',.8).rotation.y=PI;
 g.visible=false;
 return {...r,g,kaebe,til:false,taler:0,gaar:-1,fase:0}
})();
const gedDoer=V(entryX-.07,topY,entryZ-.47);
const gedVej=new T.CatmullRomCurve3([gedDoer.toArray(),
 ...[[1.15,hallZ],[1.62,-.62],[1.75,.4],[1.92,2.1],[2.25,3.5],[2.62,4.35]].map(([x,z])=>flatPos(x,z).toArray())
].map(a=>V(...a)),false,'centripetal'),gedLaengde=gedVej.getLength();
function gedFrem(){Object.assign(ged,{til:true,taler:0,gaar:-1})}
function gedAfsted(){if(ged.til&&ged.gaar<0)ged.gaar=t}
function gedVaek(){ged.til=false;ged.g.visible=false}
function gedTilBordet(){if(ged.til&&t-ged.gaar<9)ged.gaar=t-9}
function tegnGed(open,dt){
 const inde=stairs.visible&&open>.02||room.visible;
 ged.g.visible=ged.til&&inde&&!['home','depart','unbox','guess','found'].includes(state);
 if(!ged.g.visible)return;
 let p=gedDoer,yaw=PI,gang=0;
 if(ged.gaar>=0){
  const s=(t-ged.gaar-.25)*2.35,k=clamp(s/gedLaengde);p=gedVej.getPointAt(k);
  if(s>0&&k<1){const d=gedVej.getTangentAt(k);yaw=Math.atan2(-d.x,-d.z);gang=1}
  else if(k===1){const c=camera.position;yaw=Math.atan2(p.x-c.x,p.z-c.z)}
  yaw=ged.yaw==null?yaw:angleMix(ged.yaw,yaw,1-Math.exp(-dt*9))
 }
 ged.yaw=yaw;ged.g.position.copy(p);ged.g.rotation.y=yaw;
 ged.root.scale.setScalar(ged.size*.95);ged.fase+=dt*gang*9.5;
 const u=sin(ged.fase),tal=t<ged.taler?1:0,fest=ged.gaar<0&&!tal?1:0;
 for(let i=0;i<2;i++){
  const d=i?1:-1;ged.feet[i].rotation.x=d*u*.58*gang;ged.feet[i].position.y=.464+Math.max(0,cos(ged.fase)*d)*.1*gang;
  ged.hands[i].rotation.x=-d*u*.5*gang+tal*(i?1.1+.25*sin(t*9):.2)+fest*(.5+.4*sin(t*8+i*PI));ged.hands[i].rotation.z=d*(.08+tal*.25+fest*.35)
 }
 ged.body.position.y=.473+.03*Math.abs(u)*gang+.018*Math.abs(sin(t*8))*(tal+fest);
 ged.body.rotation.z=fest*.07*sin(t*8);
 ged.head.rotation.x=-.04+tal*.07*sin(t*10);ged.head.rotation.z=.05*sin(t*2)+fest*.09*sin(t*8);
 ged.kaebe.rotation.x=tal*(.22+.22*sin(t*21))
}
