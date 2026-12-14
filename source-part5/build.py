from pathlib import Path
import sys
base = Path(__file__).resolve().parent
def read(name):
    return (base / name).read_text(encoding='utf-8')
js = '\n'.join(read(p) for p in ['map.js', 'sim.js', 'draw.js', 'audio.js', 'main.js'])
page = read('head.html') + read('style.css') + read('body.html') + js + '\n</script></body></html>\n'
out = Path(sys.argv[1]) if len(sys.argv) > 1 else base.parent / 'part5.html'
out.write_bytes(page.encode('utf-8'))
print('Built', out.name, out.stat().st_size)
