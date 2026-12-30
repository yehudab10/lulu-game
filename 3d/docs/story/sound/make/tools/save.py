import soundfile as sf,glob,os,shutil,json; T='/home/user/story-sound/3d/docs/story/sound/make/takes/'
def put(f,o):
    if not os.path.exists(o): x,s=sf.read(f,dtype='int16'); sf.write(o,x,s)
for d in sorted(glob.glob('gh22/voices-*')):
    n='gh22-'+os.path.basename(d)
    for f in glob.glob(d+'/*.wav'): put(f,f"{T}chapter6/{n}-{os.path.basename(f)[:-4]}.flac")
    for j in('heard','ends'): shutil.copy(f'{d}/{j}.json',f'{T}chapter6/{n}-{j}.json')
for d in('gh21/voices-1','gh21/voices-2'): shutil.copy(d+'/ends.json',f"{T}chapter6/gh21-{os.path.basename(d)}-ends.json")
for d in('cut6b','cut7','cut8'):
    for f in glob.glob(d+'/*.wav'): put(f,f"{T}chapter6-cuts/{d}-{os.path.basename(f)[:-4]}.flac")
    if os.path.exists(d+'/heard.json'): shutil.copy(d+'/heard.json',f'{T}chapter6-cuts/{d}-heard.json')
V=json.load(open('/home/user/story-sound/3d/docs/story/sound/make/five-voices.json')); n=0
for k,v in V.items():
    f=f"five-lines/{k}.{v['mark']}.wav"
    if os.path.exists(f): put(f,f"{T}chosen/{k}.{v['mark']}.flac"); n+=1
    else: print('no working take:',k)
shutil.copy('five-lines/heard.json',T+'chosen/heard.json'); print(n,'chosen of',len(V))
