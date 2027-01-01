import sys
from PIL import Image
o,c,*L=sys.argv[1:]; c=int(c); I=[Image.open(p).convert('RGB') for p in L]; w,h=I[0].size; s=Image.new('RGB',(w*c+4*(c-1),(h+4)*((len(I)+c-1)//c)))
for i,m in enumerate(I): s.paste(m.resize((w,h)),((i%c)*(w+4),(i//c)*(h+4)))
s.save(o)
