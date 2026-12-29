import sys
from PIL import Image, ImageEnhance
import numpy as np
D='./';O='../../carriere/lieux/'
for c in sys.argv[1:]:
    for v in('avant','arriere','tour'):
        a=np.asarray(Image.open(f'{D}{c}-{v}.png').convert('RGB')).astype(float)/255
        if c!='caen':
            a=np.clip((a-.03)*1.13,0,1); a=a+.10*(a*(1-a)*(2*a-1))*2; g=a.mean(2,keepdims=True); a=np.clip(g+(a-g)*1.42,0,1); a[...,0]*=1.01; a[...,2]*=.985
        else: g=a.mean(2,keepdims=True); a=np.clip(g+(a-g)*1.18,0,1)**1.16*.97
        i=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
        if v=='tour': w,h=i.size; i=i.crop((0,0,w,round((90+13.71)/118*h))); q=w//4; j=Image.new('RGB',i.size); j.paste(i.crop((q,0,w,i.size[1])),(0,0)); j.paste(i.crop((0,0,q,i.size[1])),(w-q,0)); i=j
        i.save(f'{O}{c}-{v}.webp',quality=80 if v!='tour' else 72,method=6)
