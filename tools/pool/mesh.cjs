const fs=require('fs'),vm=require('vm'),context={console}
for(let file of ['src/three.min.js','pool/hall.js'])vm.runInNewContext(fs.readFileSync(file,'utf8'),context)
let {geo}=context.baths(context.THREE),a=geo.attributes,buf=new Float32Array(geo.index.count*4),n=0
for(let j=0;j<geo.index.count;j+=3){
 let i=geo.index.array[j],type=a.param.getW(i)
 if(type===8||type===9)continue
 for(let k=0;k<3;k++){
 let l=geo.index.array[j+k];buf[n++]=a.position.getX(l);buf[n++]=a.position.getY(l);buf[n++]=a.position.getZ(l)
 }
 for(let k=0;k<3;k++)buf[n++]=Math.pow(a.param.array[4*i+k],1.9)*[.57,.46,.28,.29,.42,.32,.51,.6,0,0,.54][type]
}
fs.writeFileSync('/tmp/hall.bin',Buffer.from(buf.buffer,0,n*4));console.log(n/12,'triangles')
