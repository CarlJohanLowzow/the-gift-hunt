const $=s=>document.querySelector(s), PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos, mix=(a,b,t)=>a+(b-a)*t, clamp=t=>Math.max(0,Math.min(1,t)), smooth=t=>clamp(t)**2*(3-2*clamp(t));
const small=()=>innerWidth<=innerHeight;
function randomSeed(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function skyline(c,w,h,portrait=false){
 const r=randomSeed(51),s=Math.min(w/1040,h/670),horizon=h*(portrait?.535:.87);
 const bg=c.createLinearGradient(0,0,0,horizon);
 for(const [p,b] of [[0,'#10122f'],[.32,'#25225a'],[.6,'#4e4083'],[.845,'#a46391'],[1,'#ff9b80']])bg.addColorStop(p,b);
 c.fillStyle=bg;c.fillRect(0,0,w,h);
 function aura(x,y,radius,rgb,a){const g=c.createRadialGradient(x,y,0,x,y,radius);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius)}
 aura(w*.77,horizon*.96,w*.5,'255,124,91',.52);
 for(let i=0;i<Math.floor(w*h/3700);i++){let x=r()*w,y=r()*horizon,d=r()**4*1.35+.32;c.fillStyle='rgba(255,235,199,'+(.18+r()*.74)+')';c.beginPath();c.arc(x,y,d,0,TAU);c.fill()}
 for(let i=0;i<29;i++){
 let x=w*r(),y=(.34+r()*.56)*horizon,b=(35+120*r())*s,l=(6+18*r())*s;
 c.fillStyle=i%2?'#f4afbc15':'#f7a7a917';c.beginPath();c.moveTo(x-b,y);c.quadraticCurveTo(x-b*.7,y-l*.38,x-b*.39,y-l*.35);c.bezierCurveTo(x-b*.1,y-l*1.65,x+b*.16,y-l*1.54,x+b*.38,y-l*.46);c.lineTo(x+b,y-l*.26);c.quadraticCurveTo(x,y+l*.32,x-b,y);c.fill()}
 let mx=w*(portrait?.877:.919),my=horizon*(portrait?.236:.237),m=Math.min(32,Math.max(15,s*23));
 aura(mx,my,m*3.4,'255,198,103',.14);c.save();c.translate(mx,my);c.rotate(-.07);c.fillStyle='#ffe2a0';c.shadowColor='#ffbb63';c.shadowBlur=18;c.beginPath();c.arc(0,0,m,-1.55,.55,true);c.bezierCurveTo(-m*.20,m*.66,-m*.58,-m*.46,m*.02,-m);c.fill();c.restore();
 function poly(b,pts){c.fillStyle=b;c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.fill()}
 for(let j=0;j<3;j++){
 const color=['#6c4a79','#413663','#211f46'][j],base=horizon+(j-1)*32*s;
 let x=-28*s;c.globalAlpha=j===0?.52:j===1?.79:1;
 while(x<w){let a=(25+r()*60)*s,hh=(21+r()*60)*(1.13-.1*j)*s,y=base-hh;
 let t=(6+r()*21)*s;
 poly(color,[[x,h],[x,y],[x+a*.2,y-t],[x+a*.78,y-t],[x+a,y],[x+a,h]]);
 c.fillRect(x+a*.7,y-t-6*s,5*s,t);
 if(r()<.1){let e=x+a*.5;c.fillRect(e-7*s,y-35*s,14*s,37*s);poly(color,[[e-13*s,y-32*s],[e-4*s,y-58*s],[e,y-103*s],[e+4*s,y-58*s],[e+13*s,y-32*s]])}
 for(let k=0;k<4;k++)for(let q=0;q<4;q++)if(r()>.66){c.fillStyle=r()<.45?'#ffa36e99':'#ffd49166';c.fillRect(x+(k+1)*a*.18,y+s*(5+q*13),s*3,s*5)}
 x+=a-.6}
 }
 c.globalAlpha=1;
 const fade=c.createLinearGradient(0,horizon*.66,0,horizon*1.18);fade.addColorStop(0,'#15143000');fade.addColorStop(1,'#100f2b');c.fillStyle=fade;c.fillRect(0,0,w,h);
 const veil=c.createLinearGradient(0,0,w*.7,0);veil.addColorStop(0,'#0e102ea8');veil.addColorStop(.52,'#10123296');veil.addColorStop(1,'#18133000');if(!portrait){c.fillStyle=veil;c.fillRect(0,0,w,h)}
}
function drawSky(){const cv=$('#skyline'),c=cv.getContext('2d'),d=Math.min(devicePixelRatio,2);cv.width=innerWidth*d;cv.height=innerHeight*d;c.scale(d,d);skyline(c,innerWidth,innerHeight,small());
 let r=randomSeed(920);
 $('#twinkles').innerHTML=Array.from({length:small()?13:27},(_,i)=>{const a=r()*10+4;return '<i style="width:'+a+'px;height:'+a*1.22+'px;left:'+r()*99+'%;top:'+r()*(small()?46:78)+'%;animation-delay:-'+r()*5+'s"></i>'}).join('');
}
drawSky();addEventListener('resize',drawSky);
