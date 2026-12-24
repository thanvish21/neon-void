const surfaceVertex=`
attribute vec4 param;
varying vec3 P,N;
varying vec4 mat;
varying vec2 st;
void main(){
 P=(modelMatrix*vec4(position,1.)).xyz;
 N=normalize(mat3(modelMatrix)*normal);
 mat=param;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const shadowCode=`
uniform mat4 lightVP;
uniform sampler2D shadowTex;
float lit(vec3 p){
 vec3 lp=(lightVP*vec4(p,1.)).xyz*.5+.5;
 return step(lp.z-.00016,texture2D(shadowTex,lp.xy).r);
}`
const surfaceFragment=shadowCode+`
precision highp sampler3D;
uniform sampler3D field;
uniform sampler2D concrete,peel,oxidation,wood,chips,patina,cracks,rough,signs,mirrorTex,deckTex;
uniform float clock,reflection,giGain;
uniform mat4 mirrorVP,deckVP;
uniform vec3 sun,foot,body;
varying vec3 P,N;
varying vec4 mat;
varying vec2 st;
float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 probe(vec3 q,float i){
 vec3 s=texture(field,vec3(q.xy,(q.z+i)/6.)).rgb;
 return 4.*s*s;
}
vec3 irradiance(vec3 p,vec3 n){
 vec3 q=clamp(((p-vec3(0.,-2.,0.))/vec3(.78,.8,.8)+vec3(11.5,.5,20.))/vec3(23.,16.,40.),vec3(.022,.032,.013),vec3(.978,.968,.987));
 vec3 w=n*n;
 return w.x*probe(q,step(n.x,0.))+w.y*probe(q,2.+step(n.y,0.))+w.z*probe(q,4.+step(n.z,0.));
}
float shadow(vec3 p,vec3 n){
 vec3 lp=(lightVP*vec4(p+n*.009,1.)).xyz*.5+.5;
 float s=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   s+=step(lp.z-.00021,texture2D(shadowTex,lp.xy+vec2(float(i),float(j))/3072.).r);
 }
 return s/9.;
}
void main(){
 int id=int(mat.w+.5);
 if(reflection<2.&&P.y<reflection-.008)discard;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 vec3 v=normalize(cameraPosition-P);
 vec3 absn=abs(n);
 bool flatY=absn.y>.66;
 vec2 uv=flatY?P.xz:(absn.x>absn.z?P.zy:P.xy);
 vec3 tangent=(!flatY&&absn.x>absn.z)?vec3(0,0,1):vec3(1,0,0),bitangent=flatY?vec3(0,0,1):vec3(0,1,0);
 vec3 dirt=texture2D(concrete,uv*.246+P.y*.02).rgb;
 vec3 grain=texture2D(rough,uv*.246+P.y*.02).rgb*2.-1.;
 vec3 coarse=texture2D(chips,uv*.145).rgb;
 float stain=clamp((dirt.r-.31)*1.75+.32,0.,1.);
 float roughness=.75,ao=1.,wet=0.,shine=.04;
 vec3 base=mat.rgb,emit=vec3(0.);
 vec2 slope=grain.xy*.32;
 float eyeD=length(P-cameraPosition);
 if(id==0||id==6||id==10){
   float pitch=id==10?.1524:id==6?.247:.149;
   vec2 grid=uv/pitch;
   vec2 frac=fract(grid)-.5;
   vec2 seam=(.5-abs(frac))*pitch;
   float border=min(seam.x,seam.y),aa=max(.0002,min(.006,fwidth(border)));
   float tile=mix(smoothstep(.0014-aa,.0037+aa,border),.94,smoothstep(.22,.78,length(fwidth(grid))));
   float seed=hash(floor(grid));
   vec2 dirtUV=uv*.182+vec2(.007,.91);
   float damp=texture2D(concrete,dirtUV).g;
   float wear=clamp(.48+(damp-.42)*1.5+(coarse.r-.44)*.65,0.,1.);
   if(id==10){
     float lane=abs(mod((flatY||absn.z>.8?P.x:15.)+1.,2.)-1.);
     if((flatY&&abs(P.x)<4.7&&(lane<.113&&abs(P.z)<11.62||abs(abs(P.z)-11.53)<.105&&lane<.58))||
      (!flatY&&absn.z>.8&&(lane<.103||abs(P.y+.76)<.085&&lane<.46)))base=vec3(.052,.218,.235);
     if(P.y<-.41)base*=vec3(.77,.88,.77);
     base*=1.-.52*exp(-abs(P.y+1.04)*19.)*stain;
   }
   if(id==6){
     float frame=max(abs(P.x)-5.5,abs(P.z)-12.5);
     if(abs(frame-.93)<.137||abs(frame-1.34)<.055)base=vec3(.16,.36,.33);
     if(abs(P.x)>7.05&&mod(floor(grid.x)+floor(grid.y),2.)<1.)base*=.7;
   }
   base*=.83+.17*seed;
   float broken=step(seed,.018+.63*max(0.,.43-wear));
   // Hairline fractures follow the glaze and terminate in grout.
   float crack=abs(frac.x+(seed-.5)*frac.y+.13*sin(frac.y*13.+seed*21.)+.03*sin(frac.y*38.));
   if(seed>.88&&eyeD<7.)base*=.38+.62*smoothstep(.002,.012+aa,crack);
   float trail=texture2D(concrete,vec2(uv.x*.87,uv.y*.042)).r;
   if(!flatY)base*=1.-.45*max(0.,.54-trail)*smoothstep(.01,.27,1.8-P.y)*2.3;
   if(id==10&&P.y<-.23&&flatY){
     float edge=min(5.5-abs(P.x),12.5-abs(P.z));
     base*=mix(vec3(.38,.45,.29),vec3(1.),smoothstep(.0,.91,edge*.6+stain*.74));
   }
   base=mix(base*(.47+.41*wear+.26*stain),coarse*.8,broken);
   base=mix(vec3(.17,.2,.17)*(.66+stain*.52),base,tile);
   slope=grain.xy*(.025+broken*.4+.12*(1.-wear))+(vec2(seed,hash(floor(grid)+3.3))-.5)*.034;
   slope+=sign(frac)*(1.-smoothstep(vec2(.0018),vec2(.005),seam))*.13*tile;
   wet=flatY?(1.-broken)*smoothstep(.43,.59,damp+.12*coarse.r+.05*dirt.r)*tile:0.;
   roughness=mix(.38,.085,wet);
   ao=.77+.23*tile;
 }else if(id==1){
   vec3 plasterSample=texture2D(peel,uv/vec2(4.8,4.7)+vec2(.14,-.42)).rgb;
   base*=plasterSample*1.32*(.6+.5*stain);
   slope=(texture2D(cracks,uv/vec2(4.8,4.7)+vec2(.14,-.42)).xy-.5)*1.24;
 }else if(id==2){
   vec3 oxide=texture2D(oxidation,uv*.75).rgb;
   float rust=smoothstep(.41,.63,1.-dirt.r*.85+oxide.r-oxide.g+(coarse.r-.52)*1.7);
   base=mix(base*(.68+.64*oxide.g),vec3(.45,.211,.10)*(.24+1.48*dirt.r),rust);
   roughness=.22+.43*rust;shine=.17;
 }else if(id==3){
   base*=texture2D(wood,uv*.36).rgb*1.75;
 }else if(id==4)base*=coarse*1.36;
 else if(id==5)base*=texture2D(patina,uv*.222).rgb*1.23;
 else if(id==8){
   vec4 art=texture2D(signs,st);if(art.a<.36)discard;
   base=art.rgb*(.58+.55*stain);slope*=.45;
 }else if(id==9){
   base*=.25;roughness=.18;
   if(P.y>2.04&&abs(P.x)>8.95)emit=vec3(.51,.63,.69)*(.56+dirt.r);
 }else if(id==11){
   vec2 a=P.xz;float tm=clock*.14;
   slope=.065*(texture2D(rough,a*.119+tm*.13).xy+texture2D(rough,a.yx*.39+tm*.29).xy-1.);
   float r=distance(a,foot.xz);slope+=normalize(a-foot.xz+.0001)*sin(23.*r-clock*6.)*.027*exp(-r*1.52)*step(foot.y,-1.96);
   wet=1.;roughness=.055;shine=.10;base=vec3(.048,.132,.096)*(.67+dirt.r);
 }else base*=.55+.53*stain;
 vec3 geomN=n;
 n=normalize(n+tangent*slope.x+bitangent*slope.y);
 float incidence=max(.0,dot(n,sun)),nl=incidence>0.?shadow(P,geomN)*incidence:0.;
 vec3 indirect=irradiance(P+.16*geomN,n)*giGain;
 // Contact occlusion along the transverse joints.
 float wall=min(9.-abs(P.x),16.-abs(P.z));
 if(flatY)ao*=.51+.49*smoothstep(0.,.78,wall);
 if(id==10&&flatY)ao*=.5+.5*smoothstep(0.,.64,min(5.5-abs(P.x),12.5-abs(P.z)));
 if(!flatY)ao*=.61+.39*smoothstep(0.,.52,abs(P.y));
 if(foot.y>P.y-.1&&abs(foot.y-P.y)<.3)ao*=1.-.53*exp(-dot(P.xz-foot.xz,P.xz-foot.xz)*6.);
 vec3 L=vec3(8.5,5.54,3.04)*nl;
 indirect*=vec3(.87,1.03,1.21);
 // The wearer casts a moving shadow onto the otherwise static surfaces.
 vec3 a=P-foot+sun*.003;
 float l=dot(a.xz,-sun.xz)/dot(sun.xz,sun.xz);
 float across=length(a.xz+sun.xz*l);
 float above=a.y+l*sun.y;
 if(id!=12&&l>0.&&above>-.01&&above<body.x+.19){
   float limit=above>body.x-.08?.126:(above>body.x-.71?.251:.149);
   float shadowEdge=.024+.012*l;
   L*=.034+.966*smoothstep(limit-shadowEdge,limit+shadowEdge,across);
 }
 vec3 color=pow(max(base,vec3(0.)),vec3(2.14))*(indirect*ao+L)+emit;
 vec3 h=normalize(v+sun);
 float nv=max(0.,dot(n,v)),nh=max(.0,dot(n,h));
 float a2=pow(roughness,4.),den=nh*nh*(a2-1.)+1.;
 float D=a2/(den*den+.00001);
 float V=.5/max(.04,mix(2.*nv*incidence,nv+incidence,roughness*roughness));
 float f=shine+(1.-shine)*pow(1.-clamp(dot(h,v),0.,1.),5.);
 color+=L*min(5.,D*V*f);
 if(reflection>2.&&wet>.001&&geomN.y>.92){
   bool upper=P.y>-.09;vec4 pr=(upper?deckVP:mirrorVP)*vec4(P,1.);
   vec2 screen=pr.xy/pr.w*.5+.5;
   vec2 off=slope.xy*(id==11?.39:.089);
   vec2 samplePos=clamp(screen+off,.001,.999);
   vec3 reflected=upper?texture2D(deckTex,samplePos).rgb:texture2D(mirrorTex,samplePos).rgb;
   if(P.y<-.09&&id!=11)wet*=.30;
   if(upper&&cameraPosition.y<0.)wet=0.;
   float fresnel=shine+(1.-shine)*pow(1.-clamp(nv,0.,1.),4.);
   color=mix(color,reflected,wet*clamp(fresnel+(id==11?.26:.12),0.,.91));
 }
 if(id!=11&&P.y< -2.04)color*=vec3(.32,.49,.39);
 gl_FragColor=vec4(color,1.);
}`
const screenVertex=`
varying vec2 st;
void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
`
const fogFragment=shadowCode+`
varying vec2 st;
uniform sampler2D depth;
uniform mat4 unproject;
uniform vec3 eye;
void main(){
 float z=texture2D(depth,st).x;
 vec4 pos=unproject*vec4(st*2.-1.,z*2.-1.,1.);
 vec3 path=pos.xyz/pos.w-eye,dir=normalize(path);
 float l=min(32.,length(path)),dust=0.;
 float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 for(int i=0;i<48;i++){
   vec3 p=eye+dir*(float(i)+jitter)*(l/48.);
   if(abs(p.x)<9.&&abs(p.z)<16.&&p.y<10.)dust+=lit(p);
 }
 gl_FragColor=vec4(dust/48.,l/32.,0.,1.);
}`
const finalFragment=shadowCode+`
varying vec2 st;
uniform sampler2D frame,depth,mist;
uniform mat4 unproject;
uniform vec3 eye,sun;
uniform float clock,exposure;
uniform vec2 pixel;
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
vec3 film(vec3 x){
 vec3 v=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
 return pow(clamp(v,0.,1.),vec3(.4545));
}
void main(){
 vec2 q=st-.5;
 vec2 uv=.5+q*(.982+dot(q,q)*.039);
 float z=texture2D(depth,uv).x;
 vec4 pos=unproject*vec4(uv*2.-1.,z*2.-1.,1.);
 vec3 path=pos.xyz/pos.w-eye,dir=normalize(path);
 float l=min(32.,length(path)),dust=0.;
 float grain=hash(gl_FragCoord.xy+clock);
 vec3 col=texture2D(frame,uv).rgb;
 // Use the local luminance gradient to soften thin silhouettes.
 vec3 a=texture2D(frame,uv+pixel*vec2(.65,.65)).rgb;
 vec3 b=texture2D(frame,uv+pixel*vec2(-.65,.65)).rgb;
 vec3 c=texture2D(frame,uv+pixel*vec2(.65,-.65)).rgb;
 vec3 d=texture2D(frame,uv-pixel*.65).rgb;
 float edge=length(a-d)+length(b-c);
 col=mix(col,(a+b+c+d)*.25,.39*smoothstep(.08,.46,edge));
 float weight=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec2 m=texture2D(mist,uv+vec2(float(i),float(j))*pixel*2.9).rg;
   float w=1./(.008+abs(m.y-l/32.));
   dust+=m.x*w;weight+=w;
 }
 dust/=weight;
 float forward=pow(max(0.,dot(dir,sun)),6.);
 vec3 fog=vec3(.105,.137,.154);
 col=mix(fog,col,exp(-l*.006))+dust*l*vec3(.024,.016,.009)*(.64+forward*2.8);
 vec3 halo=vec3(0.);
 for(int i=0;i<12;i++){
   float a=float(i)*2.4;
   vec2 off=vec2(cos(a),sin(a))*(1.+float(i)*1.65)*pixel;
   halo+=clamp(texture2D(frame,uv+off).rgb-.85,vec3(0.),vec3(3.));
 }
 col+=halo*.008;
 col=film(col*exposure*vec3(1.01,1.,.97));
 col*=1.-.59*dot(q,q);
 col+=(grain-.5)*.021;
 gl_FragColor=vec4(col,1.);
}`
