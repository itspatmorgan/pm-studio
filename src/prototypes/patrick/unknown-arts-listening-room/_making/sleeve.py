"""Makes the front of a record's sleeve.

    python3 _making/sleeve.py <record> paint     asks the model for the picture: one paid request, about 5 cents
    python3 _making/sleeve.py <record>           trims that picture to the card's edge

It reads SLEEVE in _records/<record>/making.py. Painting goes through _functions/paint-cover.ts, so the dev server has to be
running (STUDIO=http://localhost:<port> if it isn't on 5173), and writes hosted-media/sleeve-painted.jpg over the last one.
Trimming writes hosted-media/sleeve.jpg. Needs ffmpeg.
"""
import json, os, subprocess, sys, urllib.error, urllib.request
from record import ROOT, read

def paint(name,sleeve):
    studio=json.load(open(os.path.join(ROOT,'..','meta.json')))['studioId']
    ask=urllib.request.Request(f"{os.environ.get('STUDIO','http://localhost:5173')}/__functions/{studio}/paint-cover",json.dumps({'record':name,'picture':sleeve['picture']}).encode(),{'Content-Type':'application/json'})
    try: print('Painted',json.load(urllib.request.urlopen(ask,timeout=180))['file'])
    except urllib.error.HTTPError as e: sys.exit(e.read().decode())
def trim(folder,sleeve):
    """`trim` is how much of the picture to keep, and how far in from the left and the top to start, as shares of its side."""
    keep,left,top=sleeve['trim']; media=os.path.join(folder,'hosted-media')
    painted=next(p for p in (os.path.join(media,'sleeve-painted.'+e) for e in ('jpg','png')) if os.path.exists(p))
    subprocess.run(['ffmpeg','-v','error','-y','-i',painted,'-vf',f'crop=iw*{keep}:ih*{keep}:iw*{left}:ih*{top},scale=900:900','-q:v','3',os.path.join(media,'sleeve.jpg')],stdin=subprocess.DEVNULL,check=True)
if __name__=='__main__':
    folder,made=read(sys.argv[1])
    if 'paint' in sys.argv[2:]: paint(sys.argv[1],made['SLEEVE'])
    else: trim(folder,made['SLEEVE']); print('Trimmed the sleeve in',folder)
