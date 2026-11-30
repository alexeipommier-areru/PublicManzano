from PIL import Image, ImageDraw, ImageFilter
import math, random, sys, os
S=1024  # supersampling

def grad(top, bot, size=S):
    im=Image.new('RGB',(size,size)); d=ImageDraw.Draw(im)
    for y in range(size):
        t=y/(size-1)
        d.line((0,y,size,y),fill=tuple(int(top[i]+(bot[i]-top[i])*t) for i in range(3)))
    return im

def glow(im, cx, cy, r, col, a):
    g=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(g)
    for k in range(24,0,-1):
        rr=r*k/24; al=int(a*255*(1-k/24)**1.6/1.0)
        d.ellipse((cx-rr,cy-rr,cx+rr,cy+rr),fill=col+(max(0,min(255,al//2)),))
    im.alpha_composite(g)

def ell(d, cx, cy, rx, ry, fill, rot=0):
    d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=fill)

def rotated_ellipse(im, cx, cy, rx, ry, ang, fill):
    L=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(L)
    d.ellipse((cx-rx,cy-ry,cx+rx,cy+ry),fill=fill)
    L=L.rotate(-ang,center=(cx,cy),resample=Image.BICUBIC)
    im.alpha_composite(L)

def stars(im, n, seed, ymax, col=(255,255,240)):
    r=random.Random(seed); d=ImageDraw.Draw(im)
    for _ in range(n):
        x=r.randint(80,S-80); y=int(r.random()**1.5*ymax); rr=r.randint(3,8)
        d.ellipse((x-rr,y-rr,x+rr,y+rr),fill=col+(r.randint(120,230),))

def mound(im, col, shade, y0=770, amp=40):
    d=ImageDraw.Draw(im)
    pts=[(0,S)]
    for x in range(0,S+1,16):
        pts.append((x, y0 + math.sin(x/110.0)*amp*0.6 + math.sin(x/47.0)*amp*0.3))
    pts.append((S,S)); d.polygon(pts,fill=col)
    pts2=[(x,y+60) for (x,y) in pts[1:-1]]; 
    d.line([(x,y) for (x,y) in pts[1:-1]],fill=shade,width=6)

def flake(im, cx, cy, R, w, col):
    d=ImageDraw.Draw(im)
    for k in range(6):
        a=math.radians(k*60-90); x=cx+math.cos(a)*R; y=cy+math.sin(a)*R
        d.line((cx,cy,x,y),fill=col,width=w)
        for f in (0.5,0.78):
            bx=cx+math.cos(a)*R*f; by=cy+math.sin(a)*R*f
            for sgn in (-1,1):
                b=a+sgn*math.radians(48); L=R*0.32*(1.25-f)
                d.line((bx,by,bx+math.cos(b)*L,by+math.sin(b)*L),fill=col,width=int(w*0.7))
        d.ellipse((x-w*0.5,y-w*0.5,x+w*0.5,y+w*0.5),fill=col)

def winter():
    im=grad((14,20,51),(74,63,120)).convert('RGBA')
    stars(im,26,1,520)
    glow(im,S*0.5,S*0.44,330,(180,210,255),0.5)
    flake(im,S*0.5,S*0.44,270,46,(255,255,255,255))
    d=ImageDraw.Draw(im); d.ellipse((S*0.5-52,S*0.44-52,S*0.5+52,S*0.44+52),fill=(122,215,176,255))
    mound(im,(240,246,255,255),(196,214,238,255))
    # petit bonnet de lutin sur la neige
    d=ImageDraw.Draw(im)
    d.polygon([(250,820),(330,640),(430,820)],fill=(216,58,58,255)); d.ellipse((310,610,370,670),fill=(255,255,255,255)); d.rounded_rectangle((235,800,445,850),20,fill=(255,255,255,255))
    return im

def autumn():
    im=grad((26,16,48),(138,74,58)).convert('RGBA')
    stars(im,14,2,430)
    glow(im,S*0.5,S*0.5,380,(255,150,50),0.55)
    d=ImageDraw.Draw(im)
    # citrouille
    cx,cy=S*0.5,S*0.52
    for dx,rx in ((-170,190),(170,190),(-85,200),(85,200),(0,205)):
        rotated_ellipse(im,cx+dx,cy,rx,215,0,(240,138,36,255))
    for dx in (-130,0,130):
        d.arc((cx+dx-70,cy-215,cx+dx+70,cy+215),100,260,fill=(184,85,26,255),width=10)
        d.arc((cx+dx-70,cy-215,cx+dx+70,cy+215),-80,80,fill=(184,85,26,255),width=10)
    d.rounded_rectangle((cx-26,cy-270,cx+30,cy-190),18,fill=(78,122,42,255))
    d.line((cx+10,cy-260,cx+90,cy-310),fill=(78,122,42,255),width=14)
    face=(255,214,90,255)
    d.polygon([(cx-170,cy-40),(cx-95,cy-120),(cx-50,cy-30)],fill=face)
    d.polygon([(cx+170,cy-40),(cx+95,cy-120),(cx+50,cy-30)],fill=face)
    d.polygon([(cx-190,cy+55),(cx-90,cy+175),(cx-45,cy+110),(cx,cy+190),(cx+45,cy+110),(cx+90,cy+175),(cx+190,cy+55),(cx,cy+120)],fill=face)
    # feuilles qui tombent
    for (x,y,a,c) in ((160,230,30,(240,160,50)),(830,300,-40,(200,70,40)),(120,640,60,(245,200,70)),(880,700,10,(190,80,40)),(700,150,70,(240,160,50))):
        rotated_ellipse(im,x,y,52,24,a,c+(255,)); 
    d=ImageDraw.Draw(im); d.polygon([(0,S),(0,880),(300,850),(700,880),(S,850),(S,S)],fill=(217,120,46,255))
    return im

def summer():
    im=grad((43,58,122),(242,160,122)).convert('RGBA')
    stars(im,12,3,300)
    cx,cy=S*0.5,S*0.58
    glow(im,cx,cy,420,(255,200,120),0.6)
    d=ImageDraw.Draw(im)
    d.ellipse((cx-210,cy-210,cx+210,cy+210),fill=(255,241,200,255))
    # mer
    d.rectangle((0,cy,S,S),fill=(46,94,150,255))
    for k,(yy,wd) in enumerate(((cy+30,300),(cy+80,380),(cy+140,460),(cy+210,540))):
        d.rounded_rectangle((cx-wd/2,yy,cx+wd/2,yy+16),8,fill=(255,225,170,255-k*30))
    # sable + palmier
    d.polygon([(0,S),(0,860),(260,820),(520,880),(S,850),(S,S)],fill=(240,214,160,255))
    d.polygon([(0,S),(0,930),(300,900),(S,940),(S,S)],fill=(207,168,104,255))
    px=250
    d.line((px,830,px+40,520),fill=(110,70,40,255),width=34)
    for a in (-170,-140,-110,-70,-40,-10):
        r=math.radians(a); ex=px+40+math.cos(r)*190; ey=520+math.sin(r)*120+50
        d.line((px+40,520,ex,ey),fill=(40,150,90,255),width=26)
        d.line((px+40,520,(px+40+ex)/2,(520+ey)/2-20),fill=(60,180,110,255),width=18)
    d.ellipse((px+20,520,px+60,560),fill=(100,70,40,255))
    return im

def spring():
    im=grad((30,42,90),(201,138,184)).convert('RGBA')
    stars(im,12,4,350)
    glow(im,S*0.5,S*0.46,380,(255,190,220),0.55)
    cx,cy=S*0.5,S*0.46
    for k in range(5):
        a=k*72-90; rr=175
        x=cx+math.cos(math.radians(a))*rr; y=cy+math.sin(math.radians(a))*rr
        rotated_ellipse(im,x,y,125,170,a+90,(255,196,216,255))
        rotated_ellipse(im,x,y,60,110,a+90,(247,155,190,255))
    d=ImageDraw.Draw(im)
    d.ellipse((cx-70,cy-70,cx+70,cy+70),fill=(255,224,138,255))
    r=random.Random(5)
    for _ in range(10):
        x=r.randint(100,S-100); y=r.randint(80,560)
        if (x-cx)**2+(y-cy)**2>330**2: rotated_ellipse(im,x,y,26,14,r.randint(0,180),(255,214,230,235))
    # herbe + oeuf de Paques
    d.polygon([(0,S),(0,860),(300,830),(700,870),(S,840),(S,S)],fill=(122,196,122,255))
    d.polygon([(0,S),(0,930),(400,910),(S,940),(S,S)],fill=(90,160,100,255))
    ex,ey=800,800
    d.ellipse((ex-70,ey-100,ex+70,ey+70),fill=(168,216,240,255)); d.line((ex-66,ey-10,ex+66,ey-10),fill=(255,255,255,255),width=16)
    for k in (-1,0,1): d.ellipse((ex+k*34-10,ey+20,ex+k*34+10,ey+40),fill=(247,169,196,255))
    return im

def finish(im, name, outdir):
    mask=Image.new('L',(S,S),0); ImageDraw.Draw(mask).ellipse((8,8,S-8,S-8),fill=255)
    out=Image.new('RGBA',(S,S),(0,0,0,0)); out.paste(im,(0,0),mask)
    # liseré clair
    ring=Image.new('RGBA',(S,S),(0,0,0,0)); ImageDraw.Draw(ring).ellipse((8,8,S-8,S-8),outline=(255,255,255,60),width=10)
    out.alpha_composite(ring)
    out.resize((512,512),Image.LANCZOS).save(f'/home/claude/icons/{name}.png')
    for n,sz in (('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)):
        d=f'{outdir}/mipmap-{n}'; os.makedirs(d,exist_ok=True)
        out.resize((sz,sz),Image.LANCZOS).save(f'{d}/ic_{name}.png')

if __name__=='__main__':
    res=sys.argv[1]
    for n,f in (('hiver',winter),('automne',autumn),('ete',summer),('printemps',spring)):
        finish(f(),n,res)
    sheet=Image.new('RGBA',(4*256,256),(40,40,40,255))
    for i,n in enumerate(('hiver','automne','ete','printemps')):
        sheet.alpha_composite(Image.open(f'/home/claude/icons/{n}.png').resize((256,256)),(i*256,0))
    sheet.convert('RGB').save('/home/claude/icons/planche.png')
