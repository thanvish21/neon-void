;(()=>{
const TAU=Math.PI*2,{sin,cos,atan2,hypot,min,max,abs,floor,random:R}=Math
function panel(w,h,fn){const a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'));return a}
function box(c,x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function disk(c,x,y,r,f){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=f;c.fill()}
function glow(c,x,y,r,col){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(c,x-r,y-r,2*r,2*r,g)}
function line(c,x,y,u,v,color,n=1){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=color;c.lineWidth=n;c.stroke()}
function label(c,s,x,y,col='#fff',n=15,a='center'){c.textAlign=a;c.textBaseline='middle';c.fillStyle=col;c.font='bold '+n+'px monospace';c.fillText(s,x,y)}
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y),wrap=a=>atan2(sin(a),cos(a)),bound=(v,a,b)=>max(a,min(v,b))
function bulkhead(i){return panel(256,256,c=>{
 const g=c.createLinearGradient(0,0,0,256)
 ;['#101821','#455466','#55616b','#28323b','#161d21'].forEach((s,k)=>g.addColorStop(k/4,s))
 box(c,0,0,256,256,g)
 for(let j=0;j<3200;j++)box(c,R()*256,R()*256,1+R()*4,R()*4,R()<.55?'#0e100f1a':'#e2f4fd0f')
 for(let j=0;j<180;j++)box(c,R()*256,R()*190,R()*4,R()*65,'#090e1515')
 for(let y of [4,12,31,179,184,229,246]){box(c,0,y,256,3,'#10141b');box(c,0,y+3,256,1,'#9cafaf')}
 for(let x of [0,128,252]){box(c,x,0,3,256,'#131c21');box(c,x+3,0,1,256,'#838b8d');for(let y of [44,161,217])disk(c,x+9,y,2,'#0b1117')}
 if(i===1){box(c,18,62,99,75,'#141c26');for(let y=66;y<136;y+=7)box(c,22,y,91,2,'#3b4a53');label(c,'B–07',190,111,'#a9babc',30)}
 if(i===2){for(let x=15;x<120;x+=18){box(c,x,0,13,256,'#101a23');box(c,x+2,0,6,256,'#465260');box(c,x+3,0,2,256,'#6c7477')}for(let y of [50,180])box(c,10,y,123,12,'#20292e');label(c,'!!',196,122,'#fc6746',35)}
 box(c,0,189,256,20,i===3?'#7b2f25':'#233f50')
 if(i===3){label(c,'QUARANTINE',128,108,'#f3eecc',32);for(let x=0;x<256;x+=23)line(c,x,208,x+12,190,'#181e22',12)}
 for(let x of [7,239]){box(c,x,224,10,4,'#95e9ff');glow(c,x+5,225,18,'#44c8ff8f')}
 if(i){const f=i===3?'#ff3022':'#75deff';glow(c,128,33,110,f+'88');box(c,62,19,132,10,'#191f24');box(c,66,22,124,4,i===3?'#ff8e75':'#eefaff')}
})}
games[4]=()=>{
 hint('W/S move · A/D turn · Hold Space for rear mirror · Collect 3 cyan fuses, then reach the green exit')
 const map=['#############','#...........#','#.###.#.###.#','#...#...#...#','###.#.#.#.#.#','#...#.#...#.#','#.#...###.#.#','#.#.#.....#.#','#...#.###...#','#.#...#...#.#','#.###.#.###.#','#...........#','#############'].map(s=>[...s])
 const walls=[0,1,2,3].map(bulkhead),p={x:1.5,y:1.5},obj=(x,y,type)=>({x:x+.5,y:y+.5,type})
 let a=0,bob=0,flash=0,notice=4,msg='KEEP THE WRAITH IN SIGHT',seen=false,rear=false
 const loot=[obj(5,1,0),obj(11,7,0),obj(1,11,0)],e=obj(9,11,1),exit=obj(11,11,2)
 const ray=(dx,dy)=>{
 let x=floor(p.x),y=floor(p.y),sx=dx<0?-1:1,sy=dy<0?-1:1,ix=1/Math.max(1e-8,abs(dx)),iy=1/Math.max(1e-8,abs(dy)),u=ix*(dx<0?p.x-x:x+1-p.x),v=iy*(dy<0?p.y-y:y+1-p.y),d,side
 do{side=u<v;if(side){x+=sx;d=u;u+=ix}else{y+=sy;d=v;v+=iy}}while(map[y][x]==='.')
 let f=side?p.y+d*dy:p.x+d*dx
 return [d,f-floor(f),side,(x*13+y*29+floor(x*y/4))%4]
 }
 const visible=(o,angle)=>abs(wrap(atan2(o.y-p.y,o.x-p.x)-angle))<.79&&ray(o.x-p.x,o.y-p.y)[0]>1
 let goal=null,velocity=0
 function chase(){
 if(floor(e.x)===floor(p.x)&&floor(e.y)===floor(p.y))return p
 let queue=[[floor(p.x),floor(p.y)]],used=new Set([queue[0].join()]),x=floor(e.x),y=floor(e.y)
 for(let [u,v] of queue){
 if(abs(x-u)+abs(y-v)===1)return{x:u+.5,y:v+.5}
 for(let [i,j] of [[1,0],[-1,0],[0,-1],[0,1]]){
 let X=u+i,Y=v+j,key=X+','+Y;if(map[Y][X]==='.'&&!used.has(key)){queue.push([X,Y]);used.add(key)}
 }
 }
 return p
 }
 function update(dt){
 notice-=dt;flash=max(0,flash-dt*2)
 a+=I.x*dt*2.35
 velocity+=(-I.y*2.6-velocity)*(1-Math.exp(-dt*14))
 let dx=velocity*dt*cos(a),dy=velocity*dt*sin(a),x=p.x,y=p.y
 function free(x,y){for(let i of [-.18,.18])for(let j of [-.18,.18])if(map[floor(y+j)][floor(x+i)]==='#')return false;return true}
 if(free(x+dx,y))p.x+=dx
 if(free(p.x,y+dy))p.y+=dy
 bob+=hypot(p.x-x,p.y-y)*5
 rear=I.alt||I.fire;seen=visible(e,a)||rear&&visible(e,a+Math.PI)
 if(!seen&&t>3){
 if(!goal||goal===p||dist(e,goal)<.025||floor(e.x)===floor(p.x)&&floor(e.y)===floor(p.y))goal=chase()
 let k=min(1,dt*(.83+(3-loot.length)*.16)/max(.001,dist(e,goal)))
 e.x+=(goal.x-e.x)*k;e.y+=(goal.y-e.y)*k
 }
 if(dist(e,p)<.45){fx('boom');end('The wraith caught you');return}
 let i=loot.findIndex(o=>dist(o,p)<.55)
 if(i>=0){
 loot.splice(i,1);fx('pickup');flash=1;score+=300;notice=2.4
 let doors=[obj(11,1,2),obj(1,11,2),obj(11,11,2),obj(1,1,2)].filter(o=>!visible(o,a)&&!(rear&&visible(o,a+Math.PI))&&dist(o,p)>4&&!loot.some(q=>dist(q,o)<.9))
 // Unobserved service doors slide open as fuses are restored.
 for(let [u,v] of [[2,4],[4,5],[6,8],[10,5],[8,3],[4,9]]){
 let door=obj(u,v,0),angle=abs(wrap(atan2(door.y-p.y,door.x-p.x)-a))
 if(map[v][u]==='#'&&angle>1.1&&(!rear||angle<2.04)){map[v][u]='.';break}
 }
 if(doors.length)Object.assign(exit,doors[floor(R()*doors.length)])
 msg=loot.length?'FUSE SECURED  /  EXIT SHIFTED':'EXIT OPEN  /  FOLLOW GREEN'
 }
 if(!loot.length&&dist(exit,p)<.57){score+=max(50,floor(2000-t*8));end('Escaped the quarantine',true)}
 }
 const monster=panel(180,300,g=>{
 glow(g,90,118,90,'#ff220033')
 for(let j=-6;j<=6;j++)line(g,90+4*j,75,90+7*j,257+R()*42,'#010307',9)
 for(let s of [-1,1]){
 line(g,90,63,90+54*s,110,'#030409',18);line(g,90+54*s,110,90+72*s,211,'#030409',10)
 for(let j=0;j<5;j++)line(g,90+72*s,206,90+(69+j*3)*s,226+R()*20,'#010307',2)
 }
 disk(g,90,39,25,'#010206');disk(g,90,70,29,'#010206')
 for(let i of [80,100]){glow(g,i,39,18,'#ff2500');disk(g,i,39,3,'#ffe6cc')}
 })
 function view(ang,H,F,hor,res){
 c.save();c.beginPath();c.rect(0,0,1200,H);c.clip()
 const g=c.createLinearGradient(0,0,0,H)
 ;['#17222a','#02050a','#070e16','#233645'].forEach((f,i)=>g.addColorStop([0,.46,.54,1][i],f));box(c,0,0,1200,H,g)
 const X=cos(ang),Y=sin(ang)
 for(let axis=0;axis<2;axis++)for(let k=1;k<12;k++){
 let u=axis?k-p.y:k-p.x
 let point=(d)=>600+F*(u/d-(axis?Y:X))/(axis?X||.001:-Y||.001)
 if(abs(axis?X:Y)>.002)line(c,point(.4),hor+F*1.25,point(10),hor+F*.05,'#7495b330',2)
 }
 let shade=.98-.03*sin(45*t)-(sin(t*1.83)>.987?.27:0)
 c.imageSmoothingEnabled=false
 for(let i=0;i<1200;i+=res){
 let r=(i-600)/F,[d,u,side,id]=ray(X-Y*r,Y+X*r),h=F/d
 c.globalAlpha=shade*(side?.98:.8)*Math.exp(-d*.24)
 c.drawImage(walls[id],floor(u*255),0,1,256,i,hor-h*.5,res+.1,h)
 c.globalAlpha*=.19;c.drawImage(walls[id],floor(u*255),0,1,256,i,hor+h*.5,res,h*.44)
 }
 c.globalAlpha=1
 for(let o of [...loot,e,exit].sort((m,n)=>dist(n,p)-dist(m,p))){
 if(!visible(o,ang)||dist(o,p)<.42)continue
 let s=o.x-p.x,q=o.y-p.y,h=F/max(.18,s*X+q*Y),x=600+h*(q*X-s*Y),y=hor+sin(t*3)*h*.035
 if(o===e)c.drawImage(monster,x-h*.285,y-h*.46,h*.57,h*.96)
 else{
 let col=o===exit?loot.length?'#ff754e':'#52ff92':'#49faff'
 glow(c,x,y,h*.51,col+'77')
 if(o===exit){box(c,x-h*.26,hor-h*.41,h*.52,h*.91,col);box(c,x-h*.24,hor-h*.39,h*.48,h*.89,'#0d1622');label(c,loot.length?'SEALED':'EXIT',x,hor,col,h*.09)}
 else{box(c,x-h*.057,y-h*.14,h*.114,h*.28,col);box(c,x-h*.021,y-h*.11,h*.042,h*.22,'#fff');for(let i of [-1,1])box(c,x-h*.08,y+i*h*.13,h*.16,h*.035,'#14323e')}
 }}
 let dark=c.createRadialGradient(600,hor,70,600,hor,675);dark.addColorStop(0,'#06090c00');dark.addColorStop(1,'#030207db');box(c,0,0,1200,H,dark)
 c.restore()
 }
 // Suspended dust catches the lamp. Rotate flecks with camera heading.
 const mote=Array.from({length:110},()=>[R()*TAU,R(),R()])
 function draw(){
 const danger=max(0,1-dist(e,p)/4)
 view(a,720,580,376+sin(bob)*5+danger*3*sin(39*t),2)
 for(let [angle,height,z] of mote){
 let da=wrap(angle-a+.035*sin(t+height*40))
 if(abs(da)>.8)continue
 let u=600+580*Math.tan(da),v=720*((height+t*.012*(1+z))%1)
 let k=max(0,1-hypot(u-600,v-376)/540)
 disk(c,u,v,.5+z*1.55,'rgba(210,240,255,'+k*z*.42+')')
 }
 if(rear){
 box(c,408,71,384,134,'#a2e1fb');c.save();c.translate(790,73);c.scale(-380/1200,.318);view(a+Math.PI,408,580,204,4);c.restore();label(c,'REAR FEED',600,219,'#b5e9ef',13)
 }
 for(let i=0;i<720;i+=4)box(c,0,i,1200,1,'#0000001c')
 if(danger)box(c,0,0,1200,720,'rgba(235,0,14,'+danger*(.09+.05*sin(10*t))+')')
 if(flash)box(c,0,0,1200,720,'rgba(40,240,240,'+.18*flash+')')
 c.save();c.translate(22,76);box(c,-7,-7,183,183,'#040813ce')
 map.forEach((row,j)=>row.forEach((s,i)=>{if(s==='#')box(c,i*13,j*13,13,13,'#324551')}))
 for(let o of [...loot,e,exit]){
 let f=o===e?'#ff4326':o===exit?loot.length?'#ff955d':'#4cff96':'#2bffff'
 glow(c,o.x*13,o.y*13,10+sin(5*t)*3,f+'99')
 disk(c,o.x*13,o.y*13,4,f)
 }
 c.translate(p.x*13,p.y*13);c.rotate(a);c.beginPath();c.moveTo(0,0);c.arc(0,0,37,-.79,.79);c.fillStyle='#ffffff33';c.fill();disk(c,0,0,4,'white');line(c,0,0,11,0,'white',3);c.restore()
 label(c,'FUSES   '+(3-loot.length)+' / 3',32,274,'#74f4ff',18,'left')
 label(c,seen?'●  WRAITH LOCKED':'◌  UNOBSERVED',1164,94,seen?'#7dffdf':'#ff745f',16,'right')
 if(danger>0&&!seen){
 // Warn which side the pursuer is on, including behind the player.
 let side=wrap(atan2(e.y-p.y,e.x-p.x)-a)
 let blink=.5+.5*sin(13*t)
 c.save();c.translate(600,376);c.rotate(side)
 c.beginPath();c.arc(0,0,102,-Math.PI*.5-Math.PI*.12*danger,-Math.PI*.5+Math.PI*.12*danger)
 c.strokeStyle='rgba(255,67,37,'+danger*(.45+.54*blink)+')';c.lineWidth=5;c.stroke()
 c.restore()
 }
 if(danger>.24&&!seen&&abs(wrap(atan2(e.y-p.y,e.x-p.x)-a))>Math.PI-.79)
 label(c,I.mobile?'HOLD ACT  /  REAR VIEW':'HOLD SPACE  /  REAR VIEW',600,618,'#ffac78',21)
 else if(notice>0)label(c,msg,600,618,'#eeffff',21)
 disk(c,600,376,2,'white')
 }
 return {update,draw}
}
games[8]=()=>{
 hint('Move in shadow · Tap a lamp to jam it within 280px · Space shadow dash · Take 3 drives to EAST extraction')
 let p={x:83,y:356},vx=0,vy=0,shade=100,hack=0,dash=0,drag=0,ping=0,notice=4,msg='STEAL THREE DRIVES BEFORE DAWN',hurt=0,beam=null,trail=[]
 const buildings=[[116,132,172,95],[125,438,151,161],[358,230,90,140],[336,507,177,88],[521,145,130,80],[580,401,90,113],[737,219,139,97],[764,482,125,141],[980,143,119,102],[953,390,156,125]]
 const lamps=[[212,310],[362,157],[431,433],[629,316],[637,603],[837,391],[919,179],[1022,580],[1072,302]].map(([x,y],i)=>({x,y,r:i%2?132:144,off:0}))
 const guards=[[315,285,0,141],[691,329,0,173],[905,343,0,186],[534,377,125,0]].map(([x,y,a,b],i)=>({x,y,X:x,Y:y,a,b,r:181,dir:i}))
 const chips=[{x:312,y:116},{x:551,y:595},{x:935,y:275}],exit={x:1140,y:350}
 const van=[300,407,100,47],walls=[...buildings,van]
 const inside=(x,y,[a,b,w,h],m=0)=>x>=a-m&&y>=b-m&&x<=a+w+m&&y<=b+h+m
 // Slab clipping keeps the visible light polygon and exposure test in agreement.
 function cast(o,dx,dy,r){
 let d=r,ax=1/(dx||1e-9),ay=1/(dy||1e-9)
 for(let k=0;k<walls.length;k++){
 let [x,y,w,h]=walls[k],u=(x-o.x)*ax,v=(y-o.y)*ay,b=u+w*ax,f=v+h*ay
 const near=max(min(u,b),min(v,f)),far=min(max(u,b),max(v,f))
 if(far>0&&near>=0&&near<far&&near<d)d=near
 }
 return d
 }
 function lit(o,x,y){
 if(o.off>0)return false
 const u=x-o.x,v=y-o.y,d=hypot(u,v)
 return d<o.r&&(!('dir'in o)||abs(wrap(atan2(v,u)-o.dir))<.47)&&cast(o,u,v,1)===1
 }
 let dawn=-100,hidden=false,spotted=false,bright=false
 const say=s=>{msg=s;notice=1.6}
 function update(dt){
 dash-=dt;hack-=dt;drag-=dt;ping-=dt;hurt-=dt;notice-=dt
 dawn=max(-60,(t-25)*14)
 van[0]=((t*77+150)%1550)-160
 guards.forEach((g,i)=>{
 let f=t*(.64+i*.034)+i*1.6;g.x=g.X+g.a*sin(f);g.y=g.Y+g.b*sin(f);g.dir=atan2(g.b,g.a)+Math.PI*(.5-.5*Math.tanh(6*cos(f)))+.24*sin(i+t*2)
 })
 for(let l of lamps)l.off-=dt
 if(I.tap){
 let lamp=lamps.reduce((a,b)=>hypot(I.mx-a.x,I.my-a.y)<hypot(I.mx-b.x,I.my-b.y)?a:b)
 if(hypot(I.mx-lamp.x,I.my-lamp.y)>49)lamp=lamps.reduce((a,b)=>dist(a,p)<dist(b,p)?a:b)
 if(hack>0)say('JAMMER RECHARGING')
 else if(dist(lamp,p)>280)say('LAMP OUT OF RANGE')
 else{lamp.off=7;hack=3;ping=.34;beam=lamp;fx('shoot');say('LIGHT JAMMED  /  7s')}
 }
 if(I.press&&dash<=0){
 let dx=I.x,dy=I.y
 if(!dx&&!dy){dx=I.mx-p.x;dy=I.my-p.y}
 let f=740/max(.001,hypot(dx,dy));vx=dx*f;vy=dy*f;drag=.19;dash=2.2;fx('shoot')
 }
 if(drag<=0){let k=1-Math.exp(-17*dt);vx+=(I.x*182-vx)*k;vy+=(I.y*182-vy)*k}
 function clear(x,y){return !buildings.some(r=>inside(x,y,r,10))}
 let x=bound(p.x+vx*dt,18,1182),y=bound(p.y+vy*dt,106,666)
 if(clear(x,p.y))p.x=x
 if(clear(p.x,y))p.y=y
 hidden=inside(p.x,p.y,van)
 if(hidden&&!I.x&&!I.y&&clear(p.x+77*dt,p.y))p.x=min(1182,p.x+77*dt)
 if(!trail.length||dist(p,trail[0])>4)trail.unshift({...p,life:1})
 trail=trail.filter(q=>(q.life-=dt*3.7)>0)
 spotted=guards.some(g=>lit(g,p.x,p.y))
 bright=lamps.some(l=>lit(l,p.x,p.y))
 if(p.x<dawn||drag<=0&&!hidden&&(spotted||bright)){
 shade-=dt*(p.x<dawn?115:spotted?98:54)
 if(hurt<=0){fx('hit');hurt=.52}
 }else shade=min(100,shade+dt*16)
 if(shade<=0){end(p.x<dawn?'Dawn overtook the city':'Exposed to the light');return}
 let j=chips.findIndex(q=>dist(q,p)<25)
 if(j>=0){fx('pickup');chips.splice(j,1);score+=500;shade=min(100,shade+26);say(chips.length?'DRIVE SECURED':'GO EAST  /  EXIT UNLOCKED')}
 if(dist(p,exit)<32&&!chips.length){score+=floor(max(0,110-t)*12);end('Clean extraction',true)}
 }
 function ring(x,y,r,amount,col,width=2){
 c.beginPath();c.arc(x,y,r,-Math.PI/2,TAU*amount-Math.PI/2);c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 const ground=panel(1200,720,g=>{
 box(g,0,0,1200,720,'#090f21')
 for(let i=0;i<1200;i+=35)line(g,i,0,i,720,'#161e31')
 for(let j=0;j<720;j+=35)line(g,0,j,1200,j,'#131b2d')
 for(let x of [315,700,922]){box(g,x-22,0,44,720,'#141727');for(let y=0;y<720;y+=35)box(g,x,y,2,18,'#454259')}
 box(g,0,398,1200,68,'#131628');for(let x=0;x<1200;x+=43)box(g,x,430,24,2,'#444254')
 for(let x of [290,676,910])for(let j=405;j<465;j+=9)box(g,x,j,39,4,'#303044')
 for(let n=0;n<4200;n++)box(g,R()*1200,R()*720,1+R()*10,1,R()<.6?'#0507156b':'#759ee419')
 buildings.forEach(([x,y,w,h],i)=>{
 let col=i%2?'#ff2790':'#23bddd'
 glow(g,x+w/2,y+h,w,col+'44');for(let n=0;n<85;n++)box(g,x+R()*w,y+h+R()*58,R()*14,1,col+'39')
 })
 })
 const roof=panel(1200,720,g=>{
 buildings.forEach(([x,y,w,h],i)=>{
 let col=i%2?'#ff2790':'#23bddd'
 box(g,x,y,w,h,'#03050f');box(g,x,y,w,h-17,'#44516b');box(g,x+2,y+2,w-4,h-21,'#161b30')
 box(g,x+8,y+9,w-16,h-34,'#20273b')
 for(let j=x+10;j<x+w-15;j+=13)box(g,j,y+h-12,8,6,R()>.32?col:'#302842')
 box(g,x+3,y+3,w-6,2,col);box(g,x+w-37,y+11,26,24,'#475266')
 for(let n=0;n<4;n++)box(g,x+w-34,y+14+n*5,20,3,'#202335')
 if(h>90)label(g,['KAI','DUSK','AX–0','VOID'][i%4],x+w*.45,y+h*.51,col,w*.13)
 })
 })
 function light(o,guard){
 const col=guard?'#ff3956':'#ffb451'
 if(guard||o.off<=0){
 c.save();c.beginPath();c.moveTo(o.x,o.y)
 let steps=guard?48:108
 for(let k=0;k<=steps;k++){
 let a=guard?o.dir-.47+.94*k/steps:TAU*k/steps,u=cos(a),v=sin(a),d=cast(o,u,v,o.r)
 c.lineTo(o.x+u*d,o.y+v*d)
 }
 c.closePath();c.strokeStyle=col+'80';c.lineWidth=1;c.stroke()
 let f=c.createRadialGradient(o.x,o.y,0,o.x,o.y,o.r)
 f.addColorStop(0,col+'db');f.addColorStop(1,col+'22');c.fillStyle=f;c.fill();c.restore()
 }
 if(guard){
 disk(c,o.x,o.y,12,'#111221');disk(c,o.x,o.y,7,col);line(c,o.x,o.y,o.x+15*cos(o.dir),o.y+15*sin(o.dir),'#fff',4)
 }else{
 disk(c,o.x,o.y,13,'#100c1b');disk(c,o.x,o.y,8,o.off>0?'#272d46':'#fff5ae')
 if(o.off>0)label(c,Math.ceil(o.off),o.x,o.y,'#84f7ff',13)
 else if(dist(o,p)<280&&hack<=0){c.beginPath();c.arc(o.x,o.y,17+sin(5*t),0,TAU);c.strokeStyle='#b9fff7';c.lineWidth=1;c.stroke()}
 }
 }
 function draw(){
 c.drawImage(ground,0,0)
 for(let l of lamps)light(l,false)
 for(let g of guards)light(g,true)
 c.drawImage(roof,0,0)
 let [x,y,w,h]=van
 box(c,x,y,w,h,'#080b16');box(c,x+4,y+2,w-10,h-4,'#39495c');box(c,x+w-25,y+6,16,h-12,'#0e1423');box(c,x+11,y+7,56,h-14,'#232e46');label(c,'COVER',x+40,y+23,'#9ad4f1',11)
 for(let k of [8,37]){box(c,x,y+k,4,5,'#ff2956');box(c,x+w-4,y+k,4,5,'#ecffff');glow(c,x+w,y+k,22,'#21aaff86')}
 let col=chips.length?'#ac8ed1':'#54ffbc'
 glow(c,exit.x,exit.y,61,col+'77');label(c,'EXIT',exit.x,exit.y,col,19)
 for(let i of [-1,1])line(c,exit.x-25,exit.y+i*21,exit.x+25,exit.y+i*21,col,3)
 for(let q of chips){
 glow(c,q.x,q.y,42,'#29e4ffaa');c.save();c.translate(q.x,q.y+sin(4*t)*3);c.rotate(Math.PI/4);box(c,-10,-10,20,20,'#aaffff');box(c,-6,-6,12,12,'#01698f');c.restore()
 }
 for(let q of trail)disk(c,q.x,q.y,10*q.life,'#5f74eb88')
 if(ping>0&&beam)line(c,p.x,p.y,beam.x,beam.y,'#ecffff',ping*9)
 glow(c,p.x,p.y,35,hidden?'#9dfcffaa':bright||spotted?'#ff2389ff':'#6c60ffbb')
 disk(c,p.x,p.y,13,'#ebffff');disk(c,p.x,p.y,11,'#08061c');box(c,p.x-6,p.y-3,12,4,'#9bffff')
 let danger=p.x<dawn||(!hidden&&drag<=0&&(bright||spotted))
 if(hidden)label(c,'HIDDEN',p.x,p.y-26,'#a9ffff',13)
 if(danger){
 const col=spotted?'#ff4e74':'#ffcb65'
 for(let g of guards)if(lit(g,p.x,p.y)){
 line(c,p.x,p.y,g.x,g.y,'#ff455bbb',1.5)
 disk(c,g.x,g.y-21,9,'#eb2644');label(c,'!',g.x,g.y-21,'#ffffff',15)
 }
 const ty=p.y<135?p.y+29:p.y-30
 box(c,p.x-40,ty-10,80,20,'#100b1ee6')
 label(c,p.x<dawn?'DAWN':spotted?'SPOTTED':'EXPOSED',p.x,ty,col,13)
 ring(p.x,p.y,23+sin(t*11)*3,1,col+'99')
 }
 if(shade<100)ring(p.x,p.y,17,max(0,shade)/100,danger?'#ff5578':'#65fbff',3)
 if(ping>0&&beam)ring(beam.x,beam.y,20+(.34-ping)*267,1,'#96ffffad',ping*10)
 for(let g of lamps)if(g.off>0)ring(g.x,g.y,15,g.off/7,'#86fbff',2)
 if(!chips.length)for(let n=0;n<3;n++){
 let ax=exit.x-85+n*14+(t*30)%14
 for(let side of [-1,1])line(c,ax,exit.y+side*8,ax+7,exit.y,'#54ffbc',3)
 }
 for(let j=0;j<180;j++){
 let i=(j*73.47+1200-t*110%1200)%1200,y=(j*167.4+t*553)%720
 line(c,i,y,i-4,y+17,'#91c3ff35')
 }
 if(dawn>0){let f=c.createLinearGradient(dawn-80,0,dawn+42,0);f.addColorStop(0,'#ff775381');f.addColorStop(.65,'#ffdb8ff7');f.addColorStop(1,'#ffc15100');box(c,0,0,dawn+42,720,f)}
 box(c,0,56,1200,36,'#050918e6')
 label(c,'SHADE',20,75,'#b4dbff',14,'left');box(c,80,71,154,7,'#32374e');box(c,80,71,1.54*max(0,shade),7,shade<35?'#ff4977':'#66ffee')
 label(c,'DRIVES '+(3-chips.length)+'/3',343,75,'#88ffef')
 label(c,'DASH '+(dash>0?dash.toFixed(1):'READY')+'    JAM '+(hack>0?hack.toFixed(1):'READY'),662,75)
 label(c,t<25?'DAWN  '+Math.ceil(25-t)+'s':'DAYLIGHT  '+Math.ceil(max(0,1200-dawn)/14)+'s',1165,75,'#ffb980',16,'right')
 if(notice>0){box(c,381,632,438,38,'#040612eb');label(c,msg,600,651,'#baffff',17)}
 }
 return {update,draw}
}
})();
