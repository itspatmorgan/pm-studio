"""Makes what the room plays from a song's stems: its whole mix, and its instruments one by one for the mixing board.

    python3 songs.py <folder of songs> <work folder> [ocean noir childs-play]

The folder of songs has one folder of WAV stems for each song. Needs ffmpeg and numpy. Copy what it writes over
hosted-media/records and hosted-media/parts. For another record, add it to SONGS.

An instrument's file carries its own share of the song's reverb and delay, so the files add up to the mix. Ocean and Noir
were exported without their last seconds of reverb: `rings` makes those from the last notes, through a decaying hall.
"""
import os, subprocess, sys
import numpy as np

SONGS = {
    'ocean': {
        'stems': 'Ocean of Memories/Ocean of Memories ',
        'parts': {'piano': ['6 Upright Piano - High', '7 Upright Piano'], 'guitar': ['8 Guitar - Sampled', '11 Guitar'], 'strings': ['1 Tron Strings - 360'], 'bass': ['12 Slapped Bass'], 'percussion': ['13 Percussion']},
        'returns': ['A-Convolution Reverb', 'B-Delay'],
        # The hall's decay, the seconds it adds, and how far under the last notes it starts, in dB.
        'rings': (3.6, 6.4, 7),
    },
    'noir': {
        'stems': 'Noir/Noir - ',
        'parts': {'horns': ['2 Trumpet', '5 Clarinet'], 'keys': ['6 Noir Keys', '7 Keys'], 'bells': ['1 Bells'], 'bass': ['8 Bass 1', '9 808'], 'drums': ['10 Drums']},
        'returns': ['A-Bright Long Verb', 'B-Delay'],
        'rings': (4.2, 6.5, 7),
    },
    'childs-play': {
        'stems': 'Childs Play/childs-play ',
        'parts': {'keys': ['4 Keys'], 'pad': ['7 Pad'], 'synths': ['1 Lead Synth', '2 Synth Arp', '3 Synth Arp'], 'bass': ['8 Bass'], 'percussion': ['11 Percussion']},
        'returns': ['A-Convolution Reverb', 'B-Delay'],
        'rings': None,
    },
}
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

def make(name,songs,work):
    song=SONGS[name]; stem=lambda n:os.path.join(songs,song['stems']+n+'.wav')
    out=os.path.join(work,'parts',name); os.makedirs(out,exist_ok=True); os.makedirs(os.path.join(work,'records'),exist_ok=True)
    whole,L=split(stem,song['parts'],song['returns'])
    rings=song['rings']; new=rung(whole,L,*rings) if rings else whole
    for k,y in new.items(): put(['-c:a','aac','-b:a','128k','-f','adts',os.path.join(out,k+'.aac')],y)
    record=['-c:a','aac','-b:a','224k','-movflags','+faststart',os.path.join(work,'records',name+'.m4a')]
    if name=='ocean': put(['-af','volume=8.8dB,alimiter=limit=0.8:level=false','-ar','48000',*record],sum(new.values())); return
    # The other two are the stems as they were exported, 1 dB down.
    m=sum(rd(stem(n)) for n in sorted([n for v in song['parts'].values() for n in v]+song['returns']))*10**(-1/20)
    if not rings: put(['-af','apad=pad_dur=3.5',*record],m); return
    mix=sum(new.values()); old=sum(whole.values()); g=(m[:,:L]*old).sum()/(old**2).sum()
    y=mix*g; Q=L-int(.95*SR); y[:,:Q]=m[:,:Q]; y[:,Q:L]=m[:,Q:L]+((mix[:,:L]-old)*g)[:,Q:L]
    put(record,y)
if __name__=='__main__':
    songs,work,*names=sys.argv[1:]
    for name in names or SONGS: make(name,songs,work); print(name,'made')
