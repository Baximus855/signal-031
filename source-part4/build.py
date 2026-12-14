from pathlib import Path
import sys
base=Path(__file__).resolve().parent
def read(name):return (base/name).read_text(encoding='utf-8')
parts='physics pixel scenery cars course ending audio main'.split()
js='\n'.join(read(p+'.js') for p in parts)
page=read('start.html')+read('style.css')+'\n</style></head>\n'+read('body.html')+'<script>\n'+js+'\n</script></body></html>\n'
assert page.count('<script>')==1 and page.count('</script>')==1
out=Path(sys.argv[1]) if len(sys.argv)>1 else base.parent/'part4.html'
out.write_bytes(page.encode('utf-8'))
print('Built',out.name,out.stat().st_size)
