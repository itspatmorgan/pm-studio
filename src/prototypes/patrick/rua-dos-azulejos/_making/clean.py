import subprocess,numpy as np
SR=44100;N=2048;H=512;win=np.sqrt(np.hanning(N+1)[:N]); q=np.fft.rfftfreq(N,1/SR)
def rd(f,ss=0,t=9999): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(ss),'-t',str(t),'-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def wr(x,f):
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','aac','-b:a','128k','-movflags','+faststart',f],input=x.astype(np.float32).tobytes(),check=True)
def stft(x):
    p=np.pad(x,(N,N)); n=(len(p)-N)//H+1; return np.stack([np.fft.rfft(p[i*H:i*H+N]*win) for i in range(n)]),len(x)
def istft(Z,L):
    o=np.zeros(len(Z)*H+N); w=np.zeros_like(o)
    for i,z in enumerate(np.fft.irfft(Z,N)): o[i*H:i*H+N]+=z*win; w[i*H:i*H+N]+=win**2
    return (o/np.maximum(w,1e-6))[N:N+L]
def box(a,k,ax):
    if k<1: return a
    p=[(0,0),(0,0)]; p[ax]=(k+1,k); c=np.cumsum(np.pad(a,p,mode='edge'),ax); n=a.shape[ax]
    return (np.take(c,np.arange(2*k+1,n+2*k+1),ax)-np.take(c,np.arange(n),ax))/(2*k+1)
def clean(x,noise_of,over,floor,st=2,sf=2,pt=1):
    Zs=[stft(x[:,c]) for c in (0,1)]; P=sum(abs(z)**2 for z,_ in Zs)/2
    Ps=box(box(P,pt,0),pt,1); n=noise_of(box(box(P,3,0),3,1)); f=10**(floor/20)
    g=np.maximum(f,1-over*n/np.maximum(Ps,1e-14));
    g=np.exp(box(box(np.log(g),st,0),sf,1))       # smooth, so nothing twinkles
    return np.stack([istft(z*g,L) for z,L in Zs],1)
rms=lambda x:np.sqrt((x**2).mean())
def band(x,a,b):
    X=np.fft.rfft(x.mean(1)); r=np.fft.rfftfreq(len(x),1/SR); return np.sqrt((abs(X[(r>=a)&(r<b)])**2).sum()*2)/len(x)
def lowpass(x,f,order=2):
    X=np.fft.rfft(x,axis=0); r=np.fft.rfftfreq(len(x),1/SR)[:,None]; return np.fft.irfft(X/np.sqrt(1+(r/f)**(2*order)),len(x),axis=0)
# the street: its steady wash, followed as it swells and fades
def wash(P):
    k=int(1.5*SR/H); idx=np.arange(0,len(P),12); m=np.stack([np.percentile(P[max(0,i-k):i+k+1],30,0) for i in idx])
    return np.stack([np.interp(np.arange(len(P)),idx,m[:,j]) for j in range(P.shape[1])],1)
fl=np.interp(q,[0,400,1500,22050],[-2,-3,-7,-8])[None]
def tilt(x):
    # the hissy top rolled off, as it is for a street heard from a window
    X=np.fft.rfft(x,axis=0); r=np.fft.rfftfreq(len(x),1/SR); return np.fft.irfft(X*(10**(np.interp(np.log2(r+1),np.log2([1,700,2000,4000,7000,12000,22050]),[0,0,-4,-8,-13,-22,-40])/20))[:,None],len(x),axis=0)
for b in ('morning','evening'):
    x=rd(f'old/{b}.m4a'); y=tilt(clean(x,wash,1.0,fl,7,10,4)); y*=min(rms(x)/rms(y),10**(2/20)); wr(y,f'clean/{b}.m4a')
fg=np.interp(q,[0,300,1500,4000,22050],[-8,-10,-16,-22,-26])[None]
for i,(a,t) in enumerate(((92.3,15.4),(112.3,13.4),(135.7,15.6)),1):
    x=rd('544006.mp3',a-1,t+2); y=clean(x,lambda P:np.percentile(P,12,0)[None]*np.ones((len(P),1)),2.0,fg)[SR:SR+int(t*SR)]
    r=np.fft.rfftfreq(len(y),1/SR)[:,None]; y=np.fft.irfft(np.fft.rfft(y,axis=0)/np.sqrt(1+(130/np.maximum(r,1))**4),len(y),axis=0); y=lowpass(y,6500)
    o=rd(f'old/guitarra-{i}.m4a'); y*=band(o,300,1500)/band(y,300,1500)
    e=np.ones(len(y)); k=int(.5*SR); e[:k]=np.sin(np.linspace(0,np.pi/2,k))**2; k=int(2.2*SR); e[-k:]=np.cos(np.linspace(0,np.pi/2,k))**2
    wr(y*e[:,None],f'clean/guitarra-{i}.m4a')
