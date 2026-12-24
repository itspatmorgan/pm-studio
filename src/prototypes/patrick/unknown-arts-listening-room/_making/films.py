"""Cuts the three films the projector throws, from public-domain films at the Internet Archive.

    python3 films.py <work folder> [ocean noir childs-play]

It downloads what it needs into the work folder (about 1 GB for all three) and leaves the films in <work folder>/films.
Copy them over hosted-media/films. Needs ffmpeg. Each film's page and licence are in background/sources-and-credits.md.

Old transfers repeat frames to reach a video's speed, which looks jerky. Each shot is taken back to its true frames, and
in-between frames are made only where a shot is slowed or was shot at 18 a second. Titles are not in the films: the room
draws them (_lib/titles.ts). Keep each film under 25 MB, the most the published site can serve as one file.
"""
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

F=24
A='https://archive.org/download/'
IDS={'c':'ThisChar1950','w':'Wherethe1959','x':'Wherethe1959_2','b':'Boats1938','h':'HaveITol1958','s':'VisittoS1963','p':'penneys_toys','k':'tmp_AmateurF','f':'tmp_AmateurF','j':'ConeyIslandU','i':'ConeyIslandU'}
# Noir is cut from stretches of two features: film, where the stretch starts, how long it is (None: to the end).
C=A+'Big_Combo_1955/Big_Combo_1955.mp4'; W=A+'He_Walked_by_Night_1948/He_Walked_by_Night.mp4'
STRETCHES={'c1':(C,86,100),'c2':(C,1400,90),'c3':(C,4120,90),'c4':(C,4780,215),'c5':(C,4984,None),'w1':(W,170,170),'w2':(W,4060,110),'w3':(W,4290,220),'w4':(W,4510,215)}
grey="format=gray,curves=all='0/0 0.06/0.01 0.5/0.52 0.92/0.98 1/1',format=yuv420p"
LOOK={**{k:grey for k in 'cwxbh'},
 's':"normalize=smoothing=40:independence=1,eq=saturation=1.0:gamma=1.02,colorbalance=rm=-.03:gm=.03:bm=-.04",
 'p':"colorbalance=rm=.07:bm=-.07:gm=-.02,eq=contrast=1.12:saturation=1.6:brightness=-.09",
 'k':"eq=saturation=1.15:gamma=1.12,colorbalance=rm=.05:bm=-.05",
 'f':"eq=saturation=1.5:gamma=1.5:contrast=1.35:brightness=-.04",'j':"colorbalance=rm=.08:gm=-.02:bm=-.02:rh=.05,eq=saturation=1.15:contrast=1.08",
 'i':"colorbalance=rm=.12:gm=.02:bm=-.12:rh=.06:bh=-.1,eq=saturation=1.5:contrast=1.08"}
# A song's cut: a unit in seconds (bars), its length, and each shot: film, where it starts in it, units long, speed.
OCEAN=(10.43537/4,189.13,[
 ('w',73.05,1,1),('w',586.6,1,1),('c',76,2,1),                         # the sea, then the two of them
 ('c',86,2,1),('w',796,1,1),('w',815.1,1,.9),                           # a small boat, and what the sea brings in
 ('w',404.7,2,1),('c',96,2,1),
 ('c',296.4,4,.5),                                                  # held
 ('c',162,1,1),('c',170,1,1),('w',69,1,1),('c',194,1,1),('c',218,1,1),('w',100,1,.9),('c',346,1,1),('c',378,1,1),
 ('h',505.5,1,1),('h',727,1,1),('c',592,1,1),('c',598,1,1),          # the cigarette, the car, the whole night
 ('c',610,2,1),('h',819.5,2,1),
 ('h',706.5,2,.8),('w',74,1,.6),('h',747,1,1),                       # but now we're here
 ('c',186,1,1),('w',792.4,1,.9),('c',238,1,1),('c',100,1,1),('w',101.6,1,1),('c',354,1,1),('x',24,1,1),('c',362,1,1),
 ('h',716,2,.8),('w',406,2,.6),                                      # everything stops
 ('b',507,1,1),('b',518,1,1),('b',562,1,1),('b',571,1,1),            # how far away I go
 ('x',26.6,2,1),('w',94.2,1,1),('c',370,1,1),                         # by my side
 ('w',68.8,1,1),('c',162+2.7,1,1),('w',787.8,1,1),('c',226,1,1),('h',822,1,1),('c',90,1,1),('w',100.2,1,.8),('c',340,1,1),
 ('x',30,1,1),('c',302,2,.7),('w',103,1,1),
 ('b',585,4.5,1),                                                    # the ship goes into the fog
])
CHILD=(60/170*8,216,[
 ('j',118,1,1),('j',113,1,1),('s',347,2,1),('s',368.4,1,1),('p',14.55,1,.62),('s',502,2,1),   # nobody is awake yet
 ('s',449,1,1),('s',457,1,1),('s',512,2,1),('p',11.7,1,.66),('p',9.6,1,.7),('s',560.6,2,1),    # the toys start
 ('s',567,2,1),('s',570.4,1,1),('s',574.3,1,1),('s',578.3,2,1),('p',.75,1,.6),('p',2.6,1,.5),  # the trains
 ('k',373.5,2,1),('p',3.6,1,.9),('k',393,1,1),('k',261.5,2,1),('k',397.5,2,1),('k',405,1,1),('k',273.5,1,1),
 ('p',17.9,2,.6),('s',354.5,2,1),
 ('k',476.5,3,1),('k',336,1,1),('k',528.5,2,1),('k',557,2,1),
 ('j',141.5,1,1),('j',131,1,1),('j',255.5,1,1),('j',250.5,1,1),('j',381,2,1),('j',361,1,1),('j',370,1,1),
 ('i',1097.4,1,1),('i',1100.2,1,1),('i',1104,6,1),
 ('i',1138,4,1),('i',1149.4,2,1),('i',1166,2,1),
 ('i',1172.8,3,1),('f',701.2,3.5,1),
])
NOIR=(60/87*4,165.5,[
 ('c2',5,2,1),('w1',27.4,2,1),                      # 0 keys alone: the city at night, a street
 ('c3',1.2,3,1),('w1',34,1,1),                      # 4 the bass arrives with the headlights
 ('w1',38,2,1),('c2',14,2,1),                       # 8 neon; a man walks in
 ('c2',35.6,2,1),('c2',31.8,1,1),('c4',70.7,1,1),   # 12 trumpet: she comes out of the fog
 ('w2',20,2,1),('w2',10.5,1,1),('w2',95.3,1,1),     # 16 blinds
 ('w3',13.7,1,.95),('w4',93.7,1,1),('w3',90,1,1),('w4',8,1,1), # 20 bells: water and light
 ('c1',28.5,2,1),('c1',35,1,1),('w1',119,1,1),      # 24
 ('w4',68.1,1,.8),('w3',18,1,1),('c4',76,2,1),                     # 28 ; 30 everything drops out: into the fog
 ('c4',173.5,2,1),('c4',88.6,1,1),('w3',55,1,1),    # 32 the beat comes back with the lamp
 ('w3',62,2,1),('w1',96.5,1,1),('w1',88.2,1,1),     # 36
 ('c2',79,2,1),('w2',28.5,2,1),                     # 40 trumpet again
 ('c4',58,2,1),('c3',18.5,2,1),    # 44
 ('w3',93,1,1),('w4',131,1,1),('c3',5,1,1),('w4',117,1,1), # 48 bells again
 ('c1',7,2,1),('c1',28.8,1,1),                      # 52
 ('c5',11,5,1),                                  # 56 two figures, and the fog
])
CUTS={'ocean':OCEAN,'noir':NOIR,'childs-play':CHILD}

def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],stdin=subprocess.DEVNULL,check=True)
def fetch(work,k):
    """The film a shot comes from, downloaded once."""
    o=os.path.join(work,'from',(k if k in STRETCHES else IDS[k])+'.mp4'); part=o+'.part.mp4'
    if os.path.exists(o): return
    if k in STRETCHES:
        u,s,d=STRETCHES[k]; ff('-ss',str(s),'-i',u,*(['-t',str(d)] if d else []),'-an','-c:v','libx264','-preset','veryfast','-crf','16',part)
    else: subprocess.run(['curl','-sL','--fail','-o',part,f'{A}{IDS[k]}/{IDS[k]}.mp4'],check=True)
    os.rename(part,o)
def shot(a):
    work,name,i,(k,at,n,sp),b0,last=a; unit,total,_=CUTS[name]
    N=(round(total*F) if last else round((b0+n)*unit*F))-round(b0*unit*F)
    if name=='noir':
        f,rate,clean,crop=os.path.join(work,'from',k+'.mp4'),24,'','624:468'
        look='format=gray,'+("curves=all='0/0 0.07/0 0.3/0.37 0.6/0.8 1/1'" if k[0]=='c' else "curves=all='0/0 0.03/0 0.25/0.38 0.6/0.8 1/1'")
    else:
        f,crop,look=os.path.join(work,'from',IDS[k]+'.mp4'),'620:465',LOOK[k]
        rate,clean=(18,'decimate=cycle=5:scthresh=100,decimate=cycle=4:scthresh=100,') if k in 'kf' else (24,'decimate=cycle=5:scthresh=100,')
    r=rate*sp; between='' if r==F else f'minterpolate=fps={F}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,'
    vf=f"{clean}settb=1/90000,setpts=round(N*90000/{r}),fps={r},scale=640:480,{between}crop={crop},scale=640:480,setsar=1,{look},tpad=stop=-1:stop_mode=clone,format=yuv420p"
    ff('-ss',str(at),'-t',str(N/F*sp*1.05+1.2),'-i',f,'-vf',vf,'-an','-frames:v',str(N),'-r',str(F),'-c:v','libx264','-crf','14','-preset','veryfast',os.path.join(work,'shots',f'{name}-{i:02d}.mp4'))
def join(work,name):
    unit,total,shots=CUTS[name]; l=os.path.join(work,'shots',name+'.txt'); open(l,'w').write(''.join(f"file '{name}-{i:02d}.mp4'\n" for i in range(len(shots))))
    fade='fade=in:0:20,fade=out:st=163.6:d=1.9' if name=='noir' else f'fade=in:0:30,fade=out:st={total-3}:d=2.8'
    ff('-f','concat','-safe','0','-i',l,'-vf',fade,'-c:v','libx264','-crf','24' if name=='noir' else '26','-preset','medium','-g','24','-pix_fmt','yuv420p','-movflags','+faststart',os.path.join(work,'films',name+'.mp4'))
if __name__=='__main__':
    work,*names=sys.argv[1:]; work=os.path.abspath(work); names=names or list(CUTS)
    for d in ('from','shots','films'): os.makedirs(os.path.join(work,d),exist_ok=True)
    # One of each file: two shots can come from the same film.
    need=list({IDS.get(s[0],s[0]):s[0] for n in names for s in CUTS[n][2]}.values())
    with ThreadPoolExecutor(4) as ex: list(ex.map(lambda k:fetch(work,k),need))
    jobs=[]
    for name in names:
        b=0; shots=CUTS[name][2]
        for i,s in enumerate(shots): jobs.append((work,name,i,s,b,i==len(shots)-1)); b+=s[2]
    # The slowed shots take longest, so they go first.
    jobs.sort(key=lambda j:-(j[3][2]*(j[3][3]!=1 or j[3][0] in 'kf')))
    with ThreadPoolExecutor(6) as ex: list(ex.map(shot,jobs))
    for name in names: join(work,name); print(name,'made')
