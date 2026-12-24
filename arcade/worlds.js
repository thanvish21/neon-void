// Three self-contained simulations. All coordinates use the arcade's logical viewport.
;(()=>{
const TAU=Math.PI*2,{sin,cos,atan2,hypot,min,max,abs,sqrt}=Math
const rnd=(a=0,b=1)=>a+Math.random()*(b-a),cap=(v,l,h)=>max(l,min(h,v)),seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)),dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
let ctx
function rect(x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function orb(x,y,r,col,str=0,a=0,b=TAU){
 if(r<=0)return
 ctx.beginPath();ctx.arc(x,y,r,a,b)
 if(str){ctx.lineWidth=str;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}
}
function path(points,col,str=0){
 ctx.beginPath();ctx.moveTo(points[0],points[1]);for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1])
 if(str){ctx.lineWidth=str;ctx.strokeStyle=col;ctx.stroke()}else{ctx.fillStyle=col;ctx.fill()}
}
function mark(txt,x,y,col='#fff',size=13,align='center'){
 ctx.font='bold '+size+'px monospace';ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(txt,x,y)
}
function haze(x,y,r,col){
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,g)
}
function sky(h,...colors){
 let g=ctx.createLinearGradient(0,0,0,h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
function burst(out,p,col,n=10,speed=120){
 for(let i=0;i<n;i++){
 let a=rnd(0,TAU),v=rnd(10,speed)
 out.push({x:p.x,y:p.y,vx:v*cos(a),vy:v*sin(a),col,t:rnd(.2,.7)})
 }
}
function particles(out,dt){
 for(let i=out.length-1;i>=0;i--){
 let p=out[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt
 if(p.t<=0)out.splice(i,1)
 }
}
function fireflies(out){
 for(let p of out)path([p.x,p.y,p.x-p.vx*.044,p.y-p.vy*.044],p.col,p.t*4)
}
ctx=c
const ice='#67f8ff',hot='#ff4566',gold='#ffba65'
function pilot(p,col){
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.vx*.0015)
 haze(0,0,34,col+'aa');path([-10,6,-7,25+sin(t*34)*5,-3,6,4,6,7,24+sin(t*37)*5,11,6],col)
 path([-12,9,-9,-8,0,-15,9,-8,12,9,0,14],'#080e20')
 orb(0,-5,10,'#ecffff');rect(-8,-9,16,8,'#161e37');rect(-5,-7,11,3,col)
 rect(-5,7,10,3,col);ctx.restore()
}
function heart(n,sub){
 rect(22,72,145,55,'#04091dd9')
 for(let j=0;j<4;j++)rect(34+31*j,85,26,6,j<n?hot:'#384054')
 mark(sub,36,114,'#fff',12,'left')
}
function move(p,d,s){
 let f=1-Math.exp(-10*d)
 p.vx+=(I.x*s-p.vx)*f;p.vy+=(I.y*s-p.vy)*f
 p.x=cap(p.x+p.vx*d,22,1178);p.y=cap(p.y+p.vy*d,137,658)
}
games[2]=()=>{
 let p={x:600,y:285,vx:0,vy:0},hp=4,ifr=0,charge=0,smoke=[],kills=0,clock=2,storm=0,stormX=0
 let beam=null,waves=[],warn=0
 function transfer(dst,col,extract=false){
 beam={dst,col,extract,life:.34}
 }
 let blocks=seq(9,i=>({x:88+i*128,h:rnd(75,218),y:653,vy:0,g:1,w:96,rot:0,seed:rnd(1,10)}))
 let buildings=seq(85,i=>({x:rnd(-50,1200),h:rnd(60,418),w:rnd(20,68),layer:i<45}))
 let stars=seq(125,i=>[rnd(0,1200),rnd(0,360)])
 let enemy=x=>({x,y:rnd(154,245),vy:0,vx:0,fallen:false})
 let drones=[enemy(284),enemy(950)]
 hint('WASD fly   •   Tap a tower to steal gravity. Tap a drone to crush it or a floating tower to slam. Space storms.')
 function restore(){
 let obj=blocks.find(b=>!b.g)
 if(obj)obj.g=1
 }
 function drop(e){e.fallen=true;e.vy=190;e.vx*=.5;burst(smoke,e,hot)}
 function lose(e){
 if(ifr>0)return
 hp--;ifr=1.45;fx('hit');burst(smoke,p,hot)
 p.vx=(p.x>e.x?1:-1)*480;p.vy=-230
 if(!hp)end('Gravity breached • '+kills+' drones down')
 }
 function kill(e){
 if(e.dead)return;e.dead=true;if(e.fallen)restore()
 burst(smoke,e,gold,27,260);fx('boom');score+=150;kills++
 if(kills>=24)end('District secured • 24 drones neutralized',true)
 }
 return {
 update(d){
 move(p,d,255);ifr-=d;clock-=d;particles(smoke,d)
 if(storm>0){storm=max(0,storm-d);if(!storm)restore()}
 warn-=d
 if(beam&&(beam.life-=d)<=0)beam=null
 for(let w of waves)w.age+=d
 while(waves.length&&waves[0].age>.48)waves.shift()
 if(clock<=0){drones.push(enemy(Math.random()<.5?24:1176));clock=max(.85,2.3-t*.024)}
 if(I.tap){
 let click={x:I.mx,y:I.my}
 let e=drones.find(a=>!a.fallen&&dist(a,click)<44)
 let b=blocks.find(a=>abs(a.x-click.x)<58&&click.y>=a.y-a.h-22&&click.y<=a.y+20)
 if(e){
 if(charge){transfer(e,hot);charge--;drop(e);fx('shoot')}
 else warn=.8
 }
 else if(b&&b.g){transfer(b,ice,true);charge++;b.g=0;b.vy=-350;fx('pickup');burst(smoke,click,ice)}
 else if(b&&charge){transfer(b,gold);charge--;b.g=1;b.vy=620;fx('shoot')}
 }
 if(I.press&&charge&&storm<=0){charge--;storm=1.8;stormX=p.x;fx('boom')}
 if(I.press&&!charge&&!storm)warn=.8
 for(let b of blocks){
 let target=b.g?653:160+b.h+sin(t*2+b.x)*14,old=b.y
 b.vy+=(b.g?1720:((target-b.y)*22-7*b.vy))*d;b.y+=b.vy*d
 if(b.y>653){if(b.vy>260){waves.push({x:b.x,age:0});burst(smoke,{x:b.x,y:646},gold,18,230);for(let e of drones)if(abs(b.x-e.x)<163&&e.y>443)kill(e)}
 b.y=653;b.vy=b.vy>180?-b.vy*.18:0}
 if(b.y>old+1)for(let e of drones)if(abs(e.x-b.x)<62&&e.y>=old-b.h-16&&e.y<b.y+18)kill(e)
 }
 for(let e of drones){
 if(e.dead)continue
 let a=atan2(p.y-e.y,p.x-e.x)
 if(e.fallen)e.vy+=1150*d
 else{let v=46+min(96,t*2)
 e.vx+=(v*cos(a)-e.vx)*d*4;e.vy+=(v*sin(a)-e.vy)*d*4
 if(storm>0&&abs(e.x-stormX)<207){e.vx+=(stormX-e.x)*14*d;e.vy+=1550*d}}
 e.x+=e.vx*d;e.y+=e.vy*d
 if(e.y>=644){kill(e);for(let other of drones)if(dist(e,other)<132)kill(other)}
 else if(!e.fallen&&dist(p,e)<34)lose(e)
 }
 drones=drones.filter(e=>!e.dead)
 },
 draw(){
 rect(0,0,1200,720,sky(720,'#101632','#634c98','#ff9479','#341d61'))
 for(let [x,y] of stars)orb(x,y,1,'#ffffff77')
 haze(820,316,286,'#ffb16096');orb(820,316,121,'#ffce97')
 for(let i=0;i<9;i++)rect(700,325+12*i,240,2+i*.7,'#f99081')
 for(let b of buildings){
 let x=b.x-p.x*(b.layer?.012:.03),y=671-b.h
 rect(x,y,b.w,b.h,b.layer?'#65427eb0':'#382e68ca');rect(x,y,2,b.h,'#ffc39970');rect(x+6,y-18,2,20,'#392b64')
 for(let i=0;i<b.h;i+=21)rect(x+6,y+i,b.w*.47,2,'#ffc68c44')
 }
 for(let b of blocks){
 let x=b.x-48,y=b.y-b.h,col=b.g?gold:ice
 ctx.save();ctx.translate(b.x,b.y-b.h/2);ctx.rotate(b.g?0:sin(t*1.4+x)*.057);ctx.translate(-b.x,-b.y+b.h/2)
 if(!b.g)haze(b.x,b.y,100,'#36bfff99')
 rect(x,y,96,b.h,'#11152b');rect(x+63,y,33,b.h,'#211e44')
 path([x,y,x+17,y-10,x+83,y-10,x+96,y],'#494677')
 for(let j=0;j<b.h-24;j+=15)for(let i=0;i<6;i++)rect(x+7+i*14,y+15+j,7,6,sin(j*4+i+b.seed)>.17?col+'88':'#313455')
 rect(x,y,3,b.h,col);rect(x,b.y-6,96,4,col)
 orb(b.x,y+36,19,'#080d23');orb(b.x,y+36,18,col,1.6);mark(b.g?'↓':'↑',b.x,y+44,col,24)
 ctx.restore()
 }
 rect(0,654,1200,66,'#0d122a');rect(0,654,1200,3,ice)
 if(storm>0)for(let i=0;i<21;i++){
 let y=135+(i*27+t*280)%542,w=65+132*abs(cos(y*.005))
 ctx.beginPath();ctx.ellipse(stormX,y,w,18,.08,t*9+i,t*9+i+4);ctx.strokeStyle=ice;ctx.lineWidth=2;ctx.stroke()
 }
 for(let e of drones){
 ctx.save();ctx.translate(e.x,e.y);ctx.rotate(e.vx*.002)
 haze(0,0,44,'#ff00478a')
 path([-27,-13,-17,10,0,18,17,10,27,-13,0,-6],'#230f2c')
 path([-27,-13,-17,10,0,18,17,10,27,-13],hot,3)
 orb(0,0,9,hot);orb(0,0,4,'white');ctx.restore()
 if(charge)orb(e.x,e.y,29,hot,1.6,t*3,t*3+5)
 }
 for(let w of waves){
 let u=w.age/.48
 ctx.save();ctx.globalAlpha=1-u;ctx.translate(w.x,647);ctx.scale(1,.16)
 orb(0,0,16+163*(1-(1-u)**2),gold,9-7*u);ctx.restore()
 }
 if(beam){
 let {dst,col,extract,life}=beam,x=dst.x,y=dst.h?dst.y-dst.h+36:dst.y
 ctx.save();ctx.globalAlpha=min(1,life*6)
 path([p.x,p.y,x,y],col+'44',10);path([p.x,p.y,x,y],col,1.7)
 for(let i=0;i<5;i++){
 let u=cap(1-life/.34-i*.055,0,1)
 if(extract)u=1-u
 let X=p.x+(x-p.x)*u,Y=p.y+(y-p.y)*u
 haze(X,Y,18,col+'bb');orb(X,Y,3,'white')
 }
 ctx.restore()
 }
 if(!I.mobile){
 let e=drones.find(a=>!a.fallen&&dist(a,{x:I.mx,y:I.my})<44)
 let b=blocks.find(a=>abs(a.x-I.mx)<58&&I.my>=a.y-a.h-22&&I.my<=a.y+20)
 if(e||b){
 let x=(e||b).x,y=e?e.y:b.y-b.h+36,col=e?hot:b.g?gold:ice
 for(let j=0;j<4;j++)orb(x,y,34+sin(t*7)*2,col,3,j*TAU/4+.4,j*TAU/4+1.17)
 let Y=cap(y-56,130,629)
 rect(x-46,Y-15,92,23,'#071129ee');mark(e?(charge?'CRUSH':'NO CHARGE'):b.g?'STEAL':charge?'SLAM':'IN USE',x,Y,col,13)
 }
 }
 if(ifr<=0||sin(t*28)>0)pilot(p,ice);fireflies(smoke)
 if(warn>0){rect(478,125,244,30,'#160e20ec');mark('STEAL GRAVITY FIRST',600,145,gold,16)}
 heart(hp,kills+' / 24 DRONES')
 rect(465,72,270,45,'#0b1128ed')
 mark('GRAVITY   '+charge+' / 9',600,91,ice,14)
 for(let j=0;j<9;j++)rect(487+26*j,100,21,5,j<charge?ice:'#48446b')
 mark(charge?'TAP A DRONE   /   SPACE FOR STORM':'TAP A LIT TOWER',1040,98,'#fff',13)
 }
 }
}
games[3]=()=>{
 const colors=['#ff304c','#279dff','#47dc69','#ffd83d','#b457ff','#ff782f']
 const names=['RUPTURE','FREEZE','THORNS','LIGHTNING','BLINK','JET']
 let p={x:600,y:392,vx:0,vy:0},hp=4,ifr=0,next=1,cast=0,active=[],shots=[],mobs=[],dust=[],vines=[],beams=[],hits=0
 let wells=colors.map((col,i)=>({x:600+389*cos(i*TAU/6),y:386+226*sin(i*TAU/6),col,i,ink:1,lit:false,wait:0}))
 let trees=seq(170,()=>({x:rnd(0,1200),y:rnd(0,720),r:rnd(6,45),h:rnd(.15,.67)}))
 let stones=seq(105,()=>({x:rnd(0,1200),y:rnd(0,720),r:rnd(2,9)}))
 let spawn=()=>{let a=rnd(0,TAU);return {x:600+635*cos(a),y:386+356*sin(a),freeze:0,r:rnd(13,21),k:rnd(0,9)}}
 mobs=seq(4,spawn)
 hint('WASD move   •   Touch two crystal springs to mix powers. Hold aim to cast. Space clears the mix. Free 18 spirits.')
 function shatter(e,col){
 if(e.dead)return
 e.dead=true;hits++;score+=80;burst(dust,e,col,15);fx('hit')
 }
 return {
 update(d){
 move(p,d,262);particles(dust,d);next-=d;cast-=d;ifr-=d
 if(next<0){next=max(.6,2.15-.026*t);if(mobs.length<21)mobs.push(spawn())}
 if(I.press){active=[];for(let w of wells)if(dist(p,w)<44)w.skip=true}
 for(let w of wells){
 w.wait-=d;w.ink=min(1,w.ink+d*.042)
 if(dist(p,w)>=44)w.skip=false
 if(!w.skip&&dist(p,w)<44&&w.wait<=0&&!active.includes(w)&&w.ink>.14){
 if(active.length===2)active.shift()
 active.push(w);burst(dust,w,w.col,22);fx('pickup')
 if(!w.lit){w.lit=true;w.birth=t;score+=225;hp=min(4,hp+1)}
 w.wait=1.2
 }
 }
 active=active.filter(w=>w.ink>=.072)
 if((I.tap||I.fire)&&cast<=0&&active.length){
 cast=.3;fx('shoot')
 let a=atan2(I.my-p.y,I.mx-p.x),powers=active.map(w=>w.i)
 for(let w of active){w.ink-=.072;w.wait=.66}
 let col=active[0].col
 if(powers.includes(4)){let r=min(106,hypot(I.mx-p.x,I.my-p.y))
 burst(dust,p,colors[4]);p.x=cap(p.x+cos(a)*r,24,1176);p.y=cap(p.y+sin(a)*r,137,658);ifr=max(ifr,.25)}
 if(powers.includes(5)){p.vx=cos(a)*510;p.vy=sin(a)*510;ifr=max(ifr,.29)
 for(let e of mobs)if(dist(e,p)<100)shatter(e,colors[5]);burst(dust,p,colors[5],24,315)}
 if(powers.includes(2))vines.push({x:p.x,y:p.y,r:0,age:2.65})
 for(let i of powers.includes(0)?[-.15,0,.15]:[0])shots.push({x:p.x,y:p.y,vx:cos(a+i)*565,vy:sin(a+i)*565,powers,col,t:1.9})
 }
 for(let s of shots){
 s.x+=s.vx*d;s.y+=s.vy*d;s.t-=d
 for(let e of mobs)if(!e.dead&&dist(e,s)<e.r+10){
 shatter(e,s.col);s.t=0
 for(let z of mobs)if(!z.dead){
 let r=dist(z,e)
 if(r<136&&s.powers.includes(1))z.freeze=3.7
 if(r<85&&s.powers.includes(0))shatter(z,colors[0])
 if(r<175&&s.powers.includes(3)){beams.push({e,z,t:.23});shatter(z,colors[3])}
 }
 break
 }
 }
 for(let vine of vines){vine.age-=d;vine.r=min(51,vine.r+120*d)}
 for(let b of beams)b.t-=d
 for(let e of mobs){
 e.freeze-=d
 if(e.freeze<=0){
 let a=atan2(p.y-e.y,p.x-e.x)+sin(t*2+e.k)*.39
 let v=min(156,59+t*1.3)
 e.x+=d*cos(a)*v;e.y+=d*sin(a)*v
 }
 for(let vine of vines)if(dist(e,vine)<vine.r+e.r)shatter(e,colors[2])
 if(!e.dead&&ifr<=0&&dist(e,p)<e.r+13){hp--;fx('hit');ifr=1.4;burst(dust,p,hot);e.dead=true
 if(!hp){end('Consumed by the pale • '+hits+' spirits');return}}
 }
 vines=vines.filter(v=>v.age>0);beams=beams.filter(b=>b.t>0);shots=shots.filter(s=>s.t>0);mobs=mobs.filter(e=>!e.dead)
 if(wells.every(w=>w.lit)&&hits>=18)end('Spectrum restored • '+hits+' spirits freed',true)
 },
 draw(){
 rect(0,0,1200,720,sky(720,'#454650','#b7b7bc','#797d83'))
 haze(600,350,620,'#ffffffa6')
 for(let s of stones){orb(s.x,s.y,s.r,'#22253528');orb(s.x,s.y-2,s.r,'#ffffff47')}
 for(let j=0;j<3;j++)orb(600,390,135+j*48,'#ffffff44',1.3)
 for(let tr of trees){
 if(tr.x>130&&tr.x<1070&&tr.y>110&&tr.y<650)continue
 let {x,y,r}=tr
 ctx.globalAlpha=tr.h
 path([x,y,x+r*1.5,y+r*1.9,x+r,y],'#232332')
 orb(x,y,r,'#202027');orb(x-r*.24,y-r*.37,r*.76,'#3e3f48');orb(x-r*.24,y-r*.48,r*.62,'#696975')
 }
 ctx.globalAlpha=1
 for(let w of wells){
 let col=w.col,lit=w.lit
 if(lit){
 let age=Math.min(1,(t-w.birth)/.8),spread=1-(1-age)**3
 haze(w.x,w.y,35+w.ink*235*spread,col+'dd')
 if(age<1){
 ctx.globalAlpha=1-age
 orb(w.x,w.y,40+spread*185,col,6-5*age)
 ctx.globalAlpha=1
 }
 // The flower bed recedes as its crystal powers a spell.
 for(let j=0;j<42;j++){
 let a=2.39996*j+w.i,r=57+((j*73)%138),size=cap((w.ink*spread*215-r)/32,0,1)
 if(!size)continue
 let x=w.x+r*cos(a),y=w.y+r*sin(a)
 let dir=a+sin(t*2+j)*.28,dx=cos(dir)*size*12,dy=sin(dir)*size*12
 path([x-dx,y-dy,x+dy*.44,y-dx*.44,x+dx,y+dy,x-dy*.44,y+dx*.44],col+'c9')
 path([x,y,x+dx,y+dy],'#ffffffaa',1.4)
 }
 }
 for(let i=0;i<19;i++){
 let a=i*2.4+sin(t+i)*.05,r=27+i*4*w.ink
 if(lit)orb(w.x+r*cos(a),w.y+r*sin(a),3,col)
 }
 orb(w.x,w.y,37,'#10111ade');orb(w.x,w.y,37,col,4,-TAU/4,-TAU/4+TAU*w.ink)
 let x=w.x,y=w.y+sin(t*3+w.i)*5
 haze(x,y,43,col+'c9')
 path([x,y-24,x+15,y-1,x,y+23,x-15,y],col);path([x,y-24,x+15,y-1,x,y+5],'#ffffffb0');path([x,y-24,x-15,y,x,y+5],'#ffffff55')
 rect(x-42,w.y+41,84,17,'#12121df0');mark(names[w.i],x,w.y+54,col,12)
 }
 for(let v of vines){
 for(let i=0;i<12;i++){let a=i*TAU/12+t*.5
 path([v.x,v.y,v.x+cos(a)*v.r,v.y+sin(a)*v.r,v.x+cos(a+.51)*v.r*.59,v.y+sin(a+.51)*v.r*.59],i%2?colors[2]:'#075a47')}
 }
 for(let e of mobs){
 let col=e.freeze>0?ice:'#191922'
 for(let j=0;j<6;j++)orb(e.x+sin(t*7+j*.35+e.k)*6,e.y-j*5,e.r*(1-j*.15),col)
 orb(e.x-5,e.y,2.6,'white');orb(e.x+5,e.y,2.6,'white')
 }
 for(let s of shots){
 path([s.x,s.y,s.x-.06*s.vx,s.y-.06*s.vy],colors[s.powers.at(-1)],7)
 orb(s.x,s.y,8,s.col);orb(s.x,s.y,4,'white')
 }
 for(let b of beams)path([b.e.x,b.e.y,(b.e.x+b.z.x)*.5+18,(b.e.y+b.z.y)*.5,b.z.x,b.z.y],colors[3],5)
 if(ifr<0||sin(t*30)>0)pilot(p,active[0]?.col||'#eeeeff')
 for(let i=0;i<active.length;i++){
 let w=active[i],angle=t*3+i*TAU/2
 orb(p.x,p.y,25,w.col+'99',2,angle-1.4,angle)
 orb(p.x+cos(angle)*25,p.y+sin(angle)*25,6,w.col)

 }
 if(active.length){
 let a=atan2(I.my-p.y,I.mx-p.x)
 for(let j=0;j<3;j++)orb(p.x+cos(a)*(35+10*j),p.y+sin(a)*(35+10*j),3-j*.65,active[0].col)
 }
 fireflies(dust)
 heart(hp,wells.filter(w=>w.lit).length+'/6   '+hits+'/18')
 rect(436,73,328,42,'#0e1021de')
 active.forEach((w,i)=>{
 let width=300/active.length,x=450+width*i
 rect(x,107,width-4,4,'#34364a')
 rect(x,107,(width-4)*w.ink,4,w.col)
 })
 mark(active.length?active.map(w=>names[w.i]).join(' + '):'TOUCH A CRYSTAL',600,99,active[0]?.col||'white',17)
 }
 }
}
games[7]=()=>{
 const palette=['#48bdff','#c391ff','#ff8363','#44f6b0','#ffe278','#e859a9']
 const stages=['ASTEROID','PLANET','GAS GIANT','STAR','BLACK HOLE']
 let p={x:600,y:370,vx:0,vy:0,r:15,col:'#b69490',spin:0,k:1},stage=0,life=4,ifr=0,field=100,locking=false,pulse=0,cd=0
 let space=[],dust=[],sats=[],points=0,ascend=0
 const stars=seq(540,i=>({x:rnd(0,1200),y:rnd(0,720),r:rnd(.28,1.46),layer:rnd(.01,.23)}))
 let clouds=seq(48,i=>({x:i*37-220,y:515-i*6+sin(i*.38)*62,r:rnd(72,196),color:i%4===1?'#4677d924':i%2?'#d137ff1a':'#bf62ef14'}))
 const ringbits=seq(90,i=>[i*TAU/90,rnd(1.38,1.93),rnd(.5,2)])
 function spawn(first=false){
 let a=rnd(0,TAU),l=first?rnd(115,740):825
 let r=rnd(3,9)
 if(Math.random()<.24)r=rnd(10,18+p.r*.35)
 if(Math.random()<.092)r=p.r*rnd(1.09,1.76)
 let x=cos(a)*l,y=sin(a)*l*.66
 let s=rnd(-32,32)
 return {x:p.x+x,y:p.y+y,vx:-s*sin(a)-x*.025,vy:s*cos(a)-y*.025,r,col:palette[rnd(0,6)|0],spin:rnd(0,TAU),k:rnd(0,70)}
 }
 space=seq(77,()=>spawn(true))
 function eat(b){
 let prior=stage
 b.dead=true;burst(dust,b,b.col,10);fx('pickup')
 points++;p.r=sqrt(p.r*p.r+b.r*b.r*.34);score+=Math.floor(6*b.r);field=min(100,field+2.8)
 if(stage===0&&p.r>=24){stage=1;p.col='#40b8e9'}
 if(stage===1&&p.r>=39){stage=2;p.col='#f39f7a'}
 if(stage===2&&p.r>=59){stage=3;p.col='#ffbb55'}
 if(stage===3&&p.r>=83){stage=4;burst(dust,p,'#ffffff',90,260);pulse=1;fx('boom')}
 if(prior!==stage){ascend=1.25;burst(dust,p,gold,45,185)}
 }
 function planet(b){
 let {x,y,col,r,k}=b
 ctx.save();ctx.translate(x,y);ctx.rotate(-.3+sin(k)*.6)
 let asteroid=r<8||(b===p&&stage===0)
 if(asteroid){
 let verts=[]
 for(let j=0;j<10;j++){let a=j*TAU/10,rad=r*(1+sin(k+j*13.7)*.2);verts.push(rad*cos(a),rad*sin(a))}
 path(verts,col)
 path(verts.slice(0,12),'#04072370')
 orb(-r*.33,-r*.36,r*.2,'#ffffff55');orb(r*.36,.19*r,r*.23,'#00002155')
 }else{
 let sun=b===p&&stage>=3
 if(sun){
 haze(0,0,r*3.7,stage===4?'#815bff99':'#ff8822cf')
 for(let j=0;j<80;j++){
 let a=j*TAU/80+t*.23,h=r*(1.08+.11*sin(7*a+t*5))
 path([r*cos(a),r*sin(a),h*cos(a+.042),h*sin(a+.042)],stage===4?'#ffb4ff':'#ffbe67',3)
 }
 }
 orb(0,0,r,col)
 ctx.save();ctx.clip()
 for(let i=0;i<9;i++){
 let h=r*(-.87+.21*i),w=r*.13*abs(sin(k+i))
 rect(-r,h,2*r,w,i%2?'#ffffff40':'#2c0a353b')
 if(i%3===0)orb(r*sin(k+i+b.spin),h,r*.105,'#ffffff60')
 }
 let shadow=ctx.createRadialGradient(-r*.4,-r*.46,0,0,0,r)
 shadow.addColorStop(0,'#ffffffa5');shadow.addColorStop(.49,'#ffffff00');shadow.addColorStop(.91,sun?'#ffe36488':'#03051dcb');shadow.addColorStop(1,col)
 rect(-r,-r,2*r,2*r,shadow)
 if(b===p&&stage===4)orb(0,0,r*.96,'#03000a')
 ctx.restore()
 orb(0,0,r,'#fff9ee95',1,Math.PI,Math.PI*1.8)
 if((b===p&&stage>=2)||(b!==p&&k>58&&r>14)){
 for(let [a,m,size] of ringbits){
 a+=b.spin
 if(sin(a)<0&&abs(cos(a)*m)<.98)continue
 orb(r*cos(a)*m,r*sin(a)*m*.29,size,stage===4?'#fff6e4':col)
 }
 if(b===p&&stage===4){
 ctx.beginPath();ctx.ellipse(0,0,r*1.74,r*.28,0,0,Math.PI);ctx.strokeStyle='#ffe0b5';ctx.lineWidth=8;ctx.stroke()
 }
 }
 }
 ctx.restore()
 }
 hint('WASD drift   •   Hold fire for gravity. Cyan guides to food. Avoid red. Capture moons with the field. Space repels giants.')
 return {
 update(d){
 particles(dust,d);ascend=max(0,ascend-d);ifr-=d;pulse=max(0,pulse-d);cd-=d
 if(stage===4&&pulse<=0){end('Singularity reached • '+points+' bodies consumed',true);return}
 if(stage===4)return
 if(locking&&field>26)locking=false
 let active=I.fire&&!locking
 field=cap(field+(active?-23:13)*d,0,100);if(!field)locking=true
 if(I.press&&cd<=0){pulse=.56;cd=4;fx('shoot')}
 let vel=232-1.05*p.r
 p.vx+=(I.x*vel-p.vx)*d*3.8;p.vy+=(I.y*vel-p.vy)*d*3.8
 p.x+=p.vx*d;p.y+=p.vy*d;p.spin+=d*.67
 for(let s of sats){s.age+=d;s.angle+=d*1.9;s.x=p.x+cos(s.angle)*(p.r+34+5*s.r*.2);s.y=p.y+sin(s.angle)*(p.r+34+5*s.r*.2)}
 for(let b of space){
 let dx=p.x-b.x,dy=p.y-b.y,L=max(.01,hypot(dx,dy)),u=dx/L,v=dy/L
 let risk=b.r>=p.r
 if(L>1000){b.dead=true;continue}
 let grav=0
 if(L<(active?288:100)+p.r)grav=(active?2300:260)*(p.r+15)/(L+8)
 if(pulse>0&&L<440)grav=-1450
 if(risk&&grav>0)grav*=.25
 b.vx+=u*grav*d;b.vy+=v*grav*d
 let drift=Math.exp(-d*.4)
 b.vx*=drift;b.vy*=drift;b.x+=b.vx*d;b.y+=b.vy*d;b.spin+=d*.54
 if(active&&!risk&&b.r>9&&b.r>.36*p.r&&sats.length<3&&L<p.r+48&&stage>=1){
 b.dead=true;sats.push({...b,angle:atan2(-dy,-dx),age:0});fx('pickup');score+=125;continue
 }
 if(risk){
 let moon=sats.find(s=>s.age>2.5&&dist(s,b)<s.r+b.r+48)
 if(moon){sats.splice(sats.indexOf(moon),1);burst(dust,b,gold,30);b.dead=true;score+=135;fx('boom');continue}
 }
 if(L>=p.r+b.r)continue
 if(!risk){eat(b);if(stage===4)break;continue}
 if(ifr<=0){
 ifr=1.45;life--;fx('hit');burst(dust,p,hot,24)
 if(!life){end('Orbit collapsed • '+points+' bodies consumed');return}
 }
 p.vx=u*390;p.vy=v*390;b.vx=-u*235;b.vy=-v*235
 }
 space=space.filter(b=>!b.dead)
 while(space.length<84)space.push(spawn())
 // A trickle of small debris keeps the evolution loop alive even in cleared space.
 if(!space.some(b=>b.r<p.r&&dist(p,b)<385)){
 let b=spawn(true);b.r=8;b.x=p.x+cos(t)*240;b.y=p.y+sin(t)*199;space.push(b)
 }
 },
 draw(){
 rect(0,0,1200,720,sky(720,'#06071b','#0c0a26','#040612'))
 for(let v of clouds)haze(v.x-50*sin(p.x*.0003),v.y+36*cos(p.y*.0007),v.r,v.color)
 for(let s of stars){
 let x=((s.x-p.x*s.layer)%1200+1200)%1200,y=((s.y-p.y*s.layer)%720+720)%720
 if(stage===4){
 let dx=x-600,dy=y-374,l=max(1,hypot(dx,dy))
 let bend=(1-pulse)*min(1,240/l),a=atan2(dy,dx)+bend*2.2
 let r=max(0,l-120*bend)
 x=600+r*cos(a);y=374+r*sin(a)
 path([x,y,x-22*bend*sin(a),y+22*bend*cos(a)],'#faccff88',s.r)
 }else if(s.r>1&&p.vx*p.vx+p.vy*p.vy>8000){
 path([x,y,x+p.vx*s.layer*.26,y+p.vy*s.layer*.26],'#94cfff60',.8)
 }
 rect(x,y,s.r,s.r,s.r>1?'#e8ebffde':'#99cfff88')
 if(s.r>1.41){rect(x-4,y,9,.65,'#fffffdaa');rect(x,y-4,.65,9,'#fffffdaa')}
 }
 ctx.save();ctx.translate(600-p.x,374-p.y)
 if(I.fire&&!locking&&stage<4){
 haze(p.x,p.y,p.r+290,'#58d7ff49')
 for(let i=0;i<5;i++){let r=p.r+((500+i*55-t*152)%275+275)%275;orb(p.x,p.y,r,'#70fcff59',1.5,t+i*2,t+i*2+4.3)}
 }
 if(pulse>0&&stage!==4)orb(p.x,p.y,25+420*(1-pulse/.56),'#dba5ff88',4)
 if(ascend>0){
 ctx.save();ctx.globalAlpha=ascend/1.25
 let radius=p.r+220*(1.25-ascend)
 orb(p.x,p.y,radius,gold,2);orb(p.x,p.y,radius+8,'#ffdb8988',1)
 mark('EVOLUTION   /   '+stages[stage],p.x,p.y+132-ascend*14,gold,18)
 ctx.restore()
 }
 if(stage<4){
 let target=null,best=Infinity
 for(let b of space)if(b.r<p.r){
 let value=dist(b,p)/(b.r+7)
 if(value<best){target=b;best=value}
 }
 if(target&&dist(target,p)>115){
 let a=atan2(target.y-p.y,target.x-p.x)
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a)
 let x=p.r+29+3*sin(4*t)
 path([x,-6,x+8,0,x,6],ice,2)
 ctx.restore()
 if(dist(target,p)<300){
 let r=target.r+5
 orb(target.x,target.y,r,'#98ffffaa',1,t,t+2.2)
 orb(target.x,target.y,r,'#98ffffaa',1,t+Math.PI,t+Math.PI+2.2)
 }
 }
 }
 for(let b of space){
 if(abs(b.x-p.x)>620+b.r||abs(b.y-p.y)>362+b.r)continue
 if(b.r>=p.r){orb(b.x,b.y,b.r+7,hot,2,t*2,t*2+5.8);mark('!',b.x,b.y-b.r-12,hot,19)}
 planet(b)
 }
 for(let s of sats){
 orb(p.x,p.y,dist(s,p),'#a8e4ff55',1);planet(s)
 if(s.age>2.5)orb(s.x,s.y,s.r+4,ice,1.5)
 }
 if(ifr>0)orb(p.x,p.y,p.r+9,hot,2)
 planet(p);fireflies(dust);ctx.restore()
 heart(life,sats.length+' / 3 MOONS')
 rect(448,74,304,47,'#06081ddf');mark(stages[stage],600,96,'#fff',17)
 rect(468,105,264,4,'#354065');rect(468,105,264*min(1,p.r/[24,39,59,83,83][stage]),4,gold)
 rect(966,75,201,53,'#06081ddf')
 mark(cd>0?'PULSE '+cd.toFixed(1)+'s':'PULSE READY',1066,96,ice)
 rect(980,109,170,5,'#34355b');rect(980,109,1.7*field,5,locking?hot:ice)
 }
 }
}
})()
