games[5]=()=>{
 const lap=900,span=450,road=Array(span),hues=['#63fafa','#ffc572','#e28aff']
 let x=0,v=0,y=0,vy=0,z=0,speed=23,pen=0,ink=83,front=24,notice='HOLD TO DRAW',ttl=3,laps=0,fall=0,bounce=0,lean=0,auto=false
 // Jump pads persist in lap space. A pad can trigger only once per lap.
 const ramps=new Map()
 const city=Array.from({length:110},(_,j)=>({x:(j%2?1:-1)*rand(21,66),z:j*2.3,h:rand(-15,18),w:rand(3,8),color:Math.random()<.5?'#489fff':'#ea69ff'}))
 const gates=Array.from({length:12},(_,j)=>({z:68+j*72,x:9*Math.sin(j*2.2),wall:j%3!==0,seen:-1}))
 for(let i=0;i<=front;i++)road[i]=0
 hint('Hold click and move to draw • A / D draw left or right • W draws straight • Space builds jump pads • Pads replay next lap')
 function say(a){notice=a;ttl=1.2}
 function path(i){return road[(i%span+span)%span]}
 function update(dt){
 ttl-=dt;bounce=Math.max(0,bounce-dt)
 if(fall){fall+=dt;y-=dt*27*fall;if(fall>.85)end('Lost to the void on lap '+(laps+1));return}
 speed=23+z*.006
 z+=speed*dt
 if(z>=lap*(laps+1)){
 laps++;if(laps===3){end('All three circuits complete.',true);return}
 ink=Math.min(100,ink+45);say('LAP '+(laps+1)+'  /  ROAD RECALLED')
 }
 let i=Math.floor(z/2),paint=I.fire||I.tap||Math.abs(I.x)+Math.abs(I.y)>.05
 const pad=ramps.get(i%span)
 if(y<=0&&pad&&pad.lap!==laps){
 pad.lap=laps;vy=12.8;fx('shoot');say('RAMP REPLAY')
 }else if(I.press&&y<=0&&ink>=5){
 ramps.set(i%span,{lap:laps});ink-=5;vy=12.8;fx('shoot');say('RAMP SAVED')
 }
 if(paint){
 if(I.fire||I.tap)pen=clamp((I.mx-600)/29,-15,15)
 else pen=clamp(pen+I.x*20*dt,-15,15)
 }else if(laps&&path(i+18)!=null)pen=path(i+18)
 front=Math.max(i+2,front)
 let limit=i+23
 if(laps&&paint&&!auto)front=i+5
 auto=paint
 if(laps&&!paint)front=limit
 while(paint&&ink>.5&&front<limit){
 let prev=path(front)??x,idx=(front+1)%span
 let val=prev+clamp(pen-prev,-.72,.72)
 let cost=road[idx]==null?.31:Math.abs(val-road[idx])*.016
 ink=Math.max(0,ink-cost);road[idx]=val;front++
 }
 // The steering servo anticipates bends and damps lateral slip.
 let target=path(i+2)??path(i)??x
 v+=((target-x)*95-v*16)*dt;x+=v*dt;lean+=(-.018*v-lean)*(1-Math.exp(-dt*8))
 vy-=31*dt;y+=vy*dt
 if(y<=0){
 if(vy< -5)bounce=.24
 y=vy=0
 if(path(i)==null||Math.abs(x-path(i))>3.35){fall=.01;fx('boom');return}
 }
 for(let gate of gates){
 if(gate.seen===laps||Math.abs(z%lap-gate.z)>1.5)continue
 gate.seen=laps
 let gap=Math.abs(gate.x-x)
 if(gate.wall&&gap<3&&y<1.7){fall=.01;fx('boom');return}
 if(!gate.wall&&gap<3.8){ink=Math.min(100,ink+21);score+=200;say('INK  +21');fx('pickup')}
 }
 score+=dt*speed;ink=Math.min(100,ink+dt*(paint?.8:2.3))
 }
 function draw(){
 c.save()
 let hue=hues[Math.min(laps,2)],cam=x*.72,H=214+bounce*18
 const P=(X,Y,Z)=>{let k=670/(Z+13);return [600+(X-cam)*k,H+(5.9-Y)*k,k]}
 rect(0,0,1200,720,gradient(0,56,0,715,'#070b2a','#ac4b94','#242563','#070e21'))
 glow(600,H,267,'#ffa78e99');circle(600,H-24,105,gradient(0,80,0,270,'#fff9bb','#ff527c'))
 for(let i=0;i<9;i++)rect(490,H-24+i*11,220,1+i*.6,'#984579')
 for(let j=0;j<80;j++){let k=(j*91)%1210,h=25+(j*133)%98;rect(k,H+105-h,27,h+400,'#302252');rect(k,H+105-h,2,h,'#df76bb')}
 let skyline=city.map(b=>({...b,d:(b.z-z%253+253)%253})).sort((a,b)=>b.d-a.d)
 for(let b of skyline){
 let [X,Y,k]=P(b.x,b.h,b.d),w=b.w*k
 if(X+w<0||X-w>1200||Y>700)continue
 c.globalAlpha=clamp(1.24-b.d/260,.35,1)
 rect(X-w*.5,Y,w,720,'#090e27');rect(X-w*.5,Y,w*.37,720,'#222255')
 rect(X-w*.51,Y,w,2,b.color);rect(X-w*.46,Y,2,550,b.color)
 for(let q=1;q<24;q++){if(q%4)rect(X-w*.06,Y+q*k,w*.47,k*.24,q%5===1?b.color:'#404273')}
 c.globalAlpha=1
 }
 for(let j=Math.floor(z/2)+88;j>=Math.floor(z/2)-5;j--){
 let X=path(j),X2=path(j+1),D=j*2-z
 if(X==null||X2==null||D< -11.9)continue
 let [a,b,k]=P(X,0,D),[d,e,l]=P(X2,0,D+2)
 let w=k*3.55,W=l*3.55
 poly([a-w,b,a+w,b,d+W,e,d-W,e],j%2?'#18254b':'#162346')
 line(a-w,b,a+w,b,hue+'47',1)
 for(let s of [-1,1]){line(a+w*s,b,d+W*s,e,hue,k*.1);line(a+w*s*.92,b,d+W*s*.92,e,'#f2ffff',k*.027)}
 if(j%4===0)line(a,b,d,e,'#dfffff',k*.09)
 if(!laps&&front-j<=4&&front>j){
 let alpha=1-(front-j)*.19
 c.globalAlpha=alpha;poly([a-w,b,a+w,b,d+W,e,d-W,e],hue);c.globalAlpha=1
 line(a-w,b,a+w,b,'#ffffff',1.8)
 }
 if(ramps.has((j+span)%span)){
 let top=e-1.2*l
 poly([a-w,b,a+w,b,d+W,top,d-W,top],'#234271')
 for(let n=0;n<3;n++){
 let f=n*.32,mid=a+(d-a)*f,dy=b+(top-b)*f,q=w+(W-w)*f
 for(let side of [-1,1])line(mid+q*side*.72,dy,mid,dy-(b-top)*.18,'#f8ff81',Math.max(2,k*.1))
 }
 line(d-W,top,d+W,top,'#fcffcb',3)
 }
 }
 // Draw distant gates first so they cannot obscure closer ones.
 for(let n=11;n>=0;n--){
 let g=gates[(Math.max(0,Math.ceil((z%lap-68)/72))+n)%12]
 let D=(g.z-z%lap+lap)%lap;if(D>168)continue
 let [X,Y,k]=P(g.x,0,D)
 if(g.wall&&Math.abs((path(Math.round(g.z/2))??pen)-g.x)<3&&D<44&&D>3){
 const warn=D/speed
 label(warn>.59?'BLOCKED':warn>.17?'JUMP!':'!',X,Y-k*2-22,16,warn>.59?'#ffb79c':'#fffd73')
 }
 if(g.wall){rect(X-k*2.2,Y-k*2,4.4*k,k*2,'#721d4e');for(let j=-2;j<=1;j++)line(X+j*k,Y-k*.1,X+(j+.7)*k,Y-k*1.9,'#ff634e',k*.36);rect(X-k*2.2,Y-k*2,4.4*k,k*.18,'#ffc5a3')}
 else{glow(X,Y-k,k*3,'#79ff8a');circle(X,Y-k,.72*k,'#b6ff58');circle(X,Y-k,.42*k,'white')}
 }
 if(front-z/2<10&&!laps)label('DRAW NOW',600,180,26,'#ffffad')
 let [X,Y]=P(x,y,0)
 if(!fall){
 c.fillStyle='#020817aa';c.beginPath();c.ellipse(X,H+302,86,18,lean*.3,0,Math.PI*2);c.fill()
 }
 glow(X,Y+6,126,hue+'66')
 c.translate(X,Y);c.rotate(lean)
 for(let s of [-1,1]){poly([s*31,-7,s*65,-7,s*82,165,s*64,160],gradient(0,-7,0,161,hue,'#46dfff00'));rounded(s*64-15,-42,30,49,9,'#070917')}
 poly([-79,-20,-60,-55,-31,-72,32,-72,60,-55,79,-20,68,-5,-68,-5],gradient(0,-72,0,0,'#f7fbff','#8b79ff','#282455'))
 poly([-49,-48,-29,-67,29,-67,49,-48],'#102444')
 poly([-75,-30,75,-30,64,-6,-64,-6],'#0a1027');rect(-69,-43,138,6,'#090b21');rect(-62,-28,124,4,'#ff3a73')
 for(let s of [-1,1]){glow(s*48,-12,32,hue);rect(s*48-12,-16,24,6,'white')}
 c.restore()
 rect(0,56,1200,3,'#070d23')
 rect(0,56,1200*(z%lap)/lap,3,hue)
 label(Math.max(0,Math.ceil(lap-z%lap))+' M LEFT',34,117,13,hue,'left')
 label('RAMPS  '+ramps.size,1166,117,13,'#faff95','right')
 label('LAP  '+Math.min(laps+1,3)+' / 3',34,91,21,'white','left')
 label(Math.round(speed*3.6)+' KM/H',1166,91,21,'white','right')
 rounded(415,81,370,12,6,'#171a31');rounded(415,81,3.7*ink,12,6,hue)
 label('ROAD INK   '+Math.ceil(ink)+'%',600,113,14)
 label(fall?'SIGNAL LOST':ttl>0?notice:'',600,625,21)
 let marker=600+pen*29;line(marker,642,marker,665,hue,4);line(165,655,1035,655,hue+'88',2)
 }
 return {draw,update}
}
