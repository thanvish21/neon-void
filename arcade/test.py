from pathlib import Path
import os,subprocess,tempfile
from build import build
os.chdir(Path(__file__).resolve().parent)
s=build()
test="""
let atlas=document.createElement('canvas');atlas.width=1200;atlas.height=720
let d=atlas.getContext('2d')
for(let i=0;i<10;i++){
 try{
 start(i);render();action()
 for(let n=0;n<480;n++){
 if(mode!=='play')break
 I.x=Math.sin(n/80);I.y=-.4;I.fire=true;I.mx=580;I.my=300;I.tap=n%90===0;I.press=n===240;I.alt=n>=240&&n<302
 t+=1/120;game.update(1/120)
 if(n%60===0)render()
 }
 render();d.drawImage(surface,i%4*300,Math.floor(i/4)*180,300,180)
 pause();pause();start(i,false);render();home()
 }catch(e){document.title='FAIL '+i+' '+e.stack;throw e}
}
d.drawImage(surface,600,360,300,180);c.drawImage(atlas,0,0);document.title='PASSED'
"""
with tempfile.TemporaryDirectory() as temp:
    path=Path(temp)/'test.html'
    path.write_text(s.replace('frame(before)',test)+'</script></html>')
    result=subprocess.run(['chromium','--headless','--dump-dom',path.as_uri()], capture_output=True,text=True,timeout=60,check=True)
    title=result.stdout.split('<title>')[1].split('</title>')[0]
    if title!='PASSED':
        raise RuntimeError(title)
    print('All 10 arcade games passed Chromium smoke tests.')
