"""Every street recording again from its source: cut, one fixed tone curve, level, and Apple's encoder at 160 to 192 kbps. No noise reduction."""
import os,subprocess,re,numpy as np
from declick import declick,lowpass,rms
from crackle import rd,SR
from holes import holes
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
def wav(y,p): subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar','44100','-ac','2','-i','-','-c:a','pcm_f32le',p],input=y.astype(np.float32).tobytes(),check=True)
def lufs(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',f,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr; return float(o[o.rindex(' I:')+3:].split()[0])
def out(name,src,target,rate):
    g=target-lufs(src); ff('-i',src,'-af',f'volume={g}dB','-c:a','aac_at','-b:a',rate,'-movflags','+faststart',f'fin/{name}.m4a')
    a,b=rd(src),rd(f'fin/{name}.m4a'); n=min(len(a),len(b))
    print(name.ljust(9),'%5.1fs'%(len(b)/SR),'%4d KB'%(os.path.getsize(f'fin/{name}.m4a')//1024),'LUFS %.1f peak %.2f'%(lufs(f'fin/{name}.m4a'),abs(b).max()),'holes before %.2f%% after %.2f%%'%(holes(a[:,0]),holes(b[:,0])))
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../hosted-media/sounds/')
soft='highshelf=f=2500:g=-5:width_type=q:width=0.5,lowpass=f=11000:p=1'
lv='dynaudnorm=f=2000:g=7:m=12:p=0.5:r=0.07'
ff('-i','../snd/raw/morning.mp3','-af',f'atrim=117:199,asetpts=N/SR/TB,highpass=f=90,{lv},{soft}','-ar','44100','-c:a','pcm_f32le','fin/morning.wav')
ff('-i','old/evening.m4a','-af',soft,'-ar','44100','-c:a','pcm_f32le','fin/evening.wav')
out('morning','fin/morning.wav',-29,'160k'); out('evening','fin/evening.wav',-29,'160k')
for name,src,s,e,f,fi,fo in [('quarter','nightbell',110,121.5,'highpass=f=260,lowpass=f=5000',1.2,2.5),('hour','nightbell',122,143.4,'highpass=f=260,lowpass=f=5000',1.2,2),('tram','nightbell',149,186,'highpass=f=70,lowpass=f=3200',7,12),('flute','flute',5.3,15.3,'highpass=f=700,lowpass=f=5200',.4,1.5),('bird-1','mock',10,18,'highpass=f=700',.6,.8),('bird-2','mock',45,53.6,'highpass=f=700',.6,.8),('bird-3','mock2',36.6,41,'highpass=f=700',.6,.6),('kiln','kiln',28,46,'highpass=f=60,lowpass=f=6000',1,2.5)]:
    d=e-s; ff('-i',f'../snd/raw/{src}.mp3','-af',f'atrim={s}:{e},asetpts=N/SR/TB,{f},afade=t=in:d={fi}:curve=hsin,afade=t=out:st={d-fo}:d={fo}:curve=hsin','-ar','44100','-c:a','pcm_f32le',f'fin/{name}.wav')
    out(name,f'fin/{name}.wav',lufs(G+name+'.m4a'),'192k')
x=rd('cand/568316.mp3'); z=lowpass(declick(declick(declick(x,keep=1.05),keep=1.05),keep=1.0),5000)
for i,(a,b) in enumerate(((.40,7.55),(8.10,24.35),(24.55,33.2)),1):
    y=z[int(a*SR):int(b*SR)].copy(); k=int(.04*SR); e=np.ones(len(y)); e[:k]=np.linspace(0,1,k); k=int(SR); e[-k:]=np.cos(np.linspace(0,np.pi/2,k))**2
    wav(y*e[:,None],f'fin/guitar-{i}.wav'); out(f'guitar-{i}',f'fin/guitar-{i}.wav',-25,'192k')
