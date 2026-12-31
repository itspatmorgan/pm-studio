import subprocess,numpy as np,sys
def rd(f,a=0,t=9999): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(t),'-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def pops(x,th=12):
    """Samples a linear predictor can't explain, far above their surroundings: crackle and pops, not plucks."""
    n=2048;p=32;res=np.zeros(len(x))
    for i in range(p,len(x)-n,n):
        s=x[i:i+n]; r=np.array([(s[:n-k]*s[k:]).sum() for k in range(p+1)]); r[0]=r[0]*1.0001+1e-9
        R=r[abs(np.subtract.outer(np.arange(p),np.arange(p)))]; a=np.linalg.solve(R,r[1:])
        e=x[i:i+n].copy()
        for k in range(p): e-=a[k]*x[i-k-1:i-k-1+n]
        m=np.median(abs(e))/.6745+1e-9; res[i:i+n]=abs(e)/m
    j=np.where(res>th)[0]; return j[np.insert(np.diff(j)>441,0,True)] if len(j) else j
if __name__=='__main__':
    for f in sys.argv[1:]:
        x=rd(f); j=pops(x); print(f.ljust(24),'%.0fs'%(len(x)/44100),'peak %.2f'%abs(x).max(),'samples at peak',int((abs(x)>abs(x).max()*.995).sum()),'pops/s %.2f'%(len(j)/(len(x)/44100)),(j[:10]/44100).round(2))
