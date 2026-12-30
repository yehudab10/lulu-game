"""python fs.py search "words" [min] [max]  |  python fs.py get id … → ../src/<id>.mp3 + proof in ../src/proof.json (page, author, licence as the page itself says it)"""
import sys,re,json,os,html,subprocess,time,urllib.parse as U
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src'); 
cu=lambda u,*a: subprocess.run(['curl','-s','-L','-m','60',*a,u],capture_output=True).stdout
def search(q,lo=0,hi=600):
    h=cu('https://freesound.org/search/?'+U.urlencode({'q':q,'f':f'license:"Creative Commons 0" duration:[{lo} TO {hi}]','s':'Score (highest first)' if 0 else 'Automatic by relevance'})).decode('utf8','ignore'); 
    for b in re.split(r'(?=data-sound-id=")',h)[1:]:
        g=lambda k:(re.search(f'data-{k}="([^"]*)"',b) or [0,''])[1]; dl=re.search(r'(\d+)\s*</a>?\s*<[^>]*>?\s*download',b); u=re.search(r'/people/([^/"]+)/',b); r=re.search(r'aria-label="[^"]*?([\d.]+)[^"]*rating',b)
        print(g('sound-id'),g('duration')[:6],(u or [0,'?'])[1],'|',html.unescape(g('title'))[:90],'|',(r or [0,''])[1])
def get(i):
    pj=f'{D}/proof/{i}.json'; os.makedirs(D+'/proof',exist_ok=True)
    if os.path.exists(pj): return
    for _ in range(5):
        h=cu(f'https://freesound.org/s/{i}/').decode('utf8','ignore')
        if 'data-mp3' in h: break
        time.sleep(4)
    u=re.search(r'<link rel="canonical" href="([^"]+)"',h) or re.search(r'property="og:url" content="([^"]+)"',h); t=re.search(r'property="og:title" content="([^"]*)"',h) or re.search(r'<title>([^<]*)',h); lic=sorted(set(re.findall(r'https?://creativecommons\.org/[a-z]+/[a-z0-9\-/.]+',h))); a=re.search(r'/people/([^/"]+)/sounds/'+str(i),h); mp=re.search(r'data-mp3="([^"]+)"',h)
    if not mp: print(i,'no preview'); return
    m=mp[1].replace('-lq.mp3','-hq.mp3'); 
    if not any('publicdomain/zero' in l for l in lic) or any('/licenses/' in l for l in lic): print(i,'NOT CC0?',lic); return
    f=f'{D}/{i}.mp3'; open(f,'wb').write(cu(m,'-r','0-1100000')); P=dict(page=f'https://freesound.org/people/{a[1] if a else "?"}/sounds/{i}/',by=a[1] if a else '?',name=html.unescape(t[1]) if t else '?',licence=lic[0],file=m,seen=time.strftime('%Y-%m-%d',time.gmtime())); json.dump(P,open(pj,'w'),ensure_ascii=False); print(i,os.path.getsize(f)//1024,'KB',P['by'],P['name'],lic); time.sleep(.5)
if sys.argv[1]=='search':
    for q in sys.argv[4:]: print('##',q); search(q,sys.argv[2],sys.argv[3]); time.sleep(1)
else:
    from concurrent.futures import ThreadPoolExecutor as X; list(X(4).map(get,sys.argv[2:]))
