import glob,os,subprocess,json; M='/home/user/w/voices/3d/docs/story/sound/make'; h=json.load(open(M+'/takes/chosen/heard.json')); n=json.load(open('five-lines/heard.json'))
for f in glob.glob('five-lines/*.*.wav'):
    k=os.path.basename(f)[:-4]; subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f,f'{M}/takes/chosen/{k}.flac'],check=True); h[k]=n[k]
json.dump(h,open(M+'/takes/chosen/heard.json','w'),ensure_ascii=False,indent=0)
