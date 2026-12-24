from pathlib import Path
from base64 import b64encode
import os
os.chdir(Path(__file__).resolve().parent)
from build import build
build()
root=Path('../src')
s=(root/'neon.html').read_text()
fallback='<script>/*'+(root/'THREE-LICENSE.txt').read_text()+'*/\nif(!window.THREE){'+(root/'three.min.js').read_text()+'\n}</script>'
s=s.replace('three.min.js"></script>', 'three.min.js"></script>'+fallback)
arcade=Path('index.html').read_text().replace("location.href='../index.html'","parent.leaveArcade()")
s=s.replace('<nav>',"""<style>
#arcade{position:fixed;bottom:3.5%;right:3%;font-size:10px;z-index:2;color:var(--a)}
#cabinet{position:fixed;inset:0;z-index:12;width:100%;height:100%;border:0;background:#090b12}
@media(max-width:1100px){#arcade{top:11%;bottom:auto;right:3%;font-size:9px;padding:8px}}
@media(max-height:500px){#arcade{top:24%}}
</style><iframe id=cabinet title="Afterdark Arcade" hidden></iframe><button id=arcade>ARCADE　↗</button><nav>""")
s=s.replace("state=s;keys={};","state=s;keys={};$('arcade').hidden=s==='run'||s==='crash';")
s=s.replace("function frame(now){","function frame(now){if(!$('cabinet').hidden){last=now;requestAnimationFrame(frame);return}")
s=s.replace('frame(last)',"""
let returnAudio=false
$('arcade').onclick=()=>{
 let el=$('cabinet');returnAudio=!$('music').paused;$('music').pause()
 el.hidden=false;el.srcdoc=new TextDecoder().decode(Uint8Array.from(atob('"""+b64encode(arcade.encode()).decode()+"""'),s=>s.charCodeAt(0)))
 el.onload=()=>el.contentWindow.focus()
}
function leaveArcade(){
 let el=$('cabinet');el.onload=null;el.hidden=true;el.removeAttribute('srcdoc');window.focus()
 if(returnAudio)audio()
}
frame(last)""")
Path('../index.html').write_text(s)
