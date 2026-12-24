"""Cuts the film the projector throws while a record plays, from public-domain films at the Internet Archive.

    python3 _making/film.py <record> <work folder>

It reads FILM in _records/<record>/making.py, downloads what it needs into the work folder (up to about 1 GB, kept for the
next time), and writes hosted-media/film.mp4 in that record's folder. Needs ffmpeg.

Old transfers repeat frames to reach a video's speed, which looks jerky. Each shot is taken back to its true frames, and
in-between frames are made only where a shot is slowed or was shot at 18 a second.
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from record import read

F=24
A='https://archive.org/download/'
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],stdin=subprocess.DEVNULL,check=True)
def source(work,name,k,one):
    """Where a film is kept: whole ones by their own name, a stretch of a long one by the record's."""
    return os.path.join(work,'from',f'{name}-{k}.mp4' if 'from' in one else os.path.basename(one['film']))
def fetch(o,one):
    part=o+'.part.mp4'
    if os.path.exists(o): return
    if 'from' in one: ff('-ss',str(one['from']),'-i',A+one['film'],*(['-t',str(one['for'])] if one['for'] else []),'-an','-c:v','libx264','-preset','veryfast','-crf','16',part)
    else: subprocess.run(['curl','-sL','--fail','-o',part,A+one['film']],check=True)
    os.rename(part,o)
def shot(a):
    work,name,film,i,(k,at,n,sp),b0,last=a; unit,total,one=film['unit'],film['seconds'],film['films'][k]
    N=(round(total*F) if last else round((b0+n)*unit*F))-round(b0*unit*F)
    rate,clean={0:(24,''),1:(24,'decimate=cycle=5:scthresh=100,'),2:(18,'decimate=cycle=5:scthresh=100,decimate=cycle=4:scthresh=100,')}[one.get('repeats',0)]
    r=rate*sp; between='' if r==F else f'minterpolate=fps={F}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,'
    vf=f"{clean}settb=1/90000,setpts=round(N*90000/{r}),fps={r},scale=640:480,{between}crop={film['crop']},scale=640:480,setsar=1,{one['look']},tpad=stop=-1:stop_mode=clone,format=yuv420p"
    ff('-ss',str(at),'-t',str(N/F*sp*1.05+1.2),'-i',source(work,name,k,one),'-vf',vf,'-an','-frames:v',str(N),'-r',str(F),'-c:v','libx264','-crf','14','-preset','veryfast',os.path.join(work,'shots',f'{name}-{i:02d}.mp4'))
def make(folder,name,film,work):
    for d in ('from','shots'): os.makedirs(os.path.join(work,d),exist_ok=True)
    need={source(work,name,k,one):one for k,one in film['films'].items()}
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda x:fetch(*x),need.items()))
    jobs=[]; b=0; shots=film['shots']
    for i,s in enumerate(shots): jobs.append((work,name,film,i,s,b,i==len(shots)-1)); b+=s[2]
    # The slowed shots take longest, so they go first.
    jobs.sort(key=lambda j:-(j[4][2]*(j[4][3]!=1 or film['films'][j[4][0]].get('repeats')==2)))
    with ThreadPoolExecutor(6) as ex: list(ex.map(shot,jobs))
    l=os.path.join(work,'shots',name+'.txt'); open(l,'w').write(''.join(f"file '{name}-{i:02d}.mp4'\n" for i in range(len(shots))))
    into,away,over=film['fades']
    ff('-f','concat','-safe','0','-i',l,'-vf',f'fade=in:0:{into},fade=out:st={away}:d={over}','-c:v','libx264','-crf',str(film['quality']),'-preset','medium','-g','24','-pix_fmt','yuv420p','-movflags','+faststart',os.path.join(folder,'hosted-media','film.mp4'))
if __name__=='__main__':
    name,work=sys.argv[1:3]; folder,made=read(name); make(folder,name,made['FILM'],os.path.abspath(work)); print('Cut the film in',folder)
