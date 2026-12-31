import sys,subprocess,numpy as np
SR=44100
def rd(f,a=0,t=400): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(t),'-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2).astype(float)
def events(ch,lo,hi,th):
    X=np.fft.rfft(ch); q=np.fft.rfftfreq(len(ch),1/SR); h=np.fft.irfft(X*((q>lo)&(q<hi)),len(ch)); k=88; e=10*np.log10((h[:len(h)//k*k].reshape(-1,k)**2).mean(1)+1e-13)   # 2 ms
    w=25; pad=np.pad(e,w,mode='edge'); V=np.lib.stride_tricks.sliding_window_view(pad,2*w+1); med=np.median(V,1); up=e-med
    i=np.where((up>th)&(e>=np.pad(e,1,mode='edge')[:-2])&(e>=np.pad(e,1,mode='edge')[2:]))[0]; i=i[np.insert(np.diff(i)>10,0,True)] if len(i) else i
    short=[j for j in i if (up[max(0,j-8):j+9]>th/2).sum()<=6]
    return np.array(short),up,e
def drops(ch):
    k=44; e=10*np.log10((ch[:len(ch)//k*k].reshape(-1,k)**2).mean(1)+1e-13); p=np.pad(e,20,mode='edge'); m=np.median(np.lib.stride_tricks.sliding_window_view(p,41),1); return int(((e-m)<-22).sum())
if __name__=='__main__':
    n=np.random.default_rng(0).normal(0,.02,(SR*60,2))
    for f in ['noise']+sys.argv[1:]:
        x=n if f=='noise' else rd(f); d=len(x)/SR; r=[]
        for nm,ch in(('L',x[:,0]),('R',x[:,1]),('L-R',x[:,0]-x[:,1])):
            r.append(nm+' '+' '.join('%5.2f'%(len(events(ch,a,b,t)[0])/d) for a,b,t in((1000,3000,10),(3000,6000,9),(6000,12000,9))))
        print(f[-26:].ljust(27),'%4ds'%d,' | '.join(r),'| drops',drops(x[:,0]),drops(x[:,1]),'| L/R %.1f %.1f'%tuple(20*np.log10(np.sqrt((x**2).mean(0))+1e-9)))
