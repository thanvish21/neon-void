;(()=>{
const TAU=Math.PI*2,cos=Math.cos,sin=Math.sin,rnd=Math.random,
 clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),
 distance=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),
 bearing=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
function poly(c,n,x,y,r,rot,fill,stroke,w=1){
 c.beginPath()
 for(let i=0;i<n;i++){let a=rot+i*TAU/n;c.lineTo(x+r*cos(a),y+r*sin(a))}
 c.closePath()
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
function line(c,x,y,X,Y,col,w=1){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function arc(c,x,y,r,color,w=1,start=0,end=TAU){
 c.beginPath();c.arc(x,y,r,start,end);c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(c,s,x,y,col,size=13,align='center'){
 c.fillStyle=col;c.font='bold '+size+'px monospace';c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y)
}
function glow(c,x,y,r,col,a=.3){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00')
 c.save();c.globalAlpha*=a;rect(c,x-r,y-r,r*2,r*2,g);c.restore()
}
for(const id of [0,1,6,9])games[id]=()=>{
 const debt=id===0,echo=id===1,floor=id===6,mirror=id===9
 const hue=debt?'#52cdff':echo?'#45ffe7':floor?'#ffae46':'#cf7eff',
 red='#ff4368',gold='#ffdc65',cyan='#61faff',white='#efffff',
 bounds={x:600,y:391},p={...bounds,vx:0,vy:0,a:0,hp:6,inv:0,cd:0},
 hex=[],foes=[],bullets=[],particles=[],history=[],ghosts=[],patches=[],blocks=[]
 let plates=echo?[0,0,0]:null,linked=false,charge=0,repaired=false
 let ticks=0,spawn=1,freeze=false,owed=0,paying=false,rate=1,fall=0,air=0,ability=0,
 kills=0,nextBoss=24,boss=null,shotMode=0,usage=[0,0,0],damage=0,flash=0,
 warning='',warnTime=0,wave=0,bossTick=0,dashDelay=0,clock=0
 const desc=debt?'WASD move • Aim + fire • SPACE freeze and push • Gold paths hit you on release • Release to repay':
 echo?'WASD • Aim + fire • SPACE dash • Armed echoes every 15s. Stand on different rings together to repair.':
 floor?'WASD move • Fire burns tiles • SPACE leap toward cyan landing ring • Collect mint cores to rebuild':
 'WASD move • Aim + fire • SPACE cycle weapon • Survive 45s, then defeat your trained reflection'
 hint(desc)
 function tell(str,duration=1.8){warning=str;warnTime=duration}
 const R=35,D=R*Math.sqrt(3)
 for(let j=-5;j<=5;j++)for(let i=-9;i<=9;i++){
 let x=600+(i+(j%2)*.5)*D,y=391+j*R*1.5
 if(x>48&&x<1152)hex.push({x,y,alive:true,heat:0,phase:rnd()*TAU})
 }
 function tile(q){
 let winner=null,d=Infinity
 for(let cell of hex){
 const dx=cell.x-q.x,dy=cell.y-q.y,b=dx*dx+dy*dy
 if(b<d){winner=cell;d=b}
 }
 return d<R*R?winner:null
 }
 function broken(cell){
 if(!cell?.alive)return
 cell.alive=false;cell.heat=1;burst(cell,gold,8)
 }
 function burst(q,col,n=12){
 for(let i=0;i<n;i++){
 let a=rnd()*TAU,s=45+rnd()*200
 particles.push({x:q.x,y:q.y,vx:cos(a)*s,vy:sin(a)*s,life:.2+.43*rnd(),col})
 }
 }
 function constrain(q,r=20){
 q.x=clamp(q.x,29+r,1171-r);q.y=clamp(q.y,102+r,678-r)
 }
 function spawnEnemy(a,isBoss=false){
 let s=Math.min(544/(.0001+Math.abs(cos(a))),258/(.0001+Math.abs(sin(a))))
 let e={x:600+cos(a)*s,y:391+sin(a)*s,r:isBoss?38:16,
 hp:isBoss?(mirror?78:18+wave*4):2+Math.min(2,Math.floor(t/40)),a,cd:.8+rnd(),hurt:0,
 large:isBoss,side:rnd()<.5?-1:1,phase:.48,vx:0,vy:0}
 if(distance(p,e)<200){e.x=1200-e.x;e.y=782-e.y}
 e.max=e.hp
 if(isBoss){boss=e;wave++;e.phase=1;e.cd=.3}
 foes.push(e)
 }
 for(let i=0;i<3;i++)spawnEnemy(i*TAU/3+.25)
 if(debt)for(let i=0;i<4;i++)blocks.push({x:600+(i%2?1:-1)*221,y:391+(i>1?1:-1)*123,r:25})
 function shot(q,a,source,mode=0){
 const hostile=source===2
 let n=mode===1?5:1
 for(let i=0;i<n;i++){
 let ang=a+(i-(n-1)*.5)*.115
 let speed=hostile?(mode===2?403:190+Math.min(t*1.6,80)):mode===2?955:mode===1?530:705,
 size=hostile?5:floor?11:mode===2?7:4
 bullets.push({x:q.x+cos(ang)*19,y:q.y+sin(ang)*19,vx:cos(ang)*speed,vy:sin(ang)*speed,
 radius:size,age:0,source,life:mode===1?.77:4.5,power:mode===2?4:floor?5:1,col:hostile?red:source===1?'#ee82ff':mode===2?gold:hue})
 }
 }
 function hurt(){
 if(p.inv>0||air>0||dashDelay>0)return
 p.inv=1.1;p.hp--;damage=.45;burst(p,red,17);fx('hit')
 if(p.hp<=0)end(mirror&&boss?'Your reflection prevailed':echo?'Timeline collapsed':floor?'Platform lost':'Out of time')
 }
 function kill(e){
 burst(e,e.large?gold:red,e.large?42:15);fx('boom');kills++;score+=e.large?1000:100
 if(e.large){
 boss=null
 if(mirror){end('You defeated your reflection',true);return}
 p.hp=Math.min(6,p.hp+2);owed=0;paying=false
 tell('WARDEN DOWN   +2 HP')
 }
 if(floor)patches.push({x:e.x,y:e.y,age:0})
 if(kills%9===0)p.hp=Math.min(6,p.hp+1)
 }
 function update(dt){
 if(floor&&air>0&&air<=dt){
 // Brake on touchdown so a safe landing doesn't slide off the edge.
 p.vx=I.x*266;p.vy=I.y*266
 burst(p,tile(p)?.alive?cyan:red,10)
 }
 ticks++;warnTime-=dt;damage-=dt;flash-=dt;ability-=dt;air-=dt;dashDelay-=dt;p.inv-=dt;p.cd-=dt
 let pointer={x:I.mx,y:I.my}
 p.a=bearing(p,pointer)
 freeze=debt&&I.alt&&!paying&&owed<4
 if(freeze)owed=Math.min(4,owed+dt)
 else if(owed>0)paying=true
 rate=freeze?0:paying?2.1+owed*.48:1
 if(paying){owed=Math.max(0,owed-(rate-1)*dt);if(owed===0)paying=false}
 let world=dt*rate;clock+=world
 if(I.press&&!debt&&ability<=0){
 if(mirror){shotMode=(shotMode+1)%3;ability=.15}
 else {
 let a=Math.abs(I.x)+Math.abs(I.y)>.01?Math.atan2(I.y,I.x):p.a
 p.vx=cos(a)*(floor?440:870);p.vy=sin(a)*(floor?440:870)
 if(floor){air=.42;ability=.95}else{dashDelay=.18;ability=2.3}
 burst(p,hue)
 }
 }
 if(air<=0&&dashDelay<=0){
 let f=1-Math.exp(-dt*16)
 p.vx+=(I.x*266-p.vx)*f;p.vy+=(I.y*266-p.vy)*f
 }
 p.x+=p.vx*dt;p.y+=p.vy*dt;constrain(p)
 if(freeze)for(let e of [...blocks,...foes]){
 let d=distance(e,p),overlap=e.r+21-d
 if(overlap>0){let a=bearing(p,e);e.x+=cos(a)*overlap;e.y+=sin(a)*overlap;constrain(e,e.r)}
 }
 if(debt&&!freeze)for(let b of blocks){
 let d=distance(p,b)
 if(d<40){let a=bearing(b,p);p.x=b.x+40*cos(a);p.y=b.y+40*sin(a)}
 }
 let cell=floor?tile(p):null
 if(floor){
 for(let m of hex)m.heat=Math.max(0,m.heat-dt*2)
 fall=cell?.alive||air>0?0:fall+dt
 if(fall>.63){end('Lost in the void');return}
 for(let i=patches.length-1;i>=0;i--){
 let q=patches[i];q.age+=dt
 if(distance(p,q)<54||q.age>6){
 if(q.age<=6){
 let missing=hex.filter(h=>!h.alive).sort((a,b)=>distance(a,p)-distance(b,p))
 for(let h of missing.slice(0,6)){h.alive=true;h.heat=1}
 fx('pickup');burst(p,cyan);score+=40
 }
 patches.splice(i,1)
 }
 }
 }
 let firing=(I.fire||floor&&I.tap)&&p.cd<=0&&(!floor||cell?.alive&&air<=0)
 if(firing){
 p.cd=floor?.28:[.132,.46,.59][shotMode]
 shot(p,p.a,0,shotMode);fx('shoot');flash=.067;usage[shotMode]++
 if(floor)broken(cell)
 }
 if(echo||mirror&&ticks<=5400)history.push({x:p.x,y:p.y,a:p.a,shot:firing,dash:dashDelay>0,mode:shotMode})
 if(echo){
 for(let g of ghosts){
 let rec=g.data[(ticks-1)%1800];g.current=rec
 if(rec.shot)shot(rec,rec.a,1)
 }
 if(ticks%1800===0){
 repaired=false;charge=0
 ghosts.push({data:history.splice(0),current:null})
 if(ghosts.length>10)ghosts.shift()
 tell('ECHO '+String(ticks/1800).padStart(2,'0')+'   /   LIVE FIRE',2);fx('pickup')
 }
 }
 if(echo){
 for(let j=0;j<3;j++){
 const center={x:386+j*214,y:391}
 plates[j]=distance(p,center)<64?1:ghosts.some(g=>g.current&&distance(g.current,center)<64)?2:0
 }
 linked=!repaired&&plates.includes(1)&&plates.includes(2)
 charge=clamp(charge+dt*(linked?2:-1),0,1)
 if(charge>=1&&!repaired){
 repaired=true;score+=300;p.hp=Math.min(6,p.hp+1);fx('pickup');burst(p,gold,21)
 tell('RELAY LINKED  /  HULL REPAIRED  +300',1.5)
 }
 }
 if(mirror&&ticks===3600)tell('STAND STILL TO TEACH A WEAK SPOT',3.1)
 if(mirror&&ticks===2700)tell('YOUR ATTACKS ARE TRAINING THE BOSS',3.2)
 if(mirror&&ticks===5400){
 foes.length=0;bullets.length=0;spawnEnemy(-TAU*.25,true);boss.mode=usage.indexOf(Math.max(...usage))
 tell('REFLECTION ONLINE    /    '+['PULSE','SCATTER','LANCE'][boss.mode],2.6)
 }
 if(!mirror&&t>=nextBoss&&!boss){
 spawnEnemy(-TAU*.25,true);nextBoss=t+31;tell(debt?'CHRONO WARDEN   /   DEBT SPIKES':'WARDEN INBOUND')
 }
 spawn-=world
 if(spawn<=0&&foes.length<12&&!(mirror&&boss)){spawnEnemy(rnd()*TAU);spawn=Math.max(.6,2.45-t*.027)}
 for(let e of foes){
 e.phase-=world;e.hurt-=dt
 if(e.phase>0)continue
 let d=distance(p,e),a=bearing(e,p),s=e.large?54:68+Math.min(70,t)
 e.a=a
 if(mirror&&e.large){
 let rec=history[bossTick%5400]
 // Each committed hold in the training trace exposes the copied armor.
 let old=history[(bossTick+5340)%5400]
 e.open=distance(rec,old)<24
 let tx=1200-rec.x,ty=782-rec.y
 e.vx=clamp((tx-e.x)*6,-265,265);e.vy=clamp((ty-e.y)*6,-265,265)
 e.cd-=dt
 if((rec.shot||e.cd<-.65)&&e.cd<=0){
 // Preserve burst timing while reflecting the player's characteristic aim.
 shot(e,a,2,boss.mode);e.cd=[.21,.56,.59][boss.mode]
 if(rec.mode!==boss.mode)shot(e,rec.a+Math.PI,2,rec.mode)
 }
 bossTick++
 }else{
 let forward=d>255?1:d<135?-.62:.08
 e.vx=s*(cos(a)*forward-sin(a)*e.side*.59);e.vy=s*(sin(a)*forward+cos(a)*e.side*.59)
 e.cd-=world
 if(e.cd<=0&&world>0){
 if(e.large){
 for(let j=0;j<12;j++)shot(e,a+j*TAU/12,2)
 if(debt){owed=Math.min(4,owed+.8);paying=true}
 if(floor)broken(tile(p))
 }else shot(e,e.a,2)
 e.cd=e.large?2.2:1.6+rnd()*.86
 }
 }
 e.x+=e.vx*world;e.y+=e.vy*world;constrain(e,e.r)
 if(world>0&&distance(p,e)<e.r+12)hurt()
 }
 for(let i=bullets.length-1;i>=0;i--){
 let b=bullets[i],h=b.source===2?world:dt
 b.age+=h;b.x+=b.vx*h;b.y+=b.vy*h
 let remove=b.age>b.life||b.x<22||b.x>1178||b.y<96||b.y>686
 if(debt&&!remove&&blocks.some(q=>distance(q,b)<24+b.radius))remove=true
 if(!remove&&b.source!==0&&h&&distance(b,p)<12+b.radius){hurt();remove=true}
 if(!remove&&b.source!==2){
 for(let j=foes.length-1;j>=0;j--){
 let e=foes[j]
 if(e.phase<=0&&distance(b,e)<e.r+b.radius){
 e.hp-=b.power*(mirror&&e.open?2:1);e.hurt=.08;burst(b,b.col,4);remove=true
 if(e.hp<=0){foes.splice(j,1);kill(e)}
 break
 }
 }
 }
 if(remove)bullets.splice(i,1)
 }
 for(let i=particles.length-1;i>=0;i--){
 let q=particles[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt
 if(q.life<=0)particles.splice(i,1)
 }
 if(ticks%120===0)score+=10
 }
 // Bake the permanent hangar geometry and nebula once per mission.
 const plate=document.createElement('canvas')
 plate.width=1200;plate.height=720
 function backdrop(g){
 rect(g,0,0,1200,720,'#030719')
 glow(g,550,375,720,hue,.165)
 glow(g,960,240,540,'#6542ff',.17)
 glow(g,220,610,460,'#ff216a',.11)
 if(floor){
 for(let i=0;i<1060;i++){
 let x=rnd()*1200,y=rnd()*720
 rect(g,x,y,rnd()*2,rnd()*2,'#d0e1ff88')
 if(i%20===0)glow(g,x,y,11,cyan,.26)
 }
 return
 }
 for(let x=36;x<1180;x+=94)for(let y=102;y<675;y+=94){
 rect(g,x,y,92,92,'#050b1c66');rect(g,x,y,92,1,'#c0dcff17')
 for(let j=0;j<6;j++)rect(g,x+9+j*3,y+6,1,3,'#ffffff15')
 }
 for(let i=0;i<9600;i++)rect(g,rnd()*1200,rnd()*720,rnd()*3,1,'#7788bd0b')
 for(let j=0;j<2;j++)for(let i=0;i<11;i++){
 let x=30+104*i,y=j?675:88
 rect(g,x,y,102,15,'#344265');rect(g,x+1,y+1,100,11,'#0e1b31')
 rect(g,x+12,y+3,78,3,hue+'88')
 glow(g,x+51,y+5,37,hue,.12)
 }
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
 let x=j?1170:12,y=102+96*i
 rect(g,x,y,18,92,'#26315a');rect(g,x+2,y,14,89,'#0d1327')
 rect(g,x+6,y+9,5,69,hue+'aa')
 }
 if(debt){
 for(let r of [151,217,230,258])arc(g,600,391,r,hue+'46',2)
 for(let i=0;i<120;i++){
 let a=i*TAU/120,r=i%5===0?188:207
 line(g,600+cos(a)*r,391+sin(a)*r,600+cos(a)*216,391+sin(a)*216,hue+'88',i%5?1:4)
 }
 for(let i=1;i<=12;i++)label(g,i,600+sin(i*TAU/12)*174,391-cos(i*TAU/12)*174,hue+'77',18)
 }else if(echo){
 for(let i=0;i<3;i++){
 let x=386+i*214
 arc(g,x,391,134,hue+'42',4);arc(g,x,391,119,hue+'35')
 label(g,'0'+(i+1),x,392,hue+'1d',104)
 for(let sign of [-1,1]){
 line(g,x-103,391+sign*148,x+103,391+sign*148,hue+'50',1)
 label(g,'HELIX  /  REPLICATION LAB',x,391+sign*174,hue+'40',11)
 }
 }
 }else{
 for(let i=0;i<10;i++)poly(g,4,600,391,49+i*24,Math.PI/4,null,hue+'32',2)
 for(let y=124;y<674;y+=9)rect(g,599,y,2,5,hue+'66')
 label(g,'01',255,391,hue+'22',130);label(g,'02',945,391,red+'22',130)
 }
 }
 backdrop(plate.getContext('2d'))
 function unit(q,col,alpha=1,large=false,fire=false){
 let size=large?1.72:1
 c.save();c.globalAlpha*=alpha;c.translate(q.x,q.y);c.rotate(q.a);c.scale(size,size)
 glow(c,0,0,47,col,.39)
 poly(c,6,-1,3,20,0,'#020818')
 for(let side of [-1,1]){
 c.save();c.scale(1,side)
 rect(c,-14,5,21,9,'#121c36')
 rect(c,-13,7,17,6,col)
 rect(c,-10,7,12,2,white)
 rect(c,-19,7,4,5,col);line(c,-19,9,-25-5*sin(t*31),9,col+'88',3)
 c.restore()
 }
 poly(c,6,0,0,14,0,'#143052',col,2)
 rect(c,7,-5,20,10,'#344665');rect(c,13,-3,17,6,white);rect(c,17,-2,14,4,col)
 poly(c,8,-1,0,10,.38,col)
 poly(c,8,1,0,8,.38,'#030916')
 line(c,4,-5,4,5,white,3)
 if(fire){poly(c,4,32,0,8,0,white);glow(c,32,0,29,gold,.9)}
 c.restore()
 }
 function enemy(e){
 let col=e.hurt>0?white:red
 if(e.phase>0){
 arc(c,e.x,e.y,e.r+e.phase*43,red+'ab',2)
 for(let i=0;i<4;i++){
 let a=i*TAU/4+e.phase*4
 poly(c,3,e.x+cos(a)*e.r,e.y+sin(a)*e.r,6,a+Math.PI,red)
 }
 return
 }
 if(e.large&&mirror){
 let tint=e.open?gold:red
 for(let i=0;i<4;i++){
 let angle=t*1.8+i*TAU/4
 arc(c,e.x,e.y,49+sin(t*7)*3,tint,3,angle,angle+(e.open?.58:1.27))
 }
 if(e.open)label(c,'EXPOSED  ×2',e.x,e.y<172?e.y+66:e.y-61,gold,15)
 if(e.cd<.15){
 let a=e.a
 line(c,e.x,e.y,e.x+cos(a)*185,e.y+sin(a)*185,'#ff567878',2)
 }
 unit(e,e.hurt>0?white:tint,1,true)
 }
 else{
 c.save();c.translate(e.x,e.y);c.rotate(e.a)
 let r=e.r
 glow(c,0,0,r*2.7,col,.3)
 if(e.large){
 for(let i=0;i<8;i++){
 let a=clock*2+i*TAU/8
 poly(c,4,r*cos(a),r*sin(a),10,a,col,'#ffc785',2)
 }
 }
 for(let sign of [-1,1]){
 c.save();c.scale(1,sign)
 poly(c,3,-.23*r,.72*r,.62*r,.11,'#762742',col,2)
 line(c,-r,.85*r,-.2*r,.8*r,gold,2)
 c.restore()
 }
 poly(c,6,0,0,r,0,'#0b1225',col,2)
 poly(c,4,0,0,r*.7,0,'#90223c',red)
 poly(c,4,4,0,r*.38,0,col)
 rect(c,2,-2,r*.58,4,white)
 if(e.cd<.42){
 line(c,r,0,Math.min(450,distance(p,e)),0,red+'60',2)
 glow(c,r,0,26,red,.65)
 }
 c.restore()
 }
 if(e.hp<e.max)arc(c,e.x,e.y,e.r+6,col,3,-TAU/4,TAU*e.hp/e.max-TAU/4)
 }
 function draw(){
 c.save();c.drawImage(plate,0,0)
 let accent=paying?red:hue
 if(debt){
 for(let j=0;j<2;j++){
 let a=clock*(j?.11:1)-TAU*.25,r=j?99:145
 line(c,600,391,600+cos(a)*r,391+sin(a)*r,accent+'88',j?8:3)
 }
 for(let b of blocks){
 poly(c,4,b.x,b.y+6,33,TAU/8,'#060920')
 poly(c,4,b.x,b.y,33,TAU/8,'#293d63',accent,2)
 poly(c,4,b.x,b.y,26,TAU/8,'#10223b','#6982ac',2)
 poly(c,4,b.x,b.y,11,0,accent+'66',accent)
 }
 if(freeze||paying){
 rect(c,0,98,1200,589,accent+'21')
 for(let i=0;i<44;i++){
 let a=i*8.981+clock*.03,r=89+((i*117+clock*34)%530)
 poly(c,3,p.x+cos(a)*r,p.y+sin(a)*r,3+i%6,a,accent+'54')
 }
 arc(c,p.x,p.y,80+(t*125)%480,accent+'55',3)
 // A personal debt dial and a forecast of hostile fire on release.
 if(debt){
 let alarm=owed>3?gold:accent
 arc(c,p.x,p.y,40,'#050e22aa',6)
 arc(c,p.x,p.y,40,alarm,4,-TAU/4,TAU*(owed/4-.25))
 if(freeze){
 let horizon=.32*(2.1+owed*.48)
 for(let b of bullets){
 if(b.source!==2)continue
 let speed=Math.hypot(b.vx,b.vy),dx=b.vx/speed,dy=b.vy/speed
 let reach=Math.min(horizon,b.life-b.age)*speed
 for(let q of blocks){
 let rx=q.x-b.x,ry=q.y-b.y,along=rx*dx+ry*dy,side=rx*dy-ry*dx
 let disc=(24+b.radius)**2-side*side
 if(along>0&&disc>0)reach=Math.min(reach,along-Math.sqrt(disc))
 }
 let ahead=clamp((p.x-b.x)*dx+(p.y-b.y)*dy,0,Math.max(0,reach))
 let threat=Math.hypot(p.x-b.x-dx*ahead,p.y-b.y-dy*ahead)<12+b.radius
 let col=threat?gold:cyan
 for(let k=8+(t*42)%13;k<reach;k+=13){
 let X=b.x+k*dx,Y=b.y+k*dy
 if(X<22||X>1178||Y<96||Y>686)break
 line(c,X,Y,X+5*dx,Y+5*dy,col+'af',threat?3:1.5)
 }
 if(threat)arc(c,b.x,b.y,11+sin(t*13)*2,gold,2)
 }
 }
 }
 }
 }
 if(floor){
 let active=tile(p)
 for(let m of hex){
 if(!m.alive){
 if(m.heat>0)poly(c,6,m.x,m.y+22*(1-m.heat),32*m.heat,TAU/12,'#73365277',gold)
 continue
 }
 let col=m.heat>0?cyan:m===active?gold:hue+'88'
 poly(c,6,m.x,m.y+6,34,TAU/12,'#160e20','#753244')
 poly(c,6,m.x,m.y,33,TAU/12,m===active?'#804425':sin(t+m.phase)>.6?'#382037':'#2b1b33',col,1.6)
 poly(c,6,m.x,m.y,28,TAU/12,null,'#c7895937')
 rect(c,m.x-4,m.y-1,8,2,col)
 }
 for(let q of patches){
 glow(c,q.x,q.y,36,cyan,.66)
 poly(c,6,q.x,q.y,14,t*2,'#13374e',cyan,2)
 rect(c,q.x-8,q.y-2,16,4,white);rect(c,q.x-2,q.y-8,4,16,white)
 }
 if(air>0||ability<=0){
 let a=air>0?Math.atan2(p.vy,p.vx):Math.abs(I.x)+Math.abs(I.y)>.01?Math.atan2(I.y,I.x):p.a
 let d=air>0?air*440:440*.42
 let dest={x:p.x+d*cos(a),y:p.y+d*sin(a)}
 constrain(dest)
 let landing=tile(dest),ok=landing?.alive,col=ok?cyan:red
 for(let k=0;k<10;k++){
 let u=(k+(t*3)%1)/10
 let x=p.x+u*(dest.x-p.x),y=p.y+u*(dest.y-p.y)-Math.sin(u*Math.PI)*24
 if(distance(p,{x,y})>24)rect(c,x-1.5,y-1.5,3,3,col+'bc')
 }
 if(landing)poly(c,6,landing.x,landing.y,31,TAU/12,col+'15',col+'aa',2)
 arc(c,dest.x,dest.y,9+2*sin(t*9),col,2)
 if(!ok){
 line(c,dest.x-6,dest.y-6,dest.x+6,dest.y+6,col,3)
 line(c,dest.x-6,dest.y+6,dest.x+6,dest.y-6,col,3)
 }
 }
 if(fall>.08){
 arc(c,p.x,p.y,30,red,4,0,TAU*(1-fall/.63))
 label(c,ability<=0?'LEAP!':'MOVE!',p.x,p.y+(p.y<155?44:-44),white,14)
 }
 }
 if(echo){
 for(let j=0;j<3;j++){
 let x=386+214*j,active=plates[j],col=active===1?hue:active===2?'#ee82ff':'#b7cfff'
 let a=t*1.7+j
 arc(c,x,391,64,col+(active?'ac':'49'),2)
 for(let k=0;k<3;k++)arc(c,x,391,70,col+(active?'f2':'60'),3,a+k*TAU/3,a+k*TAU/3+.68)
 if(active)glow(c,x,391,89,col,.23)
 if(linked)arc(c,x,391,77,gold,4,-TAU/4,-TAU/4+charge*TAU)
 }
 if(history.length){
 let first=history[0],left=1800-history.length
 if(left<360){
 let r=25+left*.12
 arc(c,first.x,first.y,r,'#ee82ff',2)
 label(c,'REPLAY  '+(left/120).toFixed(1),first.x,first.y+32,'#ffc2fd',13)
 }
 }
 label(c,linked?'SYNC '+Math.floor(100*charge)+'%':ghosts.length+' LIVE',289,116,linked?gold:hue,13)
 }
 if(echo)for(let i=0;i<ghosts.length;i++){
 let g=ghosts[i],rec=g.current
 if(!rec)continue
 // Warn of recorded friendly fire roughly one fifth of a second before impact.
 for(let f=1;f<=24;f++){
 let future=g.data[(ticks-1+f)%1800]
 if(!future.shot)continue
 let X=future.x,Y=future.y,A=future.a
 line(c,X,Y,X+cos(A)*182,Y+sin(A)*182,'#ff72da60',1.5)
 arc(c,X,Y,7+f*.45,'#ffbde6a0',1)
 break
 }
 c.beginPath()
 for(let j=40;j>=0;j-=4){
 let last=g.data[Math.max(0,(ticks-1)%1800-j)]
 c.lineTo(last.x,last.y)
 }
 c.strokeStyle='#e969f96f';c.lineWidth=5;c.stroke()
 unit(rec,'#e969f9',.63,false,rec.shot)
 label(c,'E'+(i+1),rec.x,rec.y-29,'#ffb7ff',12)
 }
 if(mirror&&boss&&boss.phase<=0){
 // The holographic path shows the next second of learned motion.
 for(let j=0;j<=120;j+=8){
 let r=history[(bossTick+j)%5400]
 let X=clamp(1200-r.x,67,1133),Y=clamp(782-r.y,140,640)
 arc(c,X,Y,3,hue+'a0',2)
 }
 }
 for(let e of foes)enemy(e)
 for(let q of particles){
 c.globalAlpha=clamp(q.life*3,0,1)
 line(c,q.x,q.y,q.x-q.vx*.047,q.y-q.vy*.047,q.col,2.5)
 }
 c.globalAlpha=1
 for(let b of bullets){
 let len=b.source===2?.065:.03
 line(c,b.x,b.y,b.x-b.vx*len,b.y-b.vy*len,b.col+'99',b.radius)
 glow(c,b.x,b.y,4*b.radius,b.col,.64)
 poly(c,6,b.x,b.y,b.radius,t*9,white,b.col,2)
 }
 let height=air>0?sin(air/.42*Math.PI)*44:0
 if(height)poly(c,8,p.x,p.y,19,0,'#040916ad')
 unit({...p,y:p.y-height},cyan,p.inv>0?.66+.28*cos(t*30):1,false,flash>0)
 if(p.inv>0||dashDelay>0)arc(c,p.x,p.y,28,white+'bb',2)
 if(!I.mobile){
 arc(c,I.mx,I.my,10,white+'a2',1.5)
 for(let i=0;i<4;i++){
 let a=i*TAU/4;line(c,I.mx+cos(a)*6,I.my+sin(a)*6,I.mx+cos(a)*16,I.my+sin(a)*16,white,2)
 }
 }
 if(damage>0){
 c.globalAlpha=damage
 rect(c,0,56,1200,631,'#fc204568');c.globalAlpha=1
 }
 rect(c,0,55,1200,39,'#070c1cf5')
 label(c,'HULL',30,75,white,14,'left')
 for(let i=0;i<6;i++)rect(c,84+i*23,69,19,12,i<p.hp?(p.hp<=2?red:cyan):'#3e2946')
 let text=debt?(paying?'REPAYMENT  ×'+rate.toFixed(1):freeze?'TIME STOP':'DEBT')+'    '+owed.toFixed(2)+'s':
 echo?'NEXT ECHO  '+(15-(ticks%1800)/120).toFixed(1)+'s':
 floor?'TILES  '+hex.filter(h=>h.alive).length+' / '+hex.length:
 boss?'REFLECTION  '+boss.hp+' HP':'LEARNING  '+Math.floor(t/45*100)+'%'
 let bar=debt?owed/4:echo?(ticks%1800)/1800:floor?hex.filter(h=>h.alive).length/hex.length:boss?boss.hp/boss.max:t/45
 label(c,text,460,75,accent,15)
 rect(c,600,71,263,7,'#343051');rect(c,600,71,263*clamp(bar,0,1),7,accent)
 label(c,echo||floor?(floor?'LEAP  ':'DASH  ')+(ability>0?ability.toFixed(1)+'s':'READY'):debt?'KILLS  '+kills:'WEAPON   '+['PULSE','SCATTER','LANCE'][shotMode],1164,75,white,15,'right')
 if(mirror){
 let w=boss?boss.mode:usage.indexOf(Math.max(...usage))
 label(c,(boss?'COPY ':'AI ')+['PULSE','SCATTER','LANCE'][w],298,75,boss?red:hue,12)
 if(!boss&&ticks>2700&&ticks<5400){
 let still=distance(history[ticks-61],p)<24
 if(still)arc(c,p.x,p.y,35,gold,2,t*5,t*5+4.9)
 }
 }
 if(warnTime>0){
 c.globalAlpha=clamp(warnTime*3,0,1)
 rect(c,317,120,566,33,'#080b20da');label(c,warning,600,137,gold,17)
 }
 c.restore()
 }
 return {update,draw}
}
})();
