"""Fetches the band's single notes into the folder it's started in ($BAND). First, there:
   git clone --filter=blob:none --no-checkout --depth 1 https://github.com/sgossner/VSCO-2-CE vsco;  the same with sgossner/VCSL as vcsl;  git clone --depth 1 https://github.com/freepats/button-accordion-HN acc
   and shoes/784295.mp3, 464125.mp3, 792076.mp3, voices/880743.mp3 (freesound, CREDITS.md). Then: python get.py; python measure.py"""
import subprocess,re,os,sys,urllib.parse
from concurrent.futures import ThreadPoolExecutor
W={'vsco':{'clar':r'Woodwinds/Clarinet/susLong/.*_v[23]_','clar-st':r'Woodwinds/Clarinet/stac/.*_v[3]_','fid':r'Strings/Solo Violin/Arco Vib/.*_f\.','fid-st':r'Strings/Solo Violin/spic/.*_v2_','bass':r'Strings/Solo Contrabass/Pizz/','tpt':r'Brass/Trumpet/susvib/.*_v2_','tpt-st':r'Brass/Trumpet/stac/.*_v[34]_','tpt-s':r'Brass/Trumpet/sus/.*_v3_','tbn':r'Brass/Tenor Trombone/vib/','tbn-st':r'Brass/Tenor Trombone/stac/.*_v[34]_','tuba-st':r'Brass/Tuba/stac/.*_v2_','fall':r'Brass/OldTrombone/Fall/','vlns-st':r'Strings/Violin Section/Spic/.*_v2_','vlns':r'Strings/Violin Section/susVib/.*_v2','pic':r'Woodwinds/Piccolo/','vc-st':r'Strings/Cello Section/spic/.*_v2_','vla-st':r'Strings/Viola Section/spic/.*_v2_'},
 'vcsl':{'clap':r'Struck Idiophones/Claps/','tamb':r'Struck Idiophones/Tambourine [12]/','clash':r'Struck Idiophones/Clash Cymbals 1/','hat':r'Struck Idiophones/Hi-Hat','susc':r'Suspended Cymbal 1/.*(cresc|hit_stick|hit_f)','bd':r'/Bass Drum 1/','bd2':r'/Bass Drum 2/bassdrum_hit','sn':r'/Snare Drum, Rope','sn1':r'/Snare Drum, Modern 1/','pno':r'Upright Piano, Knight/Sustains/.*_(A|B|C#|D#|F|G|C|D|E|F#|G#|A#)[2345]\.','sax':r'Tenor Saxophone/(Vibrato|Non-Vibrato)/','sax-st':r'Tenor Saxophone/Staccato/','psal':r'Psaltery, Bowed and Plucked/Pluck/','wood':r'/Woodblock/','caj':r'/Cajon/','fd':r'/Frame Drum/'}}
R={'vsco':'VSCO-2-CE','vcsl':'VCSL'}; J=[]; B={}
for r,d in W.items():
    br=subprocess.run(['git','-C',r,'rev-parse','HEAD'],capture_output=True,text=True).stdout.strip(); L=subprocess.run(['git','-C',r,'-c','core.quotepath=off','ls-tree','-r','--name-only','HEAD'],capture_output=True,text=True).stdout.split('\n')
    for k,p in d.items():
        for f in L:
            if re.search(p,f) and f.endswith('.wav'): J.append((r,br,k,f))
def go(j):
    r,br,k,f=j; o=f'inst/{k}/{os.path.basename(f)}'; os.makedirs(f'inst/{k}',exist_ok=True)
    if os.path.exists(o) and os.path.getsize(o)>1000: return 0
    u=f'https://raw.githubusercontent.com/sgossner/{R[r]}/{br}/'+urllib.parse.quote(f); return subprocess.run(['curl','-sfL','-m','120','--retry','3','-o',o,u]).returncode
from collections import Counter
print(len(J),Counter(j[2] for j in J)); 
with ThreadPoolExecutor(6) as e: print(Counter(e.map(go,J)))
