import numpy as np
from PIL import Image
S="."
m=np.asarray(Image.open(S+"/matte-full.png")).astype(np.float32)
a=m[...,3]/255
H,W=a.shape
yy,xx=np.mgrid[0:H,0:W]
def dilate(b,r):
    out=b.copy()
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            if dx*dx+dy*dy<=r*r:
                out|=np.roll(np.roll(b,dy,0),dx,1)
    return out
strong=a>0.5
emb=(((xx-592)**2+(yy-342)**2<=232**2)|((xx>=600)&((xx-735)**2+(yy-342)**2<=215**2)))&(yy>=105)&(yy<=545)
word=(xx>=138)&(xx<=1165)&(yy>=545)&(yy<=792)
slog=(xx>=222)&(xx<=1085)&(yy>=795)&(yy<=893)
swo=(xx>=328)&(xx<=1095)&(yy>=880)&(yy<=980)
def region(r,thr,d):
    k=dilate((a>thr)&r,d)&r
    return k
keep_emb=region(emb,0.45,6)
# --- 修補月亮外緣陰影：用原圖像素填回（不重繪）---
orig=np.asarray(Image.open("logo-original.png").convert("RGB")).astype(np.float32)
moonz=keep_emb&(xx>=815)&((xx-735)**2+(yy-342)**2<=215**2)
pts=[]
for y in range(150,540):
    row=np.where(moonz[y]&(a[y]>0.5))[0]
    if len(row): pts.append((row.max(),y))
pts=np.array(pts,dtype=np.float64)
def fit(P):
    A=np.c_[2*P[:,0],2*P[:,1],np.ones(len(P))]; b=(P**2).sum(1)
    cx,cy,c=np.linalg.lstsq(A,b,rcond=None)[0]; return cx,cy,np.sqrt(c+cx*cx+cy*cy)
P=pts
for _ in range(4):
    cx,cy,r=fit(P); d=np.hypot(P[:,0]-cx,P[:,1]-cy)
    P=P[d>=r-3]   # 只留外緣包絡（排除缺口）
print("outer circle",cx,cy,r)
inside=(np.hypot(xx-cx,yy-cy)<=r-1.5)
fill=np.zeros_like(inside)
for y in range(150,540):
    row=np.where(moonz[y]&(a[y]>0.5))[0]
    if len(row)==0: continue
    x0=row.min()
    fill[y,x0:]=inside[y,x0:]
fill&=(xx>=860)
m[...,:3]=np.where(fill[...,None],orig,m[...,:3])
m[...,3]=np.where(fill,255,m[...,3])
a=m[...,3]/255
keep_emb|=fill
keep_word=region(word,0.5,4)
keep_slog=region(slog,0.55,3)
keep_swo=region(swo,0.6,3)
F=m[...,:3]
cloud=(xx<470)&((F[...,1]/np.maximum(F[...,0],1))<0.72)
keep_swo&=~cloud
def save(mask,name,pad=8):
    out=m.copy(); out[...,3]=np.where(mask,out[...,3],0)
    ys,xs=np.where(out[...,3]>8)
    y0,y1,x0,x1=max(ys.min()-pad,0),min(ys.max()+pad,H),max(xs.min()-pad,0),min(xs.max()+pad,W)
    img=Image.fromarray(out.astype(np.uint8)[y0:y1,x0:x1],"RGBA")
    img.save(S+"/"+name); print(name,img.size)
    return img
save(keep_emb,"cut-emblem.png")
save(keep_word,"cut-wordmark.png")
save(keep_word|keep_slog|keep_swo,"cut-wordmark-slogan.png")
save(keep_emb|keep_word|keep_slog|keep_swo,"cut-full.png")
