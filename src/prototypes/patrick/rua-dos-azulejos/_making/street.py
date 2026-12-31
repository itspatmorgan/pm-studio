import subprocess,numpy as np,os
from tick import rd,ticks,SR
from smooth import smooth
from holes import holes
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def lufs(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(o[o.rindex(' I:')+3:].split()[0])
def row(x): return [round(len(ticks(x[:,c],lo,hi,6))/(len(x)/SR/60),1) for c in (0,1) for lo,hi in((1500,5000),(5000,12000))]
soft='highshelf=f=2500:g=-5:width_type=q:width=0.5,lowpass=f=11000:p=1'
# The level rides slowly, over about 15 seconds, so quiet stretches stay up without pumping.
lv='dynaudnorm=f=2000:g=7:m=12:p=0.5:r=0.07'
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../hosted-media/sounds/')
def make(name,src,s,e,f,fi,fo,target,rate):
    x=smooth(rd(f'../snd/raw/{src}.mp3',s,e-s)) if not os.path.exists(f'fin2/{name}.raw') else np.fromfile(f'fin2/{name}.raw',np.float32).reshape(-1,2)
    x.astype(np.float32).tofile(f'fin2/{name}.raw'); d=len(x)/SR
    fade=f',afade=t=in:d={fi}:curve=hsin,afade=t=out:st={d-fo}:d={fo}:curve=hsin' if fi else ''
    ff('-f','f32le','-ar','44100','-ac','2','-i',f'fin2/{name}.raw','-af',f+fade,'-ar','44100','-c:a','pcm_f32le',f'fin2/{name}.wav')
    ff('-i',f'fin2/{name}.wav','-af',f"volume={target-lufs(f'fin2/{name}.wav')}dB",'-c:a','aac_at','-b:a',rate,'-movflags','+faststart',f'fin2/{name}.m4a')
    y=rd(f'fin2/{name}.m4a'); print(name.ljust(8),'%.0fs'%d,os.path.getsize(f'fin2/{name}.m4a')//1024,'KB LUFS %.1f peak %.2f'%(lufs(f'fin2/{name}.m4a'),abs(y).max()),'ticks/min was',row(rd(G+name+'.m4a')),'now',row(y),'holes %.2f%%'%holes(y[:,0]),flush=True)
make('evening','evening',87,191,f'highpass=f=90,{lv},{soft}',0,0,-29,'144k')
make('morning','morning',117,199,f'highpass=f=90,{lv},{soft}',0,0,-29,'144k')
make('quarter','nightbell',110,121.5,'highpass=f=260,lowpass=f=5000',1.2,2.5,-25.8,'160k')
make('hour','nightbell',122,143.4,'highpass=f=260,lowpass=f=5000',1.2,2,-26.6,'160k')
make('tram','nightbell',149,186,'highpass=f=70,lowpass=f=3200',7,12,-27.1,'160k')
