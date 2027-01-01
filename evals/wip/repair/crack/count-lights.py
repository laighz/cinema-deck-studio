# count-lights.py frame.png ...   counts the separate warm bright spots on the water and says how dark it gets between neighbours
import sys, numpy as np
from PIL import Image
for f in sys.argv[1:]:
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); H, W, _ = a.shape
    x0, x1, y0, y1 = int(.44*W), int(.64*W), int(.28*H), int(.96*H); c = a[y0:y1, x0:x1]; Y = c @ [.2126, .7152, .0722]
    warm = c[..., 0] > c[..., 2] * 1.12                    # snow is blue-grey, the lights are warm
    line = []
    for T in (110, 130, 150, 170, 190):                     # connected bright areas at five levels
        m = (Y > T) & warm; seen = np.zeros_like(m); n = 0
        for p in zip(*np.nonzero(m)):
            if seen[p]: continue
            st = [p]; seen[p] = 1; size = 0
            while st:
                i, j = st.pop(); size += 1
                for di in (-1, 0, 1):
                    for dj in (-1, 0, 1):
                        q = (i+di, j+dj)
                        if 0 <= q[0] < m.shape[0] and 0 <= q[1] < m.shape[1] and m[q] and not seen[q]: seen[q] = 1; st.append(q)
            n += size >= 4
        line.append(f'{T}: {n}')
    # every peak and the darkest point on the way to its nearest neighbour
    k = max(2, round(W/480)); S = Y*warm; pk = []
    for i in range(k, S.shape[0]-k):
        for j in range(k, S.shape[1]-k):
            v = S[i, j]
            if v > 150 and v >= S[i-k:i+k+1, j-k:j+k+1].max() and not any((i-a)**2+(j-b)**2 < (.012*H)**2 for a, b, _ in pk): pk.append((i, j, v))
    worst = []; gap = []
    for i, j, v in pk:
        o = min(((i-a)**2+(j-b)**2, a, b, w) for a, b, w in pk if (a, b) != (i, j)); n = 40
        way = [Y[round(i+(o[1]-i)*t/n), round(j+(o[2]-j)*t/n)] for t in range(n+1)]; worst.append(min(way)/min(v, o[3])); gap.append(o[0]**.5/H*1080)
    print(f.split('/')[-2]+'/'+f.split('/')[-1], '| bright areas by level', ', '.join(line), '| peaks', len(pk), '| closest two %.1f px (of 1080)' % min(gap), '| between neighbours at most %.0f %% of the weaker peak, on average %.0f %%' % (100*max(worst), 100*np.mean(worst)))
