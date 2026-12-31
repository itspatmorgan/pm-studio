"""Short sharp sounds: 3 ms bursts above 1.5 kHz that stand over the 60 ms either side. Each channel and the difference alone."""
import sys,subprocess,numpy as np
SR=44100
def rd(f,a=0,t=600): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','quiet','-ss',str(a),'-t',str(t),'-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
H=64; N=128
def env(ch,lo,hi):
    F=np.lib.stride_tricks.sliding_window_view(ch,N)[::H]; P=np.abs(np.fft.rfft(F*np.hanning(N),axis=1))**2; q=np.fft.rfftfreq(N,1/SR); return 10*np.log10(P[:,(q>=lo)&(q<hi)].mean(1)+1e-13)
def ticks(ch,lo,hi,th):
    e=env(ch,lo,hi); k=40; pad=np.pad(e,k,mode='edge'); W=np.lib.stride_tricks.sliding_window_view(pad,2*k+1); side=np.maximum(np.percentile(W[:,:k-3],85,axis=1),np.percentile(W[:,k+4:],85,axis=1))
    d=e-side; i=np.flatnonzero(d>th); keep=[]
    for j in i:
        if not keep or (j-keep[-1])*H/SR>.02: keep.append(j)
        elif d[j]>d[keep[-1]]: keep[-1]=j
    return [(round(j*H/SR,3),round(float(d[j]),1)) for j in keep]
if __name__=='__main__':
    r=np.random.default_rng(0).normal(0,.02,(SR*60,2)); print('white noise'.ljust(22),[round(len(ticks(r[:,0],lo,hi,th))) for lo,hi in((1500,5000),(5000,12000)) for th in(6,9)],'per min, >6 >9 dB, 1.5-5k then 5-12k')
    for f in sys.argv[1:]:
        x=rd(f); m=len(x)/SR/60; row=[]
        for ch in (x[:,0],x[:,1]): row+=[round(len(ticks(ch,lo,hi,th))/m,1) for lo,hi in((1500,5000),(5000,12000)) for th in(6,9)]
        print(f.split('/')[-1].ljust(22),row)
