import sys
from pathlib import Path

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else (root.parent / 'part5.html')

head = (root / 'head.html').read_text(encoding='utf-8').strip()
css = (root / 'style.css').read_text(encoding='utf-8').strip()
body = (root / 'body.html').read_text(encoding='utf-8').strip()

scripts = ['math.js', 'levels.js', 'sim.js', 'webgl.js', 'hud.js', 'audio.js', 'main.js']
js_blocks = '\n'.join(
    f'<script>\n{(root / name).read_text(encoding="utf-8").strip()}\n</script>'
    for name in scripts
)

html = (
    '<!doctype html>\n<html lang="en">\n<head>\n'
    f'{head}\n<style>\n{css}\n</style>\n</head>\n<body>\n'
    f'{body}\n{js_blocks}\n</body>\n</html>\n'
)
out.write_text(html, encoding='utf-8')
print(f'Built {out.name} ({len(html)} bytes)')
