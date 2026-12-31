import subprocess,re,numpy as np,wave,os,shutil,glob
from an import load
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../hosted-media/sounds/')
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
shutil.rmtree('out',ignore_errors=True); os.makedirs('out'); os.makedirs(P,exist_ok=True)
lv='dynaudnorm=f=2000:g=7:m=12:p=0.5:r=0.07'
ff('-i','raw/morning.mp3','-filter_complex',f'[0]atrim=1.5:69,asetpts=N/SR/TB[a];[0]atrim=117:199,asetpts=N/SR/TB[b];[a][b]acrossfade=d=5:c1=qsin:c2=qsin,highpass=f=90,{lv},highshelf=f=6000:g=-3','-ar','44100','out/morning.wav')
ff('-i','raw/evening.mp3','-af',f'atrim=87:191,asetpts=N/SR/TB,highpass=f=90,{lv},highshelf=f=6000:g=-3','-ar','44100','out/evening.wav')
for name,src,s,e,f,fi,fo in [
 ('quarter','nightbell',110,121.5,'highpass=f=260,lowpass=f=5000',1.2,2.5),
 ('hour','nightbell',122,143.4,'highpass=f=260,lowpass=f=5000',1.2,2),
 ('tram','nightbell',149,186,'highpass=f=70,lowpass=f=3200',7,12),
 ('flute','flute',5.3,15.3,'highpass=f=700,lowpass=f=5200',.4,1.5),
 ('bird-1','mock',10,18,'highpass=f=700',.6,.8),('bird-2','mock',45,53.6,'highpass=f=700',.6,.8),('bird-3','mock2',36.6,41,'highpass=f=700',.6,.6),
 ('kiln','kiln',28,46,'highpass=f=60,lowpass=f=6000',1,2.5)]:
    d=e-s; ff('-i',f'raw/{src}.mp3','-af',f'atrim={s}:{e},asetpts=N/SR/TB,{f},afade=t=in:d={fi}:curve=hsin,afade=t=out:st={d-fo}:d={fo}:curve=hsin','-ar','44100',f'out/{name}.wav')
def st(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float(re.findall(r'I: +(-?[\d.]+) LUFS',o)[-1]), max(float(x) for x in re.findall(r' S: *(-?[\d.]+)',o))
T={'morning':-26,'evening':-27}
for n in ['morning','evening','quarter','hour','tram','flute','bird-1','bird-2','bird-3','kiln']:
    I,S=st(f'out/{n}.wav'); g=T[n]-I if n in T else -24-S
    ff('-i',f'out/{n}.wav','-af',f'volume={g}dB,alimiter=limit=0.7:level=false','-c:a','aac','-b:a','112k' if n in T else '96k','-movflags','+faststart',f'out/{n}.m4a')
    print(n,f'gain {g:.1f}','I %s Smax %s'%st(f'out/{n}.m4a'))
def band(a,lo,hi):
    F=np.fft.rfft(a); fr=np.fft.rfftfreq(len(a),1/44100); F*=1/np.sqrt(1+(lo/np.maximum(fr,1))**4)/np.sqrt(1+(fr/hi)**4); return np.fft.irfft(F,len(a)).astype(np.float32)
def touch(name,src,s,e,lo,hi,fi,fo,peak=.35):
    a=band(load(f'raw/{src}.mp3')[int((s-.1)*44100):int((e+.1)*44100)],lo,hi)[4410:-4410].copy()
    i=int(fi*44100);o=int(fo*44100); a[:i]*=np.linspace(0,1,i); a[-o:]*=np.linspace(1,0,o)**2; a*=peak/np.abs(a).max()
    w=wave.open(f'out/t_{name}.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(44100);w.writeframes((a*32767).astype('<i2').tobytes());w.close()
    shutil.copy(f'out/t_{name}.wav',P+name+'.wav')
touch('tile-set-1','setdown',17.40,17.95,180,5000,.005,.2); touch('tile-set-2','setdown',9.64,10.2,180,5000,.005,.2)
touch('tile-lift','setdown',21.36,21.75,180,5000,.02,.15); touch('tile-scrape','scrape',7.72,8.12,300,4200,.04,.2)
touch('clink-1','clink2',19.585,19.95,1200,7000,.004,.28); touch('clink-2','clink2',26.815,27.2,1200,7000,.004,.28)
for i,(s,e) in enumerate([(.4,1.0),(3.6,4.15),(5.2,5.85),(7.3,7.9),(21.1,21.8)],1): touch(f'brush-{i}','brush2',s,e,250,5500,.08,.2)
pics=[]
for n in ['quarter','hour','tram','flute','bird-1','bird-2','kiln','morning']:
    subprocess.run(['ffmpeg','-v','quiet','-y','-i',f'out/{n}.m4a','-ac','1','-lavfi','showspectrumpic=s=800x170:legend=0:scale=log:drange=70:stop=7000',f'o_{n}.png']); pics+=['-i',f'o_{n}.png']; shutil.copy(f'out/{n}.m4a',P)
for n in ['evening','bird-3']: shutil.copy(f'out/{n}.m4a',P)
ff(*pics,'-filter_complex','[0][1]hstack[a];[2][3]hstack[b];[4][5]hstack[c];[6][7]hstack[d];[a][b][c][d]vstack=4','o.png')
for f in sorted(glob.glob(P+'*')): print(os.path.getsize(f)//1024,'KB',os.path.basename(f))
