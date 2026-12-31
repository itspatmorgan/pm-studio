"""Takes the ticks out of a street recording. Any burst shorter than about 30 ms is brought down to the level of the sound on both sides of it, band by band. Nothing else is touched, so this can't leave holes as noise removal does."""
import numpy as np
from tick import rd,SR
def side(E,k,gap):
    """The louder-of-both-sides usual level around each moment: a burst stands over it, an onset or a steady sound doesn't."""
    P=np.pad(E,((k,k),(0,0)),mode='edge'); W=np.lib.stride_tricks.sliding_window_view(P,2*k+1,axis=0)
    return np.maximum(np.median(W[...,:k-gap],-1),np.median(W[...,k+gap+1:],-1))
def pass_(x,n,ms,gapms,lo,hi,room):
    h=n//4; w=np.sqrt(np.hanning(n+1)[:n]); pad=np.pad(x,(n,n+(-len(x))%h)); F=np.fft.rfft(np.lib.stride_tricks.sliding_window_view(pad,n)[::h]*w,axis=1)
    q=np.fft.rfftfreq(n,1/SR); P=np.abs(F)**2; b=max(1,int(600/(q[1]-q[0]))) if n<512 else 3
    c=np.cumsum(np.pad(P,((0,0),(b//2+1,b-b//2-1+0)),mode='edge'),1); E=(c[:,b:]-c[:,:-b])/b if b>1 else P; E=E[:,:P.shape[1]]
    if E.shape[1]<P.shape[1]: E=np.pad(E,((0,0),(0,P.shape[1]-E.shape[1])),mode='edge')
    k=int(ms/1000*SR/h); gap=max(2,int(gapms/1000*SR/h)); dB=10*np.log10(E+1e-14)
    out=np.empty_like(dB)
    for i in range(0,len(dB),4000):
        a,z=max(0,i-k),min(len(dB),i+4000+k); out[i:i+4000]=side(dB[a:z],k,gap)[i-a:i-a+4000]
    over=np.maximum(0,dB-out-room); g=10**(-over/20); on=np.clip((q-lo)/(lo*.3),0,1)*(q<hi); g=1-(1-g)*on
    Y=np.fft.irfft(F*g,n,axis=1)*w; y=np.zeros(len(pad)); 
    for s in range(4): 
        z=Y[s::4].reshape(-1); y[s*h:s*h+len(z)]+=z
    return (y/2)[n:n+len(x)]
def smooth(x):
    y=np.empty_like(x)
    for c in range(x.shape[1]):
        z=x[:,c]
        z=pass_(z,128,60,12,1200,22050,2.5); z=pass_(z,256,90,16,900,22050,3); z=pass_(z,1024,300,50,120,1200,6)
        y[:,c]=z
    return y
