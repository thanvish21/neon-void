for(let [id,title,hue] of [[10,'MIRROR MAZE','#78ffe0'],[11,'STARFALL COURIER','#ffb85a'],[12,'SIGNAL GARDEN','#c59bff']])games[id]=()=>{
 let p={x:600,y:350},items=Array.from({length:32},(_,i)=>({x:rand(100,1100),y:rand(100,640),r:rand(9,19),ph:rand(0,6)})),walls=Array.from({length:13},(_,i)=>({x:170+i*69,y:rand(105,590),w:rand(20,65),h:rand(30,120),c:i%3})),life=45,k=0,shots=[]
 hint(id===10?'Reflect the red seeker with your pulse. WASD move • Aim + hold fire • Space dash':id===11?'Deliver every beacon before time runs out. WASD fly • Aim + fire • Space boost':'Grow a living path between the glowing springs. WASD move • Hold fire to seed • Space bloom')
 return{update(d){
 life-=d;if(life<=0)end('Signal faded • '+k+' collected')
 let speed=220*(I.alt?1.8:1);p.x=clamp(p.x+I.x*speed*d,62,1138);p.y=clamp(p.y+I.y*speed*d,70,650)
 if(I.tap||I.fire&&id!==12){shots.push({x:p.x,y:p.y,a:Math.atan2(I.my-p.y,I.mx-p.x),life:.8});if(I.tap)fx('shoot')}
 if(I.press&&id===10){p.x=clamp(p.x-I.x*115,62,1138);p.y=clamp(p.y-I.y*115,70,650);fx('hit')}
 for(let s of shots){s.x+=Math.cos(s.a)*560*d;s.y+=Math.sin(s.a)*560*d;s.life-=d}
 shots=shots.filter(s=>s.life>0)
 if(id===10){let e=items[0],a=Math.atan2(p.y-e.y,p.x-e.x);e.x+=Math.cos(a)*100*d;e.y+=Math.sin(a)*100*d;if(dist(p.x,p.y,e.x,e.y)<24)end('Caught in the mirror')}
 for(let a of items.slice(1)){if(dist(p.x,p.y,a.x,a.y)<a.r+15){items.splice(items.indexOf(a),1);score+=100;k++;fx('pickup')}}
 if(items.length<2)end(title+' COMPLETE • '+k,true)
 },draw(){
 rect(0,0,1200,720,gradient(0,0,1200,720,'#08111c','#17132e','#080b15'))
 for(let x=0;x<1200;x+=42)line(x,56,x,687,'#a9b6d310');for(let y=56;y<687;y+=42)line(0,y,1200,y,'#a9b6d310')
 for(let w of walls){rounded(w.x,w.y,w.w,w.h,7,'#101d28');rect(w.x,w.y,w.w,2,hue);glow(w.x+w.w/2,w.y,38,hue+'77')}
 for(let a of items){let pulse=1+.14*Math.sin(t*3+a.ph);glow(a.x,a.y,40,hue+'77');circle(a.x,a.y,a.r*pulse,'#e7ffef')}
 for(let s of shots){glow(s.x,s.y,27,hue);circle(s.x,s.y,5,'white')}
 glow(p.x,p.y,68,hue+'88');circle(p.x,p.y,17,'white');circle(p.x+5,p.y-4,8,hue)
 label(title+'   /   '+k+' SIGNALS',600,83,17,hue)
 }
}
}
