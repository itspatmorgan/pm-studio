# Draws each layer of the opening and the blank house at one angle, so they line up, for the Exploded Street canvas.
# Needs the pictures beside it, and tiles.png and sky.png: what tiledLayer and skyMask draw in the browser.
# usage: exploded.py <hosted-media/pictures> <folder with tiles.png, sky.png and strip-*.png> <out>
import sys
from PIL import Image
P,M,O=[a+'/' for a in sys.argv[1:4]]
H=1280; X,Y=.82,-.24; K=.8          # across, and up as it goes; and the size it's kept at
MARGIN=60                            # room beside the frame, for what hangs over it
op=lambda f,size=None:(lambda m:m.resize(size,Image.LANCZOS) if size else m)(Image.open(f).convert('RGBA'))
def scene(w): return Image.new('RGBA',(w+MARGIN*2,H))
def put(s,m,x,y): s.alpha_composite(m,(max(0,round(x)+MARGIN),max(0,round(y))),(max(0,-round(x)-MARGIN),max(0,-round(y)))); return s
def angled(s,name):
    w,h=s.size; up=-Y*w; W2,H2=round(w*X*K),round((h+up)*K)
    # out -> in
    s.transform((W2,H2),Image.AFFINE,(1/(X*K),0,0, -Y/(X*K),1/K,-up),Image.BICUBIC).save(O+name+'.webp',quality=88,alpha_quality=95,method=6)
    print(name,W2,H2)
# The opening: 960 wide
W=960; l='street-start-golden-'
sky,city=op(P+l+'sky.webp'),op(P+l+'city.webp')
angled(put(scene(W),sky,-48,0),'opening-1-sky')
angled(put(scene(W),city,-48,.41875*H),'opening-2-city')
haze=Image.new('RGBA',(1,round(.22*H)))
n=haze.height
for y in range(n):
    up=(n-y)/n; a=.12+(.26-.12)*(1-up/.55) if up<.55 else .12*(1-(up-.55)/.45)
    haze.putpixel((0,y),(255,206,140,round(255*a)))
angled(put(scene(W),haze.resize((W,n)),0,.38*H),'opening-3-haze')
angled(put(scene(W),op(P+'street-start-wide-golden-wall.webp'),0,0),'opening-4-wall')
b=op(P+l+'branch.webp'); b=b.resize((round(b.width*1.08),round(b.height*1.08)),Image.LANCZOS)
angled(put(scene(W),b.crop((round(b.width*.03),5,b.width,b.height)),0,0),'opening-5-branch')
# The house: 806 wide
W=806
house=op(P+'street-empty.jpg'); tiles=op(M+'tiles.png',(W,H)); windows=op(P+'street-empty-windows.webp',(W,H))
cut=op(M+'sky.png'); sky=Image.new('RGBA',cut.size,(143,176,207,255)); sky.putalpha(cut.getchannel('A'))
strip=op(P+'calcada-strip.jpg'); g=round(.071*H); strip=strip.resize((round(strip.width*g/strip.height),g),Image.LANCZOS)
ph=round(.91*H); pipe=op(P+'drainpipe-1.webp'); pipe=pipe.resize((round(ph*pipe.width/pipe.height),ph),Image.LANCZOS)
lh=round(.14*H); lamp=op(P+'lantern.webp'); lamp=lamp.resize((round(lh*lamp.width/lamp.height),lh),Image.LANCZOS)
def front(s):
    put(s,pipe,W-pipe.width/2,.021*H); return put(s,lamp,W-lamp.width/2,.57*H)
paved=strip.crop((0,0,W,g))
for name,s in [('1-house',put(scene(W),house,0,0)),('2-tiles',put(scene(W),tiles,0,0)),('3-windows',put(scene(W),windows,0,0)),
               ('4-sky',put(scene(W),sky,0,0)),('5-pavement',put(scene(W),paved,0,H-g)),('6-lamp',front(scene(W)))]: angled(s,'house-'+name)
whole=scene(W)
for m,y in ((house,0),(tiles,0),(sky,0),(paved,H-g)): put(whole,m,0,y)
whole=front(whole); whole=whole.crop((MARGIN,0,MARGIN*2+W,H)); whole.save(O+'house-together.webp',quality=88,method=6); print('together',whole.size)
for n in ('day','golden','dusk','night'):
    m=Image.open(M+f'strip-{n}.png').convert('RGB')
    if n!='golden': m=m.resize((5200,round(5200*m.height/m.width)),Image.LANCZOS)
    m.save(O+f'street-{n}.webp',quality=84,method=6)
