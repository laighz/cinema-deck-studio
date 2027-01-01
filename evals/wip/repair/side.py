# side.py scene [beats]: old on the left, new on the right, one row per beat -> out/abgabe/vergleich-<scene>.jpg
import sys; from PIL import Image, ImageDraw
s=sys.argv[1]; B=sys.argv[2] if len(sys.argv)>2 else '123'; W,H=1280,720; o=Image.new('RGB',(2*W+12,len(B)*(H+12)+52),'#1b1f27'); d=ImageDraw.Draw(o)
d.text((20,8),f'{s}: alt',fill='white',font_size=34); d.text((W+32,8),'neu',fill='white',font_size=34)
for r,b in enumerate(B):
    for c,p in enumerate((f'out/strangers/{s}-{b}.png',f'out/repair/{s}/hand-over/{s}-{b}.png')): o.paste(Image.open(p).convert('RGB').resize((W,H),Image.LANCZOS),(c*(W+12),52+r*(H+12)))
o.save(f'out/abgabe/vergleich-{s}.jpg',quality=90); print(o.size)
