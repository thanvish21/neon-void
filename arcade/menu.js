function cover(i,a){
 c.save();c.translate(107,90)
 let u=clock*.7+i,f=Math.sin(u),g=Math.cos(u)
 rect(-110,-100,220,200,gradient(0,-90,0,85,'#101325',a+'55','#080a14'))
 glow(0,4,128,a+'71')
 for(let j=0;j<45;j++)circle((j*173)%214-107,((j*67+clock*9)%180)-90,(j%3)*.43,'#ffffff99')
 function orbit(r,col,w=1,tilt=0){c.beginPath();c.ellipse(0,0,r,r,tilt,0,TAU);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 if(i===0){
 c.rotate(-.25);orbit(59,a,2);orbit(50,'#e9fcff55')
 for(let j=0;j<60;j++){c.rotate(TAU/60);rect(-1,-57,2,j%5?3:10,'#ddffff')}
 line(0,0,31*f,-31*g,'white',4);line(0,0,47*Math.sin(6*u),-47*Math.cos(6*u),a,2);circle(0,0,5,'white')
 for(let j=0;j<9;j++){c.rotate(2.4);poly([0,-23,8,-83,-4,-63],j%3?'#071427bb':'#bdefff')}
 }else if(i===1||i===9){
 for(let k=i===1?2:0;k>=0;k--){
 c.save();c.translate(k*(28+f*5)-16*(i===1),k*-6);c.globalAlpha=1-k*.27
 poly([-64,78,-49,32,-22,21,-31,-22,-22,-45,1,-59,23,-47,34,-18,22,21,48,34,70,81],'#0a0b1b')
 poly([-29,-13,-20,-42,2,-55,-9,-33,-5,20,-21,7],a+'55')
 poly([-25,-20,1,-12,31,-23,25,-7,3,-1,-24,-10],a)
 line(-18,-15,21,-14,'white',2);glow(4,-11,34,a+'99')
 if(i===9)poly([-26,-39,-38,-77,-13,-56,0,-82,14,-55,40,-78,27,-39],a)
 c.restore()}
 for(let k=0;k<19;k++)rect(-90+Math.sin(u+k)*64,k*8-76,50+k*2,1,a+'77')
 }else if(i===2||i===5){
 circle(0,-15,40,a);glow(0,-18,73,a+'77')
 for(let j=0;j<16;j++){c.save();c.translate((j%2?-1:1)*(27+j*5),j%3*19-10+(i===2?f*19:0));if(i===2)c.rotate(j*4+u*.2)
 rect(-12,-15,24,110,'#091226');rect(-12,-15,3,110,a)
 for(let k=0;k<10;k++)rect(-5,k*10-12,12,3,a+'77');c.restore()}
 if(i===5){for(let j=100;j>=0;j--){let x=Math.sin(j*.076+u)*j*.34;rect(x-j,-10+j,j*2,2,'#152447');rect(x-j,-10+j,3,2,'white');rect(x+j,-10+j,3,2,a)}
 poly([-44,58,-26,35,22,35,39,58,35,73,-39,73],'#091327');line(-38,58,32,58,'#ff487c',6)}
 }else if(i===3){
 for(let j=0;j<36;j++){c.rotate(TAU/36);poly([0,-5,-7,-52-21*Math.cos(u+j*3),8,-58],'hsl('+j*10+' 96% 65%)')}
 circle(0,0,22,'#141224');circle(0,0,11,'white')
 }else if(i===4){
 for(let j=0;j<11;j++){let r=12+j*j;line(-r,-r,r,-r,'#ff766677',2);line(r,r,r,-r,'#ff766655');line(-r,r,-r,-r,'#ff766655')}
 c.scale(1,.38+.15*g);circle(0,0,69,'#ffddc9');c.scale(1,1.6);circle(16*f,0,36,'#da2717');circle(16*f,0,18,'#100a12');circle(16*f+9,-10,6,'white')
 }else if(i===6){
 c.rotate(.44);for(let j=0;j<30;j++){let x=(j%6-2.5)*38,y=(Math.floor(j/6)-2)*34+f*9*Sine(j);if(j%7===0)continue
 for(let d=9;d>=0;d-=3){c.beginPath();for(let k=0;k<6;k++)c.lineTo(x+20*Math.sin(k*TAU/6),y+d+20*Math.cos(k*TAU/6));c.closePath();c.fillStyle=d?'#702821':j%4?'#21192f':a;c.fill();c.strokeStyle=a;c.stroke()}}
 }else{
 if(i===7){c.rotate(-.4);circle(0,0,51,gradient(-32,-38,20,32,'#ffedba',a,'#643142','#141022'));c.scale(1,.26);orbit(79,'#fff2da',5);orbit(87,a,2);circle(81*f,81*g,10,'white')}
 else{for(let j=0;j<7;j++)rect(-100+32*j,-80,15,180,'#090f26')
 poly([-90,-90,20+f*27,90,100,90],'#aacfff77');circle(-4,-16,13,'#070c1e');poly([-15,-6,8,-6,36,79,-49,77],'#070c1e');line(-8,-16,3,-16,a,2)}
 }
 c.restore()
}
const Sine=Math.sin
function gallery(){
 rect(0,0,1200,720,'#090b12')
 glow(200,-150,690,'#31316e88')
 for(let i=0;i<3;i++)poly([43+i*12,43,53+i*12,43,68+i*12,17,58+i*12,17],'#bcff67')
 label('AFTERDARK   /   ARCADE',106,31,14,'#d2d6eb','left')
 c.save();c.font='italic 1000 62px Arial';c.fillStyle='white';c.fillText('SELECT A GAME',37,111);c.restore()
 rounded(982,42,176,48,23,'#20253b');label('NEON VOID   ↗',1070,66,15,'#78ffed')
 for(let i=0;i<13;i++){
 let x=40+i%5*226,y=151+Math.floor(i/5)*254-(hover===i?5:0),[name,genre,a]=info[i]
 c.save();c.translate(x,y)
 rounded(-2,-2,218,244,16,hover===i?a:'#2b2f40')
 c.beginPath();c.roundRect(0,0,214,240,14);c.clip()
 rect(0,0,214,240,'#141722')
 c.save();c.beginPath();c.rect(0,0,214,174);c.clip();cover(i,a);c.restore()
 rounded(11,11,35,24,7,'#060811bb');label(String(i+1).padStart(2,'0'),29,24,12,'#fff')
 label(genre,13,195,11,a,'left');label(name,13,218,i===9?15:18,'white','left')
 c.restore()}
 label(hover>=0?info[hover][3]:'Choose a game or press 1–9 or 0 to open it.',40,682,16,'#c1c4da','left')
 label('13   /   13     READY',1157,682,12,'#bcff67','right')
}
function render(){
 if(mode==='home'){gallery();return}
 let [name,genre,a,desc]=info[id]
 c.save();game.draw();c.restore()
 rect(0,0,1200,55,'#090b16');rect(0,54,1200,1,a+'66')
 label(name,22,29,20,a,'left');label('SCORE   '+Math.floor(score),493,29,17);label('BEST   '+records[id],718,29,15,'#b4b8d5')
 label(muted?'MUTED':'AUDIO',959,29,13);label(mode==='pause'?'RESUME':'PAUSE',1053,29,13);label('ARCADE',1148,29,13,a)
 rect(0,687,1200,33,'#090b16');label(tip,600,704,15,'#dfe4fa')
 if(mode==='play'){
 if(I.mobile){circle(118,572,76,'#ffffff22');circle(118+I.x*52,572+I.y*52,27,'#ffffff77');circle(1090,595,56,a+'66');label('ACT',1090,595,21)}
 return}
 rect(0,55,1200,632,'#040610ab')
 rounded(191,174,818,389,25,'#101422f5');rounded(575,195,50,4,2,a)
 label(mode==='ready'?genre:mode==='pause'?'PAUSED':won?'MISSION COMPLETE':'RUN ENDED',600,232,15,a)
 label(name,600,288,46)
 label(mode==='end'?msg:desc,600,346,21,'#e2e6fa')
 label(mode==='end'?'SCORE   '+Math.floor(score)+'      BEST   '+records[id]:tip,600,397,Math.min(17,1360/Math.max(1,tip.length)),'#bdc4dd')
 rounded(390,451,240,62,10,a);rounded(644,451,181,62,10,'#252a3e')
 label(mode==='ready'?'PLAY   ▶':mode==='pause'?'RESUME':'PLAY AGAIN',510,482,18,'#080918');label('ARCADE',734,482,17)
 label('ENTER   Continue      •      R   Restart      •      ESC   Pause / Back      •      M   Sound',600,540,13,'#a6abc8')
}
let before=performance.now(),bank=0
function frame(now){
 let delta=clamp((now-before)/1000,0,.1);before=now;clock+=delta
 if(mode==='play'){
 controls();bank+=delta
 while(bank>=1/120&&mode==='play'){t+=1/120;game.update(1/120);I.tap=I.press=false;bank-=1/120}
 }else bank=0
 render();requestAnimationFrame(frame)
}
frame(before)
