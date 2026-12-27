import math, random
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageEnhance
random.seed(7)
S=2; W,H=150*S,140*S; PH=100*S; PX=(W-PH)//2; PY=5*S
WHITE=(255,255,255); ORANGE=(255,138,31)
def circ(img):
    im=img.convert('RGBA').resize((PH,PH),Image.LANCZOS)
    m=Image.new('L',(PH*4,PH*4),0); ImageDraw.Draw(m).ellipse((0,0,PH*4-1,PH*4-1),255)
    im.putalpha(m.resize((PH,PH),Image.LANCZOS)); return im
real=circ(Image.open('photo.png'))
robot=circ(Image.open('robot-raw.png'))
mask=real.split()[3]
stk=Image.open('sticker.png').convert('RGBA')

def base(): return Image.new('RGBA',(W,H),WHITE+(255,))
def put_sticker(c, scale=1.0, rot=-4, dy=0, alpha=1.0):
    s=stk.resize((max(1,int(stk.width*scale)),max(1,int(stk.height*scale))),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC)
    if alpha<1: a=s.split()[3].point(lambda v:int(v*alpha)); s.putalpha(a)
    cx,cy=W//2, PY+PH-6*S+stk.height//2+dy
    c.alpha_composite(s,(cx-s.width//2, cy-s.height//2))
def glitch(img, amt):
    """RGB split + horizontal slice shifts, kept inside the circle."""
    r,g,b,a=img.split()
    off=int(6*S*amt)
    r=ImageChops.offset(r,-off,0); b=ImageChops.offset(b,off,0)
    out=Image.merge('RGBA',(r,g,b,a))
    for _ in range(int(7*amt)+1):
        y=random.randint(0,PH-8); h=random.randint(3,14)*S//2
        sh=random.randint(-14,14)*S*amt
        band=out.crop((0,y,PH,y+h)); out.paste(ImageChops.offset(band,int(sh),0),(0,y))
    out.putalpha(mask); return out
def scanline(img, pos):
    ov=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(ov); y=int(pos*PH)
    for i,al in enumerate([40,80,140,230,140,80,40]):
        d.rectangle((0,y+i*S-6,PH,y+i*S-5+S),fill=ORANGE+(al,))
    if y>6: d.rectangle((0,0,PH,y-6),fill=ORANGE+(22,))
    ov.putalpha(ImageChops.multiply(ov.split()[3],mask))
    o=img.copy(); o.alpha_composite(ov); return o
def frame(photo, sticker=None, ring_glow=0):
    c=base()
    if ring_glow:
        g=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(g).ellipse((PX-3,PY-3,PX+PH+3,PY+PH+3),fill=ORANGE+(int(150*ring_glow),))
        c.alpha_composite(g.filter(ImageFilter.GaussianBlur(3*S)))
    c.alpha_composite(photo,(PX,PY))
    if sticker is not None: put_sticker(c,**sticker)
    return c.convert('RGB')

F=[]  # (image, ms)
final=frame(real,{})
F.append((final,3200))                       # first frame = finished look (old Outlook shows only this)
# sticker pops off
for t,sc in [(0,1.08),(1,0.6),(2,0.25)]: F.append((frame(real,{'scale':sc,'alpha':1-t*0.4}),40))
# glitch in
for i,amt in enumerate([0.4,0.9,0.6,1.0,0.8,1.0]):
    src = robot if i%2 else real
    F.append((frame(glitch(src,amt)),50))
# robot: orange scan sweep + ring glow pulse
n=12
for i in range(n):
    p=i/(n-1); F.append((frame(scanline(robot,p),ring_glow=0.5+0.5*math.sin(p*math.pi)),55))
F.append((frame(robot,ring_glow=0.6),500))
# glitch out
for i,amt in enumerate([1.0,0.7,1.0,0.5,0.3]):
    src = real if i%2 else robot
    F.append((frame(glitch(src,amt)),50))
F.append((frame(real),120))
# sticker slap with overshoot bounce
for sc,rot,dy in [(1.4,-12,-4*S),(1.18,-8,-2*S),(0.9,-2,S),(1.06,-6,0),(0.98,-3,0),(1.01,-4.5,0)]:
    F.append((frame(real,{'scale':sc,'rot':rot,'dy':dy}),45))
F.append((final,60))

imgs=[f.resize((int(W*0.8),int(H*0.8)),Image.LANCZOS) for f,_ in F]; durs=[d for _,d in F]; W,H=imgs[0].size
strip=Image.new('RGB',(W*6,H))
for k,i in enumerate([0,8,14,20,24,len(imgs)-2]): strip.paste(imgs[i],(k*W,0))
gp=strip.quantize(colors=128,method=Image.Quantize.MEDIANCUT)
# FORCE_WHITE: snap the near-white palette entry to pure white so the GIF has no grey box on white email
p=gp.getpalette()[:768]; wi=max(range(len(p)//3),key=lambda i:sum(p[3*i:3*i+3])); p[3*wi:3*wi+3]=[255,255,255]; gp.putpalette(p)
pal=[im.quantize(palette=gp,dither=Image.Dither.NONE) for im in imgs]
pal[0].save('jonathon-ai-sticker.gif',save_all=True,append_images=pal[1:],duration=durs,loop=0,optimize=True,disposal=1)
# contact sheet for review
idx=[0,4,7,12,20,26,30,33,35,len(imgs)-1]
sheet=Image.new('RGB',(W*5,H*2),WHITE)
for k,i in enumerate(idx): sheet.paste(imgs[i],((k%5)*W,(k//5)*H))
sheet.save('frames-sheet.png')
import os; print(len(imgs),'frames', sum(durs),'ms', os.path.getsize('jonathon-ai-sticker.gif')//1024,'KB')
