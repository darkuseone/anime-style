# Плёночная обработка: ореол, хроматика, зерно, тёплые света / холодные тени
import sys,numpy as np
from PIL import Image,ImageFilter
im=Image.open(sys.argv[1]).convert('RGB');W,H=im.size
im=im.filter(ImageFilter.GaussianBlur(.7));a=np.asarray(im).astype(np.float32)/255
l=a.mean(2,keepdims=True);hot=np.clip((l-.62)/.3,0,1)*a
b=lambda r:np.asarray(Image.fromarray((np.clip(hot,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(np.float32)/255
a=1-(1-a)*(1-b(9)*[.35,.2,.16])*(1-b(48)*[.5,.2,.14])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);cx,cy=(xx-W/2)/W,(yy-H/2)/H;d=cx*cx+cy*cy
o=a.copy();k=5
for c,s in((0,1),(2,-1)):
    X=np.clip(xx+s*k*cx*2.2*np.sqrt(d+.02),0,W-1).astype(int);o[...,c]=a[yy.astype(int),X,c]
a=o;l=a.mean(2,keepdims=True)
a=a*(1-.62*np.clip(d*1.5,0,1)[...,None]);a=np.clip(a,0,1)**1.12
a=a*[1.0,.96,.93]+(1-l)**3*np.array([.02,.035,.06])
r=np.random.default_rng(int(sys.argv[3]) if len(sys.argv)>3 else 1)
n=r.normal(0,1,(H//2+1,W//2+1)).astype(np.float32);n=np.asarray(Image.fromarray(n).resize((W,H),Image.BICUBIC))*.6+r.normal(0,1,(H,W))*.5
a+= (n*.034*(.5+l[...,0]))[...,None]
Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(sys.argv[2],quality=95)
