import sys, numpy as np
from PIL import Image, ImageFilter
src="logo-original.png"
out=sys.argv[1]
im=Image.open(src).convert("RGB")
C=np.asarray(im).astype(np.float32)
H,W,_=C.shape
# foreground-ish: bright or warm
lum=C.max(axis=2)
fg=(lum>120)|(C[...,0]>70)
mask=(~fg).astype(np.float32)
def box1(a,r,axis):
    a=np.moveaxis(a,axis,0)
    p=np.pad(a,((r+1,r),)+((0,0),)*(a.ndim-1),mode="edge")
    c=np.cumsum(p,axis=0)
    o=(c[2*r+1:]-c[:-2*r-1])/(2*r+1)
    return np.moveaxis(o,0,axis)
def blur(a,r):
    a=a.astype(np.float64)
    for _ in range(2):
        a=box1(box1(a,r,0),r,1)
    return a.astype(np.float32)
# iterative normalized blur for bg
B=np.zeros_like(C)
m=blur(mask,40)+1e-4
for c in range(3):
    B[...,c]=blur(C[...,c]*mask,40)/m
# fill holes where m tiny with bigger radius
m2=blur(mask,120)+1e-4
for c in range(3):
    big=blur(C[...,c]*mask,120)/m2
    B[...,c]=np.where(m<0.05,big,B[...,c])
B=np.clip(B,0,255)
a=np.clip(((C-B)/np.maximum(255-B,1)).max(axis=2),0,1)
# soften noise floor
a=np.clip((a-0.06)/0.94,0,1)
F=np.clip(B+(C-B)/np.maximum(a[...,None],1e-3),0,255)
rgba=np.dstack([F,a*255]).astype(np.uint8)
full=Image.fromarray(rgba,"RGBA")
full.save(out+"/matte-full.png")
Image.fromarray(B.astype(np.uint8)).save(out+"/bg-est.png")
