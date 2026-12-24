"""Makes what a record plays from its song's stems.

    python3 _making/song.py <record> <folder of songs>

It reads SONG in _records/<record>/making.py and writes into that record's folder: hosted-media/mix.m4a, the instruments
in hosted-media/parts, and measured.json. Needs ffmpeg and numpy.

An instrument's file carries its own share of the song's reverb and delay, so the files add up to the mix. measured.json
has how much of each instrument there is through the song, and the level and lateness that make the sum match the mix.
"""
import json, os, subprocess, sys
import numpy as np
from record import read

SR=44100;W=4096;H=1024
def rd(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,2).T.copy()
def put(cmd,y): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac','2','-ar',str(SR),'-i','-',*cmd],input=y.T.astype(np.float32).tobytes(),check=True)
win=np.sqrt(np.hanning(W+1)[:-1]).astype(np.float32)
def st(x):
    x=np.pad(x,(W,W)); n=(len(x)-W)//H+1
    return np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,W)[::H][:n]*win,axis=1).astype(np.complex64)
def ist(X,L):
    f=np.fft.irfft(X,W,axis=1).astype(np.float32)*win; o=np.zeros((len(f)-1)*H+W,np.float32)
    for k in range(4): 
        for i in range(k,len(f),4): o[i*H:i*H+W]+=f[i]
    return o[W:W+L]/2

def split(stem,G,R):
    """Each instrument with its share of every return, by how loud it has lately been in each band of pitch."""
    dry={k:sum(rd(stem(n)) for n in v) for k,v in G.items()}
    L=min(x.shape[1] for x in dry.values()); names=list(G)
    P=np.stack([sum(np.abs(st(dry[k][c,:L]))**2 for c in (0,1)) for k in names])
    wet={k:np.zeros((2,L),np.float32) for k in names}
    F=W//2+1; edges=np.unique(np.round(np.geomspace(1,F,25)).astype(int)); edges[0]=0
    for r in R:
        x=rd(stem(r))[:,:L]; X=[st(x[c]) for c in (0,1)]; Y=sum(np.abs(v)**2 for v in X)
        best=None
        M=np.zeros_like(P)
        cand={}
        for tau in (0.15,0.4,0.9,1.8):
            a=np.exp(-H/SR/tau); E=np.zeros_like(P); s=np.zeros((len(names),F),np.float32)
            for t in range(P.shape[1]): s=a*s+P[:,t]; E[:,t]=s
            cand[tau]=E
        used=[]
        for lo,hi in zip(edges[:-1],edges[1:]):
            y=np.sqrt(Y[:,lo:hi].sum(1)); fit=None
            for tau,E in cand.items():
                A=E[:,:,lo:hi].sum(2); w=np.ones(len(names))*y.dot(y)/max(1e-20,(A.sum(0)).dot(y*0+1))/1
                y2=y**2+1e-12; w=np.full(len(names),y2.sum()/max(A.sum(),1e-20))
                for _ in range(200):       # Itakura-Saito, so quiet tails count as much as loud notes
                    m=w@A+1e-12; w=w*np.sqrt((A@(y2/m**2))/np.maximum(A@(1/m),1e-20))
                m=w@A+1e-12; cost=float(np.mean(y2/m-np.log(y2/m)))
                if fit is None or cost<fit[0]: fit=(cost,tau,w)
            used.append(fit[1]); M[:,:,lo:hi]=fit[2][:,None,None]*cand[fit[1]][:,:,lo:hi]
        M/=M.sum(0)+1e-20
        share=[float((M[i]*Y).sum()/Y.sum()) for i in range(len(names))]
        parts=[np.stack([ist(M[i]*X[c],L) for c in (0,1)]) for i in range(len(names))]
        # whatever rounding leaves goes to the largest part, so the sum is the original
        parts[int(np.argmax(share))]+=x-sum(parts)
        for i,k in enumerate(names): wet[k]+=parts[i]
    return {k:0.9*dry[k][:,:L]+wet[k] for k in names},L

def hall(rt,seconds,seed=4):
    n=int(seconds*SR); r=np.random.default_rng(seed); t=np.arange(n)/SR; f=np.fft.rfftfreq(n,1/SR); h=np.zeros((2,n))
    # Highs die sooner than lows, as they do in a room.
    for lo,hi,k in ((60,250,1.05),(250,800,1.),(800,2500,.8),(2500,6000,.5),(6000,12000,.28)):
        X=np.fft.rfft(r.standard_normal((2,n)),axis=1); X*=((f>=lo)&(f<hi)); h+=np.fft.irfft(X,n,axis=1)*10**(-3*t/(rt*k))
    on=np.minimum(1,t/.03); return h*on
def rung(parts,L,rt,extra,drop):
    """parts: name -> (2,L). Returns each lengthened by `extra` seconds; the song itself is untouched until its last second."""
    E=int(extra*SR); W=int(4*SR); H=hall(rt,extra); total=sum(parts.values())
    N=1<<int(np.ceil(np.log2(W+H.shape[1]))); FH=np.fft.rfft(H,N,axis=1)
    wet={k:np.fft.irfft(np.fft.rfft(p[:,L-W:L],N,axis=1)*FH,N,axis=1)[:,:W+E] for k,p in parts.items()}
    rms=lambda x:np.sqrt((x**2).mean())
    g=rms(total[:,L-int(1.2*SR):L])*10**(-drop/20)/rms(sum(wet.values())[:,W:W+int(.3*SR)])
    ramp=np.ones(W+E); R=int(.9*SR); ramp[:W-R]=0; ramp[W-R:W]=np.sin(np.linspace(0,np.pi/2,R))**2
    ramp[-SR:]*=np.cos(np.linspace(0,np.pi/2,SR))**2
    out={}
    for k,p in parts.items():
        y=np.zeros((2,L+E)); y[:,:L]=p[:,:L]; y[:,L-int(.03*SR):L]*=np.linspace(1,0,int(.03*SR)); y[:,L-W:]+=wet[k]*g*ramp; out[k]=y.astype(np.float32)
    return out

def moves(f,upto):
    """How much of an instrument there is every two seconds, 0 to 1, averaged over about four so that no beat shows.
    It is measured `upto` where the song itself stops: a fader rests where it is while the last notes ring."""
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','8000','-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout
    x=np.frombuffer(b,np.float32).astype(float)[:int(upto*8000)]; w=4000; k=len(x)//w; e=(x[:k*w].reshape(k,w)**2).mean(1)
    h=.5+.5*np.cos(np.pi*np.arange(-4,5)/5); r=np.sqrt(np.convolve(np.pad(e,4,mode='edge'),h/h.sum(),'valid'))
    loud=np.sort(r[r>r.max()*.2]); v=np.minimum(1,r/loud[int(len(loud)*.7)])**.7
    return [0 if a<.05 else float(f'{a:.2f}') for a in v[::4]]
def measure(out,names,seconds):
    m=rd(os.path.join(out,'mix.m4a')); at=lambda k:os.path.join(out,'parts',k+'.aac'); p=[rd(at(k)) for k in names]; L=min(x.shape[1] for x in p); p=sum(x[:,:L] for x in p)
    a,n=4000000,1<<21; c=np.abs(np.fft.irfft(np.fft.rfft(m[0,a:a+n])*np.conj(np.fft.rfft(p[0,a:a+n])))); lag=int(np.argmax(c)); lag-=n if lag>n//2 else 0
    q=np.roll(p[:,a:a+n],lag,1)[:,5000:-5000]; r=m[:,a:a+n][:,5000:-5000]
    return {'level':round(float((q*r).sum()/(q*q).sum()),3),'late':-lag/SR,'moves':{k:moves(at(k),seconds) for k in names}}
def written(measured):
    """One line for each instrument, so a change to one can be read."""
    lines=',\n'.join(f'    "{k}": [{", ".join(f"{a:g}" for a in v)}]' for k,v in measured['moves'].items())
    return f'{{\n  "level": {measured["level"]},\n  "late": {measured["late"]},\n  "moves": {{\n{lines}\n  }}\n}}\n'
def make(folder,song,songs):
    stem=lambda n:os.path.join(songs,song['stems']+n+'.wav')
    out=os.path.join(folder,'hosted-media'); os.makedirs(os.path.join(out,'parts'),exist_ok=True)
    whole,L=split(stem,song['parts'],song['returns'])
    rings=song['rings']; new=rung(whole,L,*rings) if rings else whole
    for k,y in new.items(): put(['-c:a','aac','-b:a','128k','-f','adts',os.path.join(out,'parts',k+'.aac')],y)
    record=['-c:a','aac','-b:a','224k','-movflags','+faststart',os.path.join(out,'mix.m4a')]
    if song['finish']: put(['-af',song['finish'],'-ar','48000',*record],sum(new.values()))
    else:
        # The stems as they were exported, 1 dB down.
        m=sum(rd(stem(n)) for n in sorted([n for v in song['parts'].values() for n in v]+song['returns']))*10**(-1/20)
        if rings:
            mix=sum(new.values()); old=sum(whole.values()); g=(m[:,:L]*old).sum()/(old**2).sum()
            y=mix*g; Q=L-int(.95*SR); y[:,:Q]=m[:,:Q]; y[:,Q:L]=m[:,Q:L]+((mix[:,:L]-old)*g)[:,Q:L]; put(record,y)
        else: put(['-af','apad=pad_dur=3.5',*record],m)
    open(os.path.join(folder,'measured.json'),'w').write(written(measure(out,list(song['parts']),L/SR)))
if __name__=='__main__':
    folder,made=read(sys.argv[1]); make(folder,made['SONG'],sys.argv[2]); print('Made the song in',folder)
