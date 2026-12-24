const games=[],clamp=(x,l,h)=>Math.max(l,Math.min(x,h)),rand=(a,b)=>a+(b-a)*Math.random(),hint=()=>{},fx=()=>{}
let won=false,score=0,t=0,stop=false,I={x:0,y:0,fire:true,mx:600}
function end(msg,w){console.log(t,msg,score);stop=true;won=w}
eval(require('fs').readFileSync(__dirname+'/road.js','utf8').replace('return {draw,update}', 'return {draw,update,get:()=>[z,x,ink,front]}'))
let g=games[5]()
while(!stop&&t<120){
 let [z,x,ink,front]=g.get()
 I.fire=z<900
 let j=Math.max(0,Math.round((z+44-68)/72))
 I.mx=600+29*(j%3? (Math.sin(j*2.2)>0?-5:5):9*Math.sin(j*2.2))
 if(j>11)I.mx=600
 g.update(1/120);t+=1/120
}
console.log(g.get())
if(!won)throw Error("Could not finish three laps")
