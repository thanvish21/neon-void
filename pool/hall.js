// Metres, Y up. This exact mesh is also the input to the irradiance bake.
function baths(T) {
 const V=T.Vector3, PI=Math.PI,sin=Math.sin,cos=Math.cos
 let seed=97583
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const positions=[],normals=[],params=[],uvs=[],indices=[],colliders=[]
 const ceramic=0,plaster=1,metal=2,wood=3,stone=4,blue=5,deck=6,paint=7,sign=8,glass=9,basin=10
 const cream=0xe3d9bf, white=0xf4f2d8,iron=0x46706a, rust=0xba7148,teal=0x1a605d,black=0x252926
 const obj=new T.Object3D(),v=new V(),normalMatrix=new T.Matrix3(),cube=new T.BoxGeometry(),post=new T.CylinderGeometry(1,1,1,10),ball=new T.SphereGeometry(1,12,8),flat=new T.PlaneGeometry()
 function add(geo,m,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,rot=null,stamp=-1){
   let start=positions.length/3,att=geo.attributes
   obj.position.set(x,y,z);obj.scale.set(w,h,d)
   if(rot)obj.quaternion.copy(rot);else obj.rotation.set(rx,ry,rz,'YXZ')
   obj.updateMatrix();normalMatrix.getNormalMatrix(obj.matrix)
   let r=(col>>16)/255,g=(col>>8&255)/255,b=(col&255)/255
   for(let i=0;i<att.position.count;i++){
     v.fromBufferAttribute(att.position,i).applyMatrix4(obj.matrix)
     positions.push(v.x,v.y,v.z)
     v.fromBufferAttribute(att.normal,i).applyMatrix3(normalMatrix).normalize()
     normals.push(v.x,v.y,v.z);params.push(r,g,b,m)
     uvs.push(att.uv.getX(i),stamp<0?att.uv.getY(i):(15-stamp+att.uv.getY(i))/16)
   }
   if(geo.index)for(let i of geo.index.array)indices.push(start+i)
   else for(let i=0;i<att.position.count;i++)indices.push(start+i)
 }
 function box(...args){add(cube,...args)}
 function oval(...args){add(ball,...args)}
 function rod(a,b,r=.035,col=rust,m=metal){
   let dir=new V(...b).sub(new V(...a)),l=dir.length()
   if(l<.0001)return
   let q=new T.Quaternion().setFromUnitVectors(new V(0,1,0),dir.normalize())
   add(post,m,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l+.003,r,0,0,0,q)
 }
 function pipe(points,r=.035,col=rust,m=metal){
   let path=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
   add(new T.TubeGeometry(path,points.length*4,r,10),m,col,0,0,0,1,1,1)
 }
 function decal(i,x,y,z,w,h,ry=0,rx=0){
   add(flat,sign,0xffffff,x,y,z,w,h,1,rx,ry,0,null,i)
 }
 function arc(x,y,z,r,col,thick=.055,axis=false){
   let p=[]
   for(let i=0;i<=16;i++){
     let a=PI*i/16
     p.push([x+(axis?0:r*cos(a)),y+r*sin(a),z+(axis?r*cos(a):0)])
   }
   pipe(p,thick,col)
 }
 function ring(x,y,z,r,b,col,ry=0,rx=0){
   add(new T.TorusGeometry(r,b,8,36),metal,col,x,y,z,1,1,1,rx,ry)
 }
 // The tiled shell and the 1:9 fall towards the diving end.
 for(let s of [-1,1]){
   box(deck,cream,7.25*s,-.12,0,3.5,.24,32)
   box(deck,cream,0,-.12,14.25*s,11,.24,3.5)
   box(basin,0xc6e2d3,5.64*s,-1.24,0,.28,2.44,25)
   box(basin,0xc6e2d3,0,-1.24,s*12.64,11,2.44,.28)
   box(ceramic,white,5.57*s,.016,0,.32,.095,25.36)
   box(ceramic,white,0,.016,s*12.57,10.84,.095,.32)
   box(paint,teal,s*5.5,-.17,0,.035,.092,25)
   box(paint,teal,0,-.17,s*12.5,11,.092,.035)
   box(metal,black,6*s,.004,0,.12,.012,25)
   for(let i=-125;i<=125;i++)box(metal,iron,6*s,.014,i/10,.125,.009,.028)
   for(let z of [-9,0,9])decal(z<0?1:2,s*5.5,.066,z,1.12,.24,-s*PI/2,-PI/2)
 }
 box(basin,0xb7d6c5,0,-2.35,-8.75,11,.2,7.5)
 box(basin,0xb7d6c5,0,-1.25,8.75,11,.2,7.5)
 box(basin,0xb7d6c5,0,-1.801,0,11,.2,Math.hypot(10,1.1),-Math.atan(.11))
 for(let i=0;i<7;i++){
   box(ceramic,cream,0,-.088-i*.166,12.33-i*.34,2.46,.17,.35)
   box(metal,teal,0,-.002-i*.166,12.17-i*.34,2.46,.016,.046)
 }
 for(let s of [-1,1]){
   let x=s*1.07
   pipe([[x,0,13.75],[x,.76,13.75],[x,.93,13.62],[x,.95,13.31],[x,.84,12.55],[x,-.12,10.52],[x,-.21,10.21],[x,-.42,10.13],[x,-1.15,10.13]],.043)
   for(let [z,y,H] of [[13.75,0,.9],[12.38,-.02,.79],[11.03,-.67,.78]]){
     rod([x,y,z],[x,y+H,z],.033);rod([x,y,z],[x,y+.054,z],.091)
   }
 }
 for(let [s,z] of [[1,-8],[-1,-11],[-1,7],[1,4]]){
   for(let a of [-.32,.32]){
     pipe([[s*5.97,0,z+a],[s*5.97,.55,z+a],[s*5.82,.8,z+a],[s*5.47,.8,z+a],[s*5.2,.56,z+a],[s*5.2,-1.6,z+a]],.035)
   }
   for(let i=0;i<6;i++)rod([s*5.2,-.04-i*.29,z-.33],[s*5.2,-.04-i*.29,z+.33],.031)
 }
 // Long elevations. Arch spandrels are extruded with actual openings.
 for(let s of [-1,1]){
  box(ceramic,cream,9.18*s,1,0,.36,2,32)
  for(let y of [.14,1.66,1.93])box(ceramic,teal,8.99*s,y,0,.095,.115,32)
  box(plaster,white,s*9.2,6.81,0,.4,1.12,32)
  for(let i=0;i<8;i++){
    let z=-14+i*4, x=s*9.1, a=4.83,r=1.46
    if(s===1&&i%3===1){box(blue,cream,x,4.15,z,.32,4.3,4);continue}
    let shape=new T.Shape()
    shape.moveTo(-2,2);shape.lineTo(-r,2);shape.lineTo(-r,a)
    shape.absarc(0,a,r,PI,0,true);shape.lineTo(r,2);shape.lineTo(2,2);shape.lineTo(2,6.45);shape.lineTo(-2,6.45);shape.closePath()
    add(new T.ExtrudeGeometry(shape,{bevelEnabled:false,depth:.42,curveSegments:15}),plaster,white,s*9.21-.21,0,z,1,1,1,0,PI/2)
    box(stone,cream,s*8.98,2,z,.7,.16,3.33)
    for(let q of [-1,1]){
      box(metal,iron,s*9,3.41,z+q*r,.14,2.9,.12)
      box(plaster,cream,s*8.96,3.42,z+q*(r+.15),.19,2.84,.18)
    }
    arc(s*9,a,z,r,iron,.075,true);arc(s*8.93,a,z,r+.17,cream,.099,true)
    for(let j=-2;j<=2;j++){
      let top=a+Math.sqrt(r*r-(j*r/3)**2)
      box(metal,iron,x,(2+top)*.5,z+j*r/3,.106,top-2,j===0?.072:.039)
    }
    for(let j=0;j<=4;j++){
      let y=2+j*.708
      box(metal,iron,x,y,z,.084,.047,2.95)
      if(j<4)for(let k=0;k<6;k++)if(rnd()<.36){
        box(glass,white,x,y+.354,z+(k-2.5)*r/3,.012,.66,.451)
      }else if(rnd()<.5){
        let piece=new T.Shape()
        piece.moveTo(0,0);piece.lineTo(.45,0);piece.lineTo(.45,.18*rnd());piece.lineTo(.23,.066);piece.lineTo(.05,.26*rnd());piece.lineTo(0,.48*rnd())
        add(new T.ExtrudeGeometry(piece,{depth:.009,bevelEnabled:false}),glass,white,x,y,z+(k-2)*r/3,1,1,1,0,PI/2)
      }
    }
    for(let j=1;j<8;j++)rod([x,a,z],[x,a+r*sin(PI*j/8),z+r*cos(PI*j/8)],.021,iron)
    arc(x,a,z,.56,iron,.025,true)
  }
  for(let y of [6.6,6.9])box(wood,teal,8.88*s,y,0,.41,.16,32)
  for(let y of [.32,.49,2.3])rod([s*8.64,y,-16],[s*8.64,y,16],y===2.3?.046:.074)
 }
 // Barrel trusses, X braces and missing roof boards.
 function roof(x){return 10.28-.038*x*x}
 for(let j=-18;j<18;j++){
   let x=(j+.5)*.5
   for(let i=0;i<8;i++){
     let z=-14+i*4
     if((i===2||i===5||i===7)&&j>=-15&&j<=-10&&rnd()<.82)continue
     if(Math.abs(x)<1.1&&i!==0&&i!==7)continue
     box(wood,0x769090,x,roof(x),z,.513,.12,4.01,0,0,Math.atan(-.076*x))
   }
   if(j%3===0)box(metal,iron,x,roof(x)-.12,0,.12,.195,32)
 }
 for(let i=0;i<=8;i++){
   let z=-16+i*4
   for(let s of [-1,1]){
     let x=8.54*s
     box(metal,iron,x,3.46,z,.19,6.92,.23)
     for(let q of [-1,1])box(metal,0x9b916d,x+q*.11,3.45,z,.055,6.96,.35)
     for(let y of [.24,1.1,5.72,6.2])box(metal,iron,x,y,z,.42,.17,.45)
     box(stone,cream,x,.38,z,.48,.76,.57)
     rod([x,4.85,z],[s*6.64,7.59,z],.083,iron)
     ring(s*8,6.32,z,.31,.04,iron)
   }
   for(let j=-12;j<12;j++){
     let x=j*.72,X=x+.72,a=roof(x)-.36,b=roof(X)-.36
     for(let y of [0,.68])rod([x,a-y,z],[X,b-y,z],.084,iron)
     rod([x,a,z],[X,b-.68,z],.028,iron);rod([x,a-.68,z],[X,b,z],.028,iron)
     if(i===0||i===8)box(plaster,white,x+.36,8.7,z,.742,3.3,.32)
   }
   if(i>0&&i<8){
     rod([-8.6,5.94,z],[8.6,5.94,z],.019)
     for(let x of [-4.3,4.3]){
       let y=5.43-rnd()*.38
       rod([x,7.81,z],[x,y,z],.012,black)
       add(new T.CylinderGeometry(.093,.39,.29,24,1,true),metal,iron,x,y,z,1,1,1)
       oval(paint,cream,x,y-.14,z,.112,.12,.112)
     }
   }
 }
 for(let s of [-1,1]){
   let z=16*s,rot=s>0?PI:0
   box(plaster,white,0,4.54,z,18,5.62,.32)
   box(ceramic,cream,0,.94,z,18,1.88,.4)
   for(let y of [.13,1.63,1.89])box(ceramic,teal,0,y,z-s*.22,18,.116,.065)
   for(let x of [-6.3,0,6.3]){
     box(wood,black,x,1.42,z-.27*s,2.56,2.84,.14)
     for(let a of [-1,1]){
       box(wood,teal,x+a*.56,1.3,z-.39*s,1.095,2.56,.113)
       box(glass,0x314545,x+a*.56,1.86,z-.457*s,.8,.81,.027)
       for(let k=-2;k<=2;k++)box(metal,iron,x+a*.56+.16*k,1.86,z-.483*s,.025,.84,.025)
       box(metal,cream,x+a*.18,1.08,z-.49*s,.04,.29,.06)
     }
     box(wood,iron,x,2.82,z-.38*s,2.76,.16,.4)
   }
   for(let x of [-6,-3,0,3,6]){
     box(blue,cream,x,5.52,z-.21*s,2.54,4.35,.16)
     for(let k of [-1,1])box(plaster,white,x+k*1.33,5.42,z-.3*s,.21,4.68,.4)
   }
   box(wood,teal,0,3.3,z-.44*s,17.85,.14,.68)
   box(metal,cream,0,3.61,z-.81*s,4.6,.8,.1)
   decal(s<0?0:3,0,3.61,z-.87*s,4.44,.7,rot)
   ring(0,5.8,z-.5*s,.94,.087,black)
   decal(4,0,5.8,z-.56*s,1.81,1.81,rot)
   for(let x of [-4.55,4.55]){
     ring(x,1.55,z-.43*s,.39,.097,0xff531b)
     for(let a=0;a<4;a++)box(paint,cream,x+.39*cos(a*PI/2),1.55+.39*sin(a*PI/2),z-.433*s,.212,.125,.2,0,0,a*PI/2)
   }
   decal(s>0?5:6,3.36,1.56,z-.57*s,2.9,1.95,rot)
   decal(s<0?7:8,-3.06,2.58,z-.59*s,2.67,1.32,rot)
 }
 // Diving blocks, benches, signage and abandoned bedding.
 for(let x of [-4,-2,0,2,4]){
   box(stone,cream,x,.31,-13.1,.42,.62,.44)
   box(ceramic,teal,x,.65,-13.1,.75,.12,.76,.08)
   decal(11+x/2,x,.34,-12.87,.34,.32)
   colliders.push([x,-13.1,.54,.54])
 }
 for(let s of [-1,1]){
   for(let z of [-10,-2,6,10]){
     for(let k=-1;k<2;k++)box(wood,0x96613e,7.92*s+.18*k,.47,z,.17,.08,3)
     for(let k of [-1,1]){
       box(metal,iron,7.92*s,.39,z+k*1.1,.55,.08,.084)
       for(let l of [-1,1])box(metal,iron,7.92*s+.19*l,.19,z+k*1.1,.07,.38,.07)
     }
     colliders.push([7.92*s,z,.47,1.62])
   }
   for(let [i,z] of [[14,-6],[15,12],[6,3],[5,-12]])decal(i,8.89*s,1.12,z,2.72,1.33,-s*PI/2)
   for(let z of [-9,7])decal(z<0?7:8,5.488*s,-.83,z,3.15,1.14,-s*PI/2)
 }
 for(let [x,z] of [[7.56,-6],[-7.64,2],[7.65,14]]){
   box(wood,0x92734c,x,.037,z,1.62,.074,2.47,0,.16)
   oval(paint,0xb6a783,x,.17,z,.64,.169,1.17)
   for(let j=0;j<13;j++)oval(blue,0x52655a,x+.045*sin(j),.22,z+.88-j*.123,.57+rnd()*.063,.19+rnd()*.045,.205)
   oval(paint,cream,x,.34,z-.78,.43,.13,.27)
   box(wood,0xbf9861,x-.78,.248,z-1.22,.5,.48,.6,0,.12)
   for(let i=0;i<7;i++){
     let X=x+1.75*rnd()-.86,Z=z+1.35+rnd()*.82
     rod([X,0,Z],[X,.2,Z],.043,i%2?teal:0xb54126)
     rod([X,.2,Z],[X,.29,Z],.021,iron)
   }
 }
 for(let i=0;i<900;i++){
   let x=(rnd()-.5)*17.56,z=(rnd()-.5)*30.9,y=0
   if(Math.abs(x)<5.5&&Math.abs(z)<12.5){
     if(Math.abs(x)<1.3&&z>10)continue
     y=bottom(z)
   }else if(Math.abs(x)<5.81&&Math.abs(z)<12.78)continue
   let w=.022+.19*rnd()**3
   box(i%3?stone:ceramic,i%4?cream:teal,x,y+.012,z,w,.01+w*.15,w*rnd(),rnd()*.29,rnd()*PI,rnd()*.2)
 }
 const geo=new T.BufferGeometry()
 for(let [key,a,n] of [['position',positions,3],['normal',normals,3],['param',params,4],['uv',uvs,2]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n))
 geo.setIndex(indices)
 return {geo,colliders}
}
function bottom(z){return -1.7+Math.min(5,Math.max(-5,z))*.11}
