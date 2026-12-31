# The opening's layers in the rain, at the same angle as exploded.py draws them dry, for the Visual Breakdown.
# Run from hosted-media/. The house's rain layers (pictures/exploded/rain-*.webp) are screenshots of the street at blue
# hour, with the rain's own layers (rainFall, puddle, sunWashOverlay, wetSheen) hidden one after another.
from PIL import Image
P,O='pictures/','pictures/exploded/'
H=1280; X,Y=.82,-.24; K=.8; MARGIN=60
op=lambda f:Image.open(f).convert('RGBA')
def scene(w): return Image.new('RGBA',(w+MARGIN*2,H))
def put(s,m,x,y): s.alpha_composite(m,(max(0,round(x)+MARGIN),max(0,round(y))),(max(0,-round(x)-MARGIN),max(0,-round(y)))); return s
def angled(s,name):
    w,h=s.size; up=-Y*w; W2,H2=round(w*X*K),round((h+up)*K)
    s.transform((W2,H2),Image.AFFINE,(1/(X*K),0,0, -Y/(X*K),1/K,-up),Image.BICUBIC).save(O+name+'.webp',quality=88,alpha_quality=95,method=6)
    print(name,W2,H2)
W=960; l='street-start-golden-rain-'
sky,city,wall=op(P+l+'sky.webp'),op(P+l+'city.webp'),op(P+'street-start-wide-golden-rain-wall.webp')
b=op(P+l+'branch.webp'); b=b.resize((round(b.width*1.08),round(b.height*1.08)),Image.LANCZOS); b=b.crop((round(b.width*.03),5,b.width,b.height))
layers=[(sky,-48,0),(city,-48,.41875*H),(wall,0,0),(b,0,0)]
for i,(name,(m,x,y)) in enumerate(zip(['sky','city','wall','branch'],layers),1): angled(put(scene(W),m,x,y),f'opening-rain-{i}-{name}')
whole=scene(W)
for m,x,y in layers: put(whole,m,x,y)
whole.crop((MARGIN,0,MARGIN+W,H)).convert('RGB').save(O+'opening-rain-together.webp',quality=88,method=6)
Image.open('originals/rain/start-golden.jpg').convert('RGB').save(O+'opening-rain-relit.webp',quality=88,method=6)
