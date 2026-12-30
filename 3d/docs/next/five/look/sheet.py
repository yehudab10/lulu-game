import sys,glob,os
from PIL import Image,ImageDraw
# sheet.py out.jpg cols width files...
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);fs=sys.argv[4:]
ims=[]
for f in fs:
    i=Image.open(f).convert("RGB");i=i.resize((w,round(i.height*w/i.width)));d=ImageDraw.Draw(i);n=os.path.basename(f)[:-4];d.rectangle((0,0,len(n)*7+4,13),fill=0);d.text((2,1),n,fill=(255,255,255));ims.append(i)
h=max(i.height for i in ims);r=(len(ims)+cols-1)//cols;s=Image.new("RGB",(cols*w,r*h))
for k,i in enumerate(ims):s.paste(i,(k%cols*w,k//cols*h))
s.save(out,quality=82)
