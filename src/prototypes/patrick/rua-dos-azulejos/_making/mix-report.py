"""Loudness (short-term LUFS) of each track where it sounds, against the street under it, plus balance of pitch and peaks."""
import sys,json,os,numpy as np
from numpy.fft import rfft,irfft,rfftfreq
SR=44100; d=sys.argv[1]; takes=(sys.argv[2] if len(sys.argv)>2 else 'day,golden,dusk,night').split(',')
def rd(n): return np.fromfile(f'{d}/{n}.f32',np.float32).reshape(-1,2).astype(float)
def K(x): # K-weighting by its response
    f=rfftfreq(len(x),1/SR); s=2j*np.pi*f
    hp=(s**2)/(s**2+s*2*np.pi*38.1/0.5+(2*np.pi*38.1)**2); w=2*np.pi*1682; A=10**(4/40); Q=.7072
    sh=A*(A*s**2+np.sqrt(A)/Q*w*s+w*w)/(s**2+np.sqrt(A)/Q*w*s+A*w*w)
    return irfft(rfft(x,axis=0)*(abs(hp)*abs(sh))[:,None],len(x),axis=0)
def L(x): return -0.691+10*np.log10((x**2).mean(0).sum()+1e-12)
def bands(x):
    P=(abs(rfft(x,axis=0))**2).sum(1); f=rfftfreq(len(x),1/SR); t=P.sum()+1e-20
    return ' '.join(f'{10*np.log10(P[(f>=a)&(f<b)].sum()/t+1e-9):5.0f}' for a,b in((20,120),(120,400),(400,1200),(1200,4000),(4000,9000),(9000,20000)))
for t in takes:
    clips=json.load(open(f'{d}/{t}.json')); tr={k:K(rd(f'{t}-{k}')) for k in('street','passing','guitar','reverb') if os.path.exists(f'{d}/{t}-{k}.f32')}
    allx=rd(t); ka=K(allx); w=3*SR; st=np.array([L(ka[i:i+w]) for i in range(0,len(ka)-w,SR)])
    print(f'\n== {t}: whole {L(ka):.1f} LUFS, quietest-loudest 3 s {st.min():.1f} to {st.max():.1f}, peak {20*np.log10(abs(allx).max()):.1f} dBFS')
    s=tr['street']; print(f'  {"street":18s}{L(s[8*SR:]):6.1f}                bands {bands(rd(t+"-street"))}   (20-120 -400 -1.2k -4k -9k -20k)')
    for c in clips:
        if c['track']=='street': continue
        a,b=int(c['at']*SR),int(min(120,c['at']+c['seconds'])*SR); x=tr[c['track']][a:b]; k=int(.4*SR)
        m=np.array([L(x[i:i+k]) for i in range(0,max(1,len(x)-k),k//2)]); g=m[m>m.max()-12]; loud=10*np.log10((10**(g/10)).mean())
        under=L(s[a:b]); rv=L(tr['reverb'][a:b]); print(f'  {c["label"]:18s}{loud:6.1f}  over street {loud-under:+5.1f}  reverb {rv-loud:+5.1f}  spread {np.percentile(g,95)-np.percentile(g,10):4.1f}  bands {bands(rd(t+"-"+c["track"])[a:b])}')
