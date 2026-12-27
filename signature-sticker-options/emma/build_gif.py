# Emma's animated signature photo. Same canvas, sticker and white-ground rules as
# Jonathon's (../gif/build_gif.py) but she stays human: no robot/glitch.
# Run from this folder: python3 build_gif.py  ->  emma-sig.gif + frames-sheet.png
import math, os
from PIL import Image, ImageChops, ImageDraw, ImageFilter
S=2; W,H=150*S,140*S; PH=100*S; PX=(W-PH)//2; PY=5*S
WHITE=(255,255,255); ORANGE=(255,138,31); RED=(232,68,37)
def circ(img):
    im=img.convert('RGBA').resize((PH,PH),Image.LANCZOS)
    m=Image.new('L',(PH*4,PH*4),0); ImageDraw.Draw(m).ellipse((0,0,PH*4-1,PH*4-1),255)
    im.putalpha(m.resize((PH,PH),Image.LANCZOS)); return im
# emma.jpg has a red ring baked in; crop inside it so only the drawn ring shows.
photo=circ(Image.open(os.path.expanduser('~/claude/essetech/emma.jpg')).crop((16,16,384,384)))
mask=photo.split()[3]
stk=Image.open('sticker.png').convert('RGBA')

def put_sticker(c, scale=1.0, rot=-4, dy=0, alpha=1.0):
    s=stk.resize((max(1,int(stk.width*scale)),max(1,int(stk.height*scale))),Image.LANCZOS).rotate(rot,expand=True,resample=Image.BICUBIC)
    if alpha<1: s.putalpha(s.split()[3].point(lambda v:int(v*alpha)))
    cx,cy=W//2, PY+PH-6*S+stk.height//2+dy
    c.alpha_composite(s,(cx-s.width//2, cy-s.height//2))
def scan(img, pos):
    """Orange scan line sweeping down the photo, leaving a faint tint above it."""
    ov=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(ov); y=int(pos*PH)
    for i,al in enumerate([30,70,130,210,130,70,30]):
        d.rectangle((0,y+i*S-6,PH,y+i*S-5+S),fill=ORANGE+(al,))
    if y>6: d.rectangle((0,0,PH,y-6),fill=ORANGE+(16,))
    ov.putalpha(ImageChops.multiply(ov.split()[3],mask))
    o=img.copy(); o.alpha_composite(ov); return o
def glint(img, pos):
    """Diagonal white light sweep across the photo."""
    ov=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(ov)
    x=int(-PH*0.6+pos*PH*2.2)
    for i,al in enumerate([20,45,90,45,20]):
        o=i*6*S; d.polygon([(x+o,0),(x+o+6*S,0),(x+o+6*S-PH//2,PH),(x+o-PH//2,PH)],fill=WHITE+(al,))
    ov=ov.filter(ImageFilter.GaussianBlur(2*S))
    ov.putalpha(ImageChops.multiply(ov.split()[3],mask))
    o=img.copy(); o.alpha_composite(ov); return o
BLUE=(78,106,175)
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
CX,CY=PX+PH//2, PY+PH//2; RR=PH//2+3*S
def pt(deg, r=RR): a=math.radians(deg-90); return (CX+r*math.cos(a), CY+r*math.sin(a))
def star(d, x, y, r, col, a=255):
    """Four-point sparkle."""
    k=r*0.28
    d.polygon([(x,y-r),(x+k,y-k),(x+r,y),(x+k,y+k),(x,y+r),(x-k,y+k),(x-r,y),(x-k,y-k)],fill=col+(a,))

def frame(ph, sticker=None, ring=0.0, glow=0.0, scale=1.0, flash=0.0, spark=None,
          stars=0.0, wave=0.0, confetti=0.0):
    c=Image.new('RGBA',(W,H),WHITE+(255,))
    if glow:
        g=Image.new('RGBA',(W,H),(0,0,0,0)); ImageDraw.Draw(g).ellipse((PX-5,PY-5,PX+PH+5,PY+PH+5),fill=ORANGE+(int(170*glow),))
        c.alpha_composite(g.filter(ImageFilter.GaussianBlur(5*S)))
    if wave:  # shockwave ring expanding out from the photo
        w=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(w); r=RR+int(wave*26*S)
        d.ellipse((CX-r,CY-r,CX+r,CY+r),outline=ORANGE+(int(220*(1-wave)),),width=max(1,int(3*S*(1-wave))+1))
        c.alpha_composite(w)
    p=ph
    if scale!=1.0:  # punch-in zoom, kept centred
        n=int(PH*scale); p=ph.resize((n,n),Image.LANCZOS)
    c.alpha_composite(p,(CX-p.width//2,CY-p.height//2))
    if flash:  # camera flash over the photo only
        f=Image.new('RGBA',p.size,WHITE+(int(255*flash),)); f.putalpha(ImageChops.multiply(f.split()[3],p.split()[3]))
        c.alpha_composite(f,(CX-p.width//2,CY-p.height//2))
    if ring:  # red -> blue gradient ring drawn clockwise from the top
        r=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(r); seg=4
        for a0 in range(0,int(360*ring),seg):
            t=a0/360; col=lerp(RED,BLUE,t*2 if t<0.5 else 2-t*2)
            d.arc((CX-RR,CY-RR,CX+RR,CY+RR),a0-90,min(a0+seg+1,360*ring)-90,fill=col+(255,),width=2*S)
        c.alpha_composite(r)
    if spark is not None:  # glowing spark riding the ring with a short trail
        sp=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(sp)
        for i in range(10):
            x,y=pt(spark-i*5); rad=(5-i*0.4)*S/2+1
            d.ellipse((x-rad,y-rad,x+rad,y+rad),fill=(255,190,120,int(255*(1-i/10))))
        c.alpha_composite(sp.filter(ImageFilter.GaussianBlur(1.2*S)))
        c.alpha_composite(sp)
    if stars:  # sparkles twinkle around the ring
        st=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(st)
        for k,(deg,off,col) in enumerate([(35,9,ORANGE),(140,12,BLUE),(215,8,RED),(320,13,ORANGE),(85,15,RED)]):
            ph_=max(0.0,math.sin(math.pi*min(1,max(0,stars*1.6-k*0.12))))
            if ph_>0: x,y=pt(deg,RR+off*S); star(d,x,y,(3+5*ph_)*S,col,int(255*ph_))
        c.alpha_composite(st)
    if sticker is not None: put_sticker(c,**sticker)
    if confetti:  # burst spraying up and out from both ends of the sticker
        cf=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(cf); oy=PY+PH+4*S
        e=1-(1-confetti)**2  # ease out
        for k in range(16):
            side=1 if k%2 else -1; ox=W//2+side*34*S
            ang=math.radians(15+(k//2)*10)          # 15..85 degrees above horizontal
            dist=(22+(k*5)%14)*S*e
            x=ox+side*math.cos(ang)*dist*1.3
            y=oy-math.sin(ang)*dist+16*S*confetti**2   # arcs up, then falls
            col=[ORANGE,RED,BLUE][k%3]; a=255 if confetti<0.7 else int(255*(1-confetti)/0.3); rr=2.4*S
            d.polygon([(x-rr,y),(x,y-rr),(x+rr,y),(x,y+rr)],fill=col+(a,))
        c.alpha_composite(cf)
    return c.convert('RGB')

F=[]
final=frame(photo,{},ring=1)
F.append((final,3200))                                                        # finished look first (old Outlook shows only this)
for t,sc in [(0,1.1),(1,0.6),(2,0.25)]: F.append((frame(photo,{'scale':sc,'alpha':1-t*0.4},ring=1),35))   # sticker pops off
for i in range(5): F.append((frame(photo,ring=1-(i+1)/5),30))                # ring snaps away
for sc,fl in [(1.10,0.85),(1.06,0.45),(0.97,0.15),(1.01,0.0),(1.0,0.0)]:     # flash + punch-in
    F.append((frame(photo,scale=sc,flash=fl,glow=0.6*fl),40))
n=12
for i in range(n):                                                            # scan + gradient ring draws on with a racing spark
    p=i/(n-1); F.append((frame(scan(photo,p),ring=p,spark=360*p,glow=0.45*math.sin(p*math.pi)),50))
for i in range(4): F.append((frame(photo,ring=1,spark=360+90*(i+1)),40))     # spark takes a victory lap past the top
for i in range(7):                                                            # glint + sparkles twinkle
    F.append((frame(glint(photo,i/6),ring=1,glow=0.2,stars=i/6),50))
F.append((frame(photo,ring=1,glow=0.15,stars=1.0),160))
slap=[(1.5,-14,-5*S),(1.2,-8,-2*S),(0.88,-1,S),(1.07,-6,0),(0.97,-3,0),(1.01,-4.5,0),(1.0,-4,0),(1.0,-4,0)]
for k,(sc,rot,dy) in enumerate(slap):                                         # sticker SLAM: shockwave + confetti
    w=min(1,k/5) if k>=2 else 0
    F.append((frame(photo,{'scale':sc,'rot':rot,'dy':dy},ring=1,scale=1.03 if k==2 else 1.0,
                    wave=w if 0<w<1 else 0, confetti=(k-1)/7 if k>=2 else 0),40))
F.append((final,60))

imgs=[f.resize((int(W*0.8),int(H*0.8)),Image.LANCZOS) for f,_ in F]; durs=[d for _,d in F]; W,H=imgs[0].size
strip=Image.new('RGB',(W*6,H))
# palette sample includes a confetti frame so its colours stay saturated
for k,i in enumerate([0,10,16,24,34,len(imgs)-6]): strip.paste(imgs[i],(k*W,0))
gp=strip.quantize(colors=128,method=Image.Quantize.MEDIANCUT)
p=gp.getpalette()[:768]
for i in range(len(p)//3):  # snap every near-white entry to pure white, or a grey box shows on white email
    if min(p[3*i:3*i+3])>=244: p[3*i:3*i+3]=[255,255,255]
gp.putpalette(p)
pal=[im.quantize(palette=gp,dither=Image.Dither.NONE) for im in imgs]
pal[0].save('emma-ai-boring3.gif',save_all=True,append_images=pal[1:],duration=durs,loop=0,optimize=True,disposal=1)
idx=[0,8,9,16,22,27,33,37,40,len(imgs)-1]
sheet=Image.new('RGB',(W*5,H*2),WHITE)
for k,i in enumerate(idx): sheet.paste(imgs[i],((k%5)*W,(k//5)*H))
sheet.save('frames-sheet.png')
print(len(imgs),'frames',sum(durs),'ms',os.path.getsize('emma-ai-boring3.gif')//1024,'KB', imgs[0].size)
