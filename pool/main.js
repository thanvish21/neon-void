'use strict'
const $=id=>document.getElementById(id),T=THREE,V=T.Vector3,PI=Math.PI,clamp=(x,l,h)=>Math.max(l,Math.min(h,x))
const canvas=$('view'),scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.034,120),mirCam=camera.clone()
const gpu=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
gpu.debug.onShaderError=(gl,p,v,f)=>{document.title='Shader error '+gl.getShaderInfoLog(f)+gl.getShaderInfoLog(v);throw Error(document.title)}
const half=gpu.extensions.has('EXT_color_buffer_float')
const rt=(w,h,depth=false,hdr=true)=>{
 let target=new T.WebGLRenderTarget(w,h,{type:hdr&&half?T.HalfFloatType:T.UnsignedByteType})
 if(depth)target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 return target
}
const shadow=rt(3072,3072,true,false),framebuffer=rt(1,1,true),mir=rt(1,1),deckRT=rt(1,1),mistRT=rt(1,1,false,false)
const sun=new V(-1,.51,-.55).normalize(),light=new T.OrthographicCamera(-20,20,19,-19,.1,76)
light.position.copy(sun).multiplyScalar(36);light.position.y+=3;light.lookAt(0,3,0);light.updateMatrixWorld()
const lightVP=new T.Matrix4().multiplyMatrices(light.projectionMatrix,light.matrixWorldInverse)
const uniforms={}
const set=(k,v)=>{if(uniforms[k])uniforms[k].value=v;else uniforms[k]={value:v}}
const opts=new URLSearchParams(location.search)
const touch=matchMedia('(pointer:coarse)').matches
let quality=touch?.78:1
function resize(){
 let s=Math.min(devicePixelRatio,1.45,Math.sqrt(1920000/(innerWidth*innerHeight)))*quality
 let w=Math.floor(innerWidth*s),h=Math.floor(innerHeight*s)
 gpu.setSize(w,h,false);camera.aspect=w/h;camera.fov=clamp(103-camera.aspect*22,62,90)
 camera.updateProjectionMatrix();framebuffer.setSize(w,h);mir.setSize(Math.floor(w*.55),Math.floor(h*.55));deckRT.setSize(Math.floor(w*.34),Math.floor(h*.34));mistRT.setSize(Math.floor(w/3),Math.floor(h/3));set('pixel',new T.Vector2(1/w,1/h))
}
window.onresize=resize;resize()
function markings(){
 let a=document.createElement('canvas'),c=a.getContext('2d');a.width=1024;a.height=4096
 let words=['DEEP WATER','2.25 M','1.15 M','SHALLOW END','','SILT','LØST','NO FUTURE','ASH','1','2','3','4','5','NO DIVING','SHOWERS  →']
 for(let i=0;i<16;i++){
  c.save();c.translate(512,256*i+128)
  c.textAlign='center';c.textBaseline='middle';c.font='900 174px Arial'
  c.fillStyle='#892a18'
  if(i===4){
    c.scale(4,1);c.beginPath();c.arc(0,0,127,0,7);c.fillStyle='#e6dfbf';c.fill()
    for(let j=0;j<60;j++){c.fillStyle='#131e22';c.fillRect(-2,-119,4,j%5?7:16);c.rotate(PI/30)}
    c.rotate(1.1);c.fillRect(-5,-69,10,84);c.rotate(2.65);c.fillRect(-3,-96,6,107)
  }else if(i>=5&&i<9){
    c.transform(1,-.024,-.25,.92,0,0);c.font='italic 1000 207px Arial'
    c.strokeStyle='#181612';c.lineWidth=24;c.strokeText(words[i],0,0,904)
    c.fillStyle=['#d69f5e','#8ca985','#cb6044','#bca191'][i-5];c.fillText(words[i],0,0,904)
    c.fillStyle='#1d1814';for(let j=0;j<45;j++)c.fillRect(Math.sin(j*28)*325,57,3,33*Math.abs(Math.cos(j)))
  }else{
    if(i>=9){c.fillStyle='#eeead2';c.fillRect(-512,-128,1024,256);c.strokeStyle='#29424b';c.lineWidth=15;c.strokeRect(-503,-119,1006,238);c.fillStyle='#0a3540'}
    if(i>=9&&i<14)c.scale(4,1)
    c.fillText(words[i],0,7,976)
  }
  c.restore()
 }
 let map=new T.CanvasTexture(a);map.anisotropy=4;return map
}
const fogScene=new T.Scene(),post=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
let water,blockers,boots=[],loaded=false
async function init(){
 let loader=new T.TextureLoader()
 const maps={concrete:'dirty_concrete',rough:'dirty_concrete_n',peel:'damaged_plaster',cracks:'damaged_plaster_n',oxidation:'green_metal_rust',wood:'brown_planks_03',chips:'concrete_debris',patina:'blue_plaster_weathered',outdoor:'outside'}
 let fieldData=fetch('assets/irradiance.bin').then(r=>r.arrayBuffer())
 await Promise.all(Object.entries(maps).map(async ([id,name])=>{
   let map=await loader.loadAsync('assets/'+name+'.jpg');map.wrapT=map.wrapS=T.RepeatWrapping;map.anisotropy=4;set(id,map)
 }))
 const field=new T.Data3DTexture(new Uint8Array(await fieldData),23,16,240)
 field.format=T.RGBAFormat;field.minFilter=field.magFilter=T.LinearFilter;field.needsUpdate=true
 for(let [k,v] of Object.entries({field,signs:markings(),sun,lightVP,shadowTex:shadow.depthTexture,reflection:10,giGain:1,clock:0,foot:new V(),body:new V(),mirrorVP:new T.Matrix4(),deckVP:new T.Matrix4(),deckTex:null,mist:mistRT.texture,mirrorTex:null,frame:framebuffer.texture,depth:framebuffer.depthTexture,unproject:new T.Matrix4(),eye:camera.position,exposure:1}))set(k,v)
 let {geo,colliders}=baths(T);blockers=colliders
 const material=new T.ShaderMaterial({uniforms,vertexShader:surfaceVertex,fragmentShader:surfaceFragment,side:T.DoubleSide})
 let hall=new T.Mesh(geo,material);scene.add(hall)
 scene.overrideMaterial=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute vec4 param;varying float skip; void main(){skip=float(param.w==8.||param.w==9.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float skip;void main(){if(skip>.5)discard;gl_FragColor=vec4(1.);}'})
 gpu.setRenderTarget(shadow);gpu.render(scene,light);gpu.setRenderTarget(null);scene.overrideMaterial=null
 function param(geo,id,col){
   let a=[];for(let i=0;i<geo.attributes.position.count;i++)a.push(...col,id)
   geo.setAttribute('param',new T.Float32BufferAttribute(a,4));return geo
 }
 water=new T.Mesh(param(new T.PlaneGeometry(11,9.41),11,[1,1,1]),material);water.rotation.x=-PI/2;water.position.set(0,-2.04,-7.795);scene.add(water)
 for(let s of [-1,1]){
   let g=new T.Group();scene.add(g);boots.push(g)
   function part(x,y,z,w,h,d,col){let b=new T.Mesh(param(new T.SphereGeometry(1,16,10),12,col),material);b.scale.set(w,h,d);b.position.set(x,y,z);g.add(b);return b}
   part(0,.064,-.06,.069,.052,.159,[.06,.055,.045])
   part(0,.10,-.059,.067,.071,.15,[.32,.235,.145])
   part(0,.135,.008,.066,.115,.078,[.265,.18,.12])
   for(let i=0;i<5;i++)part(0,.169+i*.011,-.095+i*.013,.042,.004,.007,[.08,.07,.06])
   let cloth=new T.CylinderGeometry(.099,.069,.89,22,45,true)
   let att=cloth.attributes.position
   for(let j=0;j<att.count;j++){
     let h=att.getY(j)+.445,ang=Math.atan2(att.getZ(j),att.getX(j))
     let fold=1+.053*Math.sin(h*73+Math.sin(ang*3))+ .035*Math.sin(ang*6+h*17)
     att.setXYZ(j,att.getX(j)*fold,h+.165,att.getZ(j)*fold*1.13+h*.25+.36*Math.pow(h,3))
   }
   cloth.computeVertexNormals()
   g.add(new T.Mesh(param(cloth,12,[.155,.169,.167]),material))
 }
 const sky=new T.Mesh(new T.SphereGeometry(81,40,24),new T.ShaderMaterial({side:T.BackSide,uniforms,
 vertexShader:'varying vec3 D;void main(){D=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',
 fragmentShader:`varying vec3 D;uniform sampler2D outdoor;uniform vec3 sun;void main(){
 vec3 d=normalize(D);vec3 rgb=texture2D(outdoor,vec2(.5+atan(d.x,d.z)/6.283,.491+asin(d.y)/4.6)).rgb;
 gl_FragColor=vec4(pow(rgb,vec3(2.2))*2.05+vec3(6.,4.,2.)*pow(max(dot(d,sun),0.),200.),1.);}`}))
 sky.frustumCulled=false;scene.add(sky)
 // Low-density airborne particles appear only where light reaches them.
 const dustGeo=new T.BufferGeometry(),dustPos=[]
 for(let i=0;i<2750;i++)dustPos.push((Math.random()-.5)*17.5,Math.random()*7.4-1,(Math.random()-.5)*31.8)
 dustGeo.setAttribute('position',new T.Float32BufferAttribute(dustPos,3))
 let flecks=new T.Points(dustGeo,new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms,
   vertexShader:shadowCode+`
    uniform float clock;
    varying float fade;
    void main(){
      vec3 p=position+vec3(sin(clock*.3+position.y*8.),sin(position.z*18.+clock*.4),cos(clock*.27+position.x))*.17;
      vec4 v=viewMatrix*vec4(p,1.);
      fade=lit(p)*smoothstep(.2,1.,-v.z)*(1.-smoothstep(2.,12.,-v.z));
      gl_Position=projectionMatrix*v;gl_PointSize=clamp(6./-v.z,1.,4.);
    }`,
   fragmentShader:`varying float fade;void main(){gl_FragColor=vec4(1.,.83,.54,fade*.52*(1.-smoothstep(.08,.48,length(gl_PointCoord-.5))));}`
 }));scene.add(flecks)
 let screen=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:screenVertex,fragmentShader:finalFragment,uniforms,depthTest:false,depthWrite:false}))
 screen.frustumCulled=false;post.add(screen)
 let fogScreen=new T.Mesh(screen.geometry,new T.ShaderMaterial({vertexShader:screenVertex,fragmentShader:fogFragment,uniforms,depthTest:false,depthWrite:false}))
 fogScreen.frustumCulled=false;fogScene.add(fogScreen)
 reset();loaded=true;render()
 $('enter').disabled=false;$('enter').textContent='ENTER BATHS　↗'
 requestAnimationFrame(loop)
}
let elapsed=0,playing=false,yaw,pitch,px,pz,height,step=0,sway=0,bob=0,mx=0,mz=0,vx=0,vz=0,crouch=0,hide=false,keys={},gi=!opts.has('direct')
const floor=(x,z)=>Math.abs(x)>5.5||Math.abs(z)>12.5?0:Math.abs(x)<1.24&&z>10.12?-.166*clamp(Math.floor((12.5-z)/.34),0,6):bottom(z)
function reset(){
 px=-1.57;pz=14.31;yaw=-.122;pitch=-.155
 if(opts.has('deep')){px=2;pz=-9;pitch=.031;yaw=PI-.21}
 if(opts.has('rail')){px=.05;pz=12.8;pitch=-.53;yaw=.49}
 if(opts.has('wall')){px=4.8;pz=3.4;pitch=.13;yaw=-1.29}
 if(opts.has('feet'))pitch=-1.52
 if(opts.has('camp')){px=6.53;pz=-3.73;pitch=-.47;yaw=-.39}
 if(opts.has('stairs')){px=0;pz=13.65;yaw=0;pitch=-.31}
 height=floor(px,pz);step=sway=bob=vx=vz=crouch=0
}
function valid(x,z){
 if(Math.abs(x)>8.27||Math.abs(z)>15.05)return false
 if(Math.abs(x)<5.5&&Math.abs(z)<12.5){if(Math.abs(x)>5.27||z< -12.27||z>12.27&&Math.abs(x)>.89)return false}
 else if((Math.abs(x)<5.72&&Math.abs(z)<12.72)&&!(z>12&&Math.abs(x)<.89))return false
 if(Math.abs(x)<1.28&&Math.abs(x)>.86&&z>10.07&&z<13.92)return false
 if(floor(x,z)-floor(px,pz)>.23)return false
 for(let [X,Z,w,h] of blockers)if(Math.abs(x-X)<w&&Math.abs(z-Z)<h)return false
 return true
}
function walk(dt){
 let side=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+mx,forward=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-mz
 let speed=(keys.ShiftLeft?3.82:1.86)*(1-crouch*.38)/(Math.max(1,Math.hypot(side,forward))*(height< -2.04?1.63:1))
 let sy=Math.sin(yaw),cy=Math.cos(yaw),k=1-Math.exp(-dt*13)
 crouch+=((keys.KeyC?1:0)-crouch)*k
 vx+=((side*cy-forward*sy)*speed-vx)*k;vz+=((-side*sy-forward*cy)*speed-vz)*k
 if(valid(px+vx*dt,pz))px+=vx*dt
 if(valid(px,pz+vz*dt))pz+=vz*dt
 height+=(floor(px,pz)-height)*(1-Math.exp(-dt*19))
 let rate=Math.hypot(vx,vz);step+=dt*rate*3.67;bob+=(Math.min(1,rate*.6)-bob)*k
 sway+=(-side*.02-sway)*k
}
const forward=new V(),up=new V(),target=new V()
function render(){
 let sy=Math.sin(yaw),cy=Math.cos(yaw)
 const stride=.03*Math.sin(step)*bob,breath=.005*Math.sin(elapsed*2)
 let y=height+1.6-crouch*.65+breath+.033*Math.sin(2*step)*bob
 camera.position.set(px+cy*stride,y,pz-sy*stride)
 camera.rotation.set(pitch+.005*bob*Math.sin(2*step),yaw+.004*Math.sin(step)*bob,sway+.013*stride*20,'YXZ')
 camera.updateMatrixWorld()
 set('clock',elapsed);set('giGain',gi?1:0)
 uniforms.foot.value.set(px,height,pz)
 uniforms.body.value.x=y-height
 let adaptation=1.08-.32*Math.max(0,forward.dot(sun))**3
 uniforms.exposure.value+=(adaptation-uniforms.exposure.value)*.048
 for(let i=0;i<2;i++){
   let s=i*2-1,d=.116*s,f=.12+.126*Math.cos(step)*s*bob
   let x=px+cy*d-sy*f,z=pz-sy*d-cy*f
   boots[i].position.set(x,floor(x,z)+.064*Math.max(0,s*Math.sin(step))*bob,z)
   boots[i].rotation.y=yaw-s*.092
 }
 // Reproject the hall from the reflected eye. Flip the vertical axis by reflecting the up vector.
 set('deckTex',null);set('mirrorTex',null);water.visible=false
 for(let level of [-2.04,0]){
 if(level===0&&y<=0)continue
 mirCam.position.copy(camera.position);mirCam.position.y=2*level-y
 camera.getWorldDirection(forward);forward.y*=-1
 up.set(0,1,0).applyQuaternion(camera.quaternion);up.y*=-1
 mirCam.up.copy(up);mirCam.lookAt(target.copy(mirCam.position).add(forward))
 mirCam.projectionMatrix.copy(camera.projectionMatrix);mirCam.updateMatrixWorld()
 uniforms[level===0?'deckVP':'mirrorVP'].value.multiplyMatrices(mirCam.projectionMatrix,mirCam.matrixWorldInverse)
 set('reflection',level)
 gpu.setRenderTarget(level===0?deckRT:mir);gpu.render(scene,mirCam)
 }
 set('deckTex',deckRT.texture)
 water.visible=true;set('reflection',10);set('mirrorTex',mir.texture)
 gpu.setRenderTarget(framebuffer);gpu.render(scene,camera)
 uniforms.unproject.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
 gpu.setRenderTarget(mistRT);gpu.render(fogScene,flatCam)
 gpu.setRenderTarget(null);gpu.render(post,flatCam)
}
let last=0,samples=0,totalTime=0
function loop(now){
 requestAnimationFrame(loop)
 let raw=(now-last)*.001,dt=clamp(raw,0,.085);last=now
 if(!playing)return
 if(raw>0&&raw<.8){
   samples++;totalTime+=raw
   if(samples===60){
     if(totalTime>2.28&&quality>.57){quality=Math.max(.56,quality*.82);resize()}
     samples=0;totalTime=0
   }
 }
 elapsed+=dt
 for(let i=0;i<4;i++)walk(dt*.25)
 $('timer').textContent=new Date(elapsed*1000).toISOString().slice(11,19)
 render()
}
function menu(on){
 playing=!on;keys={};mx=mz=0
 $('ui').classList.toggle('off',playing);$('touch').classList.toggle('show',playing)
 $('enter').textContent='RESUME　↗';$('reset').hidden=false
 if(on&&document.pointerLockElement)document.exitPointerLock()
}
$('enter').onclick=()=>{menu(false);if(!touch)canvas.requestPointerLock?.()?.catch(()=>{})}
$('menu').onclick=()=>menu(true)
$('reset').onclick=()=>{reset();render()}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&playing)menu(true)}
window.onblur=()=>{if(playing)menu(true)}
onkeydown=e=>{
 if(!loaded||e.repeat)return
 if(e.code==='Escape'){menu(true);return}
 if(e.code==='Enter'&&!playing){e.preventDefault();$('enter').click();return}
 if(e.code==='KeyH')$('rec').hidden=hide=!hide
 if(e.code==='KeyG'){gi=!gi;$('gi').textContent=gi?'GI ON':'GI OFF';render()}
 if(e.code==='KeyR'){reset();render()}
 keys[e.code]=true
}
onkeyup=e=>keys[e.code]=false
let drag=null
function look(dx,dy){yaw-=dx*.00255;pitch=clamp(pitch-dy*.00255,-1.545,1.43)}
document.onmousemove=e=>{if(playing&&document.pointerLockElement)look(e.movementX,e.movementY)}
canvas.onpointerdown=e=>{
 if(!loaded)return
 if(!playing)menu(false)
 canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]
}
canvas.onpointermove=e=>{if(playing&&drag&&!document.pointerLockElement){look(e.clientX-drag[0],e.clientY-drag[1]);drag=[e.clientX,e.clientY]}}
canvas.onlostpointercapture=()=>drag=null
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);stick(e)}
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))stick(e)}
function stick(e){let b=$('stick').getBoundingClientRect();mx=clamp((e.clientX-b.left-58)/41,-1,1);mz=clamp((e.clientY-b.top-58)/41,-1,1);$('knob').style.transform='translate('+mx*35+'px,'+mz*35+'px)'}
$('stick').onlostpointercapture=()=>{mx=mz=0;$('knob').style.transform=''}
$('gi').textContent=gi?'GI ON':'GI OFF';
$('gi').onclick=()=>{gi=!gi;$('gi').textContent=gi?'GI ON':'GI OFF';render()}
if(touch)$('help').textContent='Left pad to walk　·　Drag to look around'
addEventListener('resize',()=>{if(loaded)requestAnimationFrame(render)})
init().catch(e=>{$('help').textContent=String(e);console.error(e)})
