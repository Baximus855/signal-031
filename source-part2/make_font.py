from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from pathlib import Path
# A custom 5 by 7 sign painter's alphabet for the coastal instruments.
rows={
'A':'0E11111F111111','B':'1E11111E11111E','C':'0F10101010100F','D':'1E11111111111E','E':'1F10101E10101F','F':'1F10101E101010','G':'0F10101311110F','H':'1111111F111111','I':'0E04040404040E','J':'0702020212120C','K':'11121418141211','L':'1010101010101F','M':'111B1515111111','N':'11191513111111','O':'0E11111111110E','P':'1E11111E101010','Q':'0E11111115120D','R':'1E11111E141211','S':'0F10100E01011E','T':'1F040404040404','U':'1111111111110E','V':'111111110A0A04','W':'11111115151B11','X':'11110A040A1111','Y':'11110A04040404','Z':'1F01020408101F',
'0':'0E11131519110E','1':'040C040404040E','2':'1E01010E10101F','3':'1E01010E01011E','4':'02060A121F0202','5':'1F10101E01011E','6':'0E10101E11110E','7':'1F010204080808','8':'0E11110E11110E','9':'0E11110F01010E',
'.':'00000000000606',',':'00000000000604',':':'00040400040400','/':'01010204081010','?':'0E110102040004','!':'04040404040004','-':'0000001F000000','+':'0004041F040400','>':'00100804081000','<':'00010204020100','=':'00001F001F0000','·':'0000040E040000',"'":'04040800000000',' ':"00000000000000"}
fb=FontBuilder(1000,isTTF=True); glyphs={}; widths={}; cmap={}
for char in ['.notdef']+list(rows):
    code='p'+str(ord(char)) if len(char)==1 else char
    run=bytes.fromhex(rows.get(char,rows['?']))
    pen=TTGlyphPen(None)
    pixels=[(i,j) for j,b in enumerate(run) for i in range(5) if (b>>(4-i))&1]
    offset=min((i for i,j in pixels),default=0);wide=max((i for i,j in pixels),default=1)-offset+1
    for i,j in pixels:
        x=(i-offset)*100; y=(6-j)*100
        pen.moveTo((x,y));pen.lineTo((x,y+100));pen.lineTo((x+100,y+100));pen.lineTo((x+100,y));pen.closePath()
    glyphs[code]=pen.glyph();widths[code]=((wide+1)*100,0)
    if len(char)==1:
        cmap[ord(char)]=code
        if char.isalpha():cmap[ord(char.lower())]=code
fb.setupGlyphOrder(list(glyphs));fb.setupCharacterMap(cmap);fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics(widths);fb.setupHorizontalHeader(ascent=820,descent=-180);fb.setupNameTable({'familyName':'Breakwater','styleName':'Regular','fullName':'Breakwater','psName':'Breakwater-Regular'})
fb.setupOS2(sTypoAscender=820,sTypoDescender=-180,usWinAscent=820,usWinDescent=180);fb.setupPost();fb.setupMaxp();fb.save(Path(__file__).with_name('Breakwater.ttf'))
