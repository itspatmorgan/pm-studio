import numpy as np,os
from PIL import Image
A='flat/'; O='new/'
W,H,P=960,1280,48
L=lambda p:np.asarray(Image.open(p).convert('RGB')).astype(float)/255
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
def blur(a,r):
    """Three running averages, which come to a Gaussian."""
    k=max(1,int(round(r)))
    for _ in range(3):
        for ax in (0,1):
            p=[(0,0)]*a.ndim; p[ax]=(k+1,k); q=np.cumsum(np.pad(a,p,mode='edge'),ax)
            n=a.shape[ax]; a=(np.take(q,np.arange(2*k+1,n+2*k+1),ax)-np.take(q,np.arange(0,n),ax))/(2*k+1)
    return a
yy,xx=np.mgrid[0:H,0:W]
M=np.asarray(Image.open('../end/matte-start.png')).astype(float)/255
M[M<.06]=0
cap=755
tree=M*(xx<400)*(yy<536)
# faint specks are clouds, not leaves
tree=np.where(blur((tree>.5).astype(float)[...,None],5)[...,0]>.01,tree,0)
wall=np.maximum(sm(cap-1.5,cap+.5,yy),M*(xx>795)*((yy<160)|(xx>=851)))
def wallmask(w):
    return wall if w==960 else np.hstack([np.maximum(sm(cap-1.5,cap+.5,yy[:,:400]),0),wall[:,600:]])[:, :720]
city=M*(yy>=536)*(xx<853)*(yy<cap+8)
# Only what stands on the skyline is city: bits of cloud and thin bars beside the castle go back to the sky.
solid=city>.5; top=np.full(W,H)
for x in range(W):
    col=solid[:,x]; run=0
    for y in range(cap,535,-1):           # up from the wall until the first real gap
        if col[y]: run=0; top[x]=y
        else:
            run+=1
            if run>6: break
for x0,x1 in ((86,100),(240,256)):
    edge=max(int(np.median(top[x0-8:x0-2])),int(np.median(top[x1+2:x1+8])))-3; top[x0:x1]=np.maximum(top[x0:x1],edge)
city=city*(yy>=top[None]-2)
def sky_of(c,a):
    """The sky with everything in front of it filled in from around it."""
    ok=(a<.02).astype(float); ok=1-np.clip(blur((1-ok)[...,None],2)[...,0]*6,0,1); ok=ok[...,None]
    out=None
    for r in (6,16,40,90):
        w=blur(ok,r); f=blur(c*ok,r)/np.maximum(w,1e-5); t=np.clip(w*5,0,1)
        out=f*1.0 if out is None else out*(1-keep)+f*keep
        keep=1-t if r==6 else keep*(1-t)
    w=blur(ok,150); last=blur(c*ok,150)/np.maximum(w,1e-6); out=out*(1-keep)+last*keep
    row=np.array([np.median(c[y][ok[y,:,0]>.5],0) if (ok[y,:,0]>.5).sum()>20 else [np.nan]*3 for y in range(H)])
    good=~np.isnan(row[:,0]); row=np.stack([np.interp(np.arange(H),np.arange(H)[good],row[good,i]) for i in range(3)],1)[:,None]
    far=(1-np.clip(blur(ok,30)*4,0,1)); out=out*(1-far)+row*far
    grain=np.random.default_rng(3).normal(0,.005,(H,W,1))
    return c*ok+(np.clip(out,0,1)+grain)*(1-ok)
def put(rgb,a,n,box,q=84):
    x0,y0,x1,y1=box; p=np.dstack([np.clip(rgb,0,1),a])[y0:y1,x0:x1]; p=(p*255+.5).astype('uint8'); p[p[...,3]==0]=0
    Image.fromarray(p).save(f'{O}{n}.webp',quality=q,method=6,alpha_quality=90)
pad=lambda a:np.pad(a,((0,0),(P,P))+((0,0),)*(a.ndim-2),mode='reflect')
for light in ('day','golden','dusk','night'):
    c=L(f'{A}street-start-wide-{light}.jpg'); every=np.maximum(np.maximum(tree,city),wall)
    s=sky_of(c,np.maximum(M*(~((xx>400)&(xx<795)&(yy<530))),wall))
    un=lambda a:np.clip((c-(1-a[...,None])*s)/np.maximum(a[...,None],.2),0,1)
    if light in('day','golden'): s=blur(s,4)+np.random.default_rng(3).normal(0,.005,(H,W,1))   # no flecks in the clouds
    # sky: low and wide, with room to drift
    im=Image.fromarray((np.clip(pad(s)[:800],0,1)*255+.5).astype('uint8')); im.save(f'{O}street-start-{light}-sky.webp',quality=86,method=6)
    cc=un(city); a=city.copy()
    cc[:,847:]=cc[:,846:846-(W-847):-1]; a[:,847:]=a[:,846:846-(W-847):-1]   # on behind the pillar
    put(pad(cc),pad(a),f'street-start-{light}-city',(0,536,W+2*P,763),86)
    soft=blur(tree[...,None],1); near=blur(un(tree)*tree[...,None],1)/np.maximum(soft,1e-3)
    continue
    put(near,np.clip(soft[...,0],0,1),f'street-start-{light}-branch',(0,0,352,536),84)
    for w,n in ((960,'street-start-wide'),(720,'street-start')):
        m=wallmask(w)
        for b in ('','-blank'):
            p=L(f'{A}{n}-{light}{b}.jpg'); ss=s[:,:w] if w==960 else np.hstack([s[:,:400],s[:,600:960]])[:,:720]
            rgb=np.clip((p-(1-m[...,None])*ss)/np.maximum(m[...,None],.2),0,1)
            put(rgb,m,f'{n}-{light}-wall{b}',(0,0,w,H),82)
    if light in('golden','night'):
        Image.fromarray((np.clip(s,0,1)*255).astype('uint8')).save(f's-{light}.png')
