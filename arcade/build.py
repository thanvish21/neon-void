from pathlib import Path

def build():
    s='\n;\n'.join(Path(n).read_text() for n in ['base.html','combat.js','night.js','road.js','worlds.js','extra.js','menu.js'])
    Path('index.html').write_text(s+'\n</script></html>')
    return s
