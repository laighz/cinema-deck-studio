# Light and colour of a picture in figures, without the caption zone: percentiles of brightness, saturation, hue of the shade, warm and cool
import sys; from PIL import Image; import numpy as np
print('%-26s %4s %4s %4s %4s %4s | sat p50 p90 | dark<.12 light>.85 | shade colour       | light colour'%('picture','p1','p5','p50','p95','p99'))
for a in sys.argv[1:]:
    n,p=a.split('=',1); im=np.asarray(Image.open(p).convert('RGB').resize((960,540),Image.LANCZOS)).astype(float)/255; m=np.ones((540,960),bool); m[40:150,40:660]=False; x=im[m]; L=x@[.2126,.7152,.0722]; mx=x.max(1); mn=x.min(1); s=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-3),0); q=np.percentile(L,[1,5,50,95,99]); lo=x[L<np.percentile(L,20)].mean(0); hi=x[L>np.percentile(L,90)].mean(0)
    print('%-26s %4.2f %4.2f %4.2f %4.2f %4.2f |   %4.2f %4.2f |  %4.0f %%   %4.0f %%  | %s | %s'%(n,*q,np.percentile(s,50),np.percentile(s,90),100*(L<.12).mean(),100*(L>.85).mean(),' '.join('%.2f'%v for v in lo),' '.join('%.2f'%v for v in hi)))
