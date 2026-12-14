from pathlib import Path
import sys
here=Path(__file__).resolve().parent
def read(name):return (here/name).read_text(encoding='utf-8')
parts='draw art scenery map ray world base story navigation music aim step chapter cinema controls'.split()
scripts='\n'.join(read(name+'.js') for name in parts)
head=read('pre').replace('</style>',read('ui.css')+'\n</style>')
out=Path(sys.argv[1]) if len(sys.argv)>1 else here.parent/'part3.html'
out.write_bytes((head+'<script>'+scripts+'</script>'+read('post')).encode('utf-8'))
