import sys
from PIL import Image
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f).convert("RGB") for f in sys.argv[4:]]
I=[i.resize((w,int(i.height*w/i.width)),Image.LANCZOS) for i in I];h=max(i.height for i in I);R=(len(I)+cols-1)//cols
S=Image.new("RGB",(cols*(w+6),R*(h+6)),"white")
for k,i in enumerate(I):S.paste(i,((k%cols)*(w+6)+3,(k//cols)*(h+6)+3))
S.save(out,quality=88)
