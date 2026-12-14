"""Build the dependency-free prototype from checked-in source and fonts."""
from base64 import b64encode
from pathlib import Path
import sys

source = Path(__file__).resolve().parent
project = source.parent

def text(name):
    return (source / name).read_text(encoding='utf-8')

css = text('screen.css')
for key, file in (('DISPLAY', 'BebasNeue_400Regular.ttf'), ('MONO', 'DMMono_400Regular.ttf')):
    font = (project / 'fonts' / file).read_bytes()
    css = css.replace(f'%%FONT_{key}%%', b64encode(font).decode('ascii'))
script = '\n'.join(text(name + '.js') for name in ('maps', 'sim', 'render', 'audio', 'main'))
page = text('frame.html').replace('%%CSS%%', css).replace('%%SCRIPT%%', script)
assert '%%' not in page and page.count('<script>') == 1
out = Path(sys.argv[1]) if len(sys.argv) > 1 else project / 'part6.html'
out.write_bytes(page.encode('utf-8'))
print('Built', out.name, out.stat().st_size, 'bytes')
