"""Share of small pieces of the sound, 300 Hz to 9 kHz, that drop far below their neighbours: an encoder's holes. Plain noise has almost none."""
import sys,numpy as np
from crackle import rd,SR
def holes(x,a=300,b=9000):
    n=1024; W=np.hanning(n); F=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x,n)[::512]*W,axis=1))**2; q=np.fft.rfftfreq(n,1/SR); F=F[:,(q>a)&(q<b)]; k=F.shape[1]//8*8
    B=10*np.log10(F[:,:k].reshape(len(F),-1,8).mean(2)+1e-14); B=B[:len(B)//2*2].reshape(-1,2,B.shape[1]).mean(1)
    r=8; P=np.pad(B,((r,r),(0,0)),mode='edge'); m=np.median(np.lib.stride_tricks.sliding_window_view(P,2*r+1,axis=0),-1)
    return 100*((B-m)<-9).mean()
if __name__=='__main__':
    print('plain noise  %.2f%%'%holes(np.random.default_rng(0).normal(0,.02,SR*40)))
    for f in sys.argv[1:]:
        x=rd(f,0,60); print(f[-34:].ljust(35),'holes %.2f%%'%holes(x[:,0]), '| 3-9k %.2f%%'%holes(x[:,0],3000,9000))
