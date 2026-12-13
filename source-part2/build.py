from pathlib import Path
from base64 import b64encode
import sys

d = Path(__file__).resolve().parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else d.parent / 'part2.html'
b = lambda p: b64encode(p.read_bytes()).decode()
read = lambda f: (d / f).read_text(encoding='utf-8')
combine = lambda names: '\n'.join(read(t + '.js') for t in names.split())

base = (
    read('base.html')
    .replace('%%CSS%%', read('ui.css'))
    .replace('%%ENGINE%%', read('logic.js'))
    .replace('%%ART%%', combine('coast inside motion'))
    .replace('%%AUDIO%%', read('sound.js'))
    .replace('%%PLAY%%', combine('main puzzles adventure'))
    .replace('%%PIXEL%%', b(d / 'Breakwater.ttf'))
)
assert '%%' not in base, 'Unresolved placeholder in part2.html'
out.write_text(base, encoding='utf-8')
print('Built', out, f'({out.stat().st_size:,} bytes)')
