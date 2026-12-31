import os,sys,subprocess,numpy as np
from pops import pops
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'clean.py')).read(); exec(src[:src.index("# the street")])
def declick(x,low=500,full=1400,keep=1.25,N=1024,HOP=128):
    W=np.hanning(N+1)[:-1]**.5; x0=len(x); x=np.vstack([np.zeros((N,2)),x,np.zeros((N+HOP*8,2))]); n=(len(x)-N)//HOP+1
    F=np.stack([np.fft.rfft(x[i*HOP:i*HOP+N]*W[:,None],axis=0) for i in range(n)]); M=np.sqrt((abs(F)**2).sum(2)); q=np.fft.rfftfreq(N,1/SR)
    at=lambda k:M[np.clip(np.arange(n)+k,0,n-1)]
    after=np.median(np.stack([at(k) for k in range(8,32,3)]),0); before=np.median(np.stack([at(-k) for k in range(8,26,3)]),0)
    ref=np.maximum(after,before); ref=(np.pad(ref,((0,0),(1,1)),mode='edge')); ref=np.maximum(ref[:,1:-1],.7*np.maximum(ref[:,:-2],ref[:,2:]))
    g=np.minimum(1,keep*ref/(M+1e-9)); mix=np.clip((np.log(np.maximum(q,1))-np.log(low))/(np.log(full)-np.log(low)),0,1); g=g**mix[None]
    g=(np.pad(g,((1,1),(0,0)),mode='edge')); g=np.minimum(g[1:-1],(g[:-2]+g[2:])/2)
    y=np.zeros_like(x)
    for i in range(n): y[i*HOP:i*HOP+N]+=np.fft.irfft(F[i]*g[i][:,None],N,axis=0)*W[:,None]
    return y[N:N+x0]/(N/HOP/2)
def bursts(x,lo=2000):
    """Short bright bursts, and how far each stands over what rings after it."""
    m=x.mean(1); X=np.fft.rfft(m); q=np.fft.rfftfreq(len(m),1/SR); h=np.fft.irfft(X*(q>lo)*(q<12000),len(m)); k=220; e=10*np.log10((h[:len(h)//k*k].reshape(-1,k)**2).mean(1)+1e-12)
    out=[]
    for i in range(12,len(e)-20):
        if e[i]>=e[i-3:i+4].max() and e[i]>-70: out.append((i*k/SR,e[i]-max(np.median(e[i+5:i+16]),np.median(e[i-11:i-3])),e[i]))
    return [o for o in out if o[1]>8]
if __name__=='__main__':
    x=rd('cand/568316.mp3'); y=declick(x)
    for n,v in(('original',x),('repaired',y),('repaired twice',declick(y))):
        b=bursts(v); print(n.ljust(15),'bursts',len(b),'median excess %.0f dB'%(np.median([o[1] for o in b]) if b else 0),'worst %.0f'%max([o[1] for o in b]+[0]),'AR pops',len(pops(v.mean(1)+np.random.default_rng(0).normal(0,1e-5,len(v)))),'rms %.1f'%(20*np.log10(np.sqrt((v**2).mean()))))
    d=x-y; print('removed, rms %.1f dB'%(20*np.log10(np.sqrt((d**2).mean()))))
    wr(y,'rep.m4a'); wr(x,'orig.m4a'); wr(d,'removed.m4a')
