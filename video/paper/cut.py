# turns flat shapes into scissor-cut paper: wobbly edges, paper grain, a lit rim, glued-on shadows
import numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as G,map_coordinates as MC,distance_transform_edt as DT
rng=np.random.default_rng(5)
def T(n,c=1.0):
    a=np.asarray(Image.open(f'tex/{n}_1K-JPG_Color.jpg').convert('L'),float);a/=G(a,60,mode='wrap');return np.clip(1+(a-1)*c,.3,1.7)
WH,RE,CR=T('Paper001',2.6),T('Paper002',1.5),T('Paper003',1.7)
def tile(t,h,w):
    y,x=rng.integers(0,1000,2);return np.take(np.take(t,np.arange(y,y+h)%t.shape[0],0),np.arange(x,x+w)%t.shape[1],1)
def fld(h,w,s,a): n=G(rng.standard_normal((h,w)),s);return n/n.std()*a
def load(n,pad=30):
    im=Image.open(f'raw/{n}.png').convert('RGBA');o=Image.new('RGBA',(im.width+2*pad,im.height+2*pad));o.paste(im,(pad,pad));return np.asarray(o,float)/255
def cut(a,tex=WH,wob=2.6,fine=.7,rim=1.0,border=0,flat=False):
    h,w=a.shape[:2];dy=fld(h,w,26,wob)+fld(h,w,2.2,fine);dx=fld(h,w,26,wob)+fld(h,w,2.2,fine);yy,xx=np.mgrid[:h,:w]
    al=a[...,3];idx=DT(al<.5,return_distances=False,return_indices=True);rgb=a[idx[0],idx[1],:3]   # colour spreads past the edge
    o=np.stack([MC(rgb[...,c],[yy+dy*(border==0 and not flat),xx+dx*(border==0 and not flat)],order=1,mode='nearest') for c in range(3)],-1);A=MC(al,[yy+dy,xx+dx],order=1)
    if border: 
        d=DT(A<.5)-border-fld(h,w,14,border*.28);B=np.clip(1-d,0,1);o=o*A[...,None]+(1-A[...,None])*np.array([.985,.975,.95]);A=B
    o=o*tile(tex,h,w)[...,None]
    s=G(A,1.3);gy,gx=np.gradient(s);o=o*(1+rim*np.clip(-(gx*.6+gy)*-1.0,-.32,.42))[...,None]
    return np.dstack([np.clip(o,0,1),A])
def over(b,t,sh=(3,4,3.2,.42)):
    b=b.copy()
    if sh:
        s=G(np.roll(t[...,3],(sh[1],sh[0]),(0,1)),sh[2])*sh[3]*b[...,3];b[...,:3]*=(1-s)[...,None]
    a=t[...,3:];A=a+b[...,3:]*(1-a);b[...,:3]=(t[...,:3]*a+b[...,:3]*b[...,3:]*(1-a))/np.maximum(A,1e-5);b[...,3:]=A;return b
def save(a,n,scale=1):
    im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'),'RGBA')
    if scale!=1: im=im.resize((round(im.width*scale),round(im.height*scale)),Image.LANCZOS)
    im.save(f'sp/{n}.png');return im
def ink(a,poly,wid,col,al=.9): # marker line on paper
    from PIL import ImageDraw
    h,w=a.shape[:2];m=Image.new('L',(w,h));d=ImageDraw.Draw(m);Q=np.array(poly,float)
    if len(Q)>2: # smooth through the points like a real pen stroke
        from scipy.interpolate import CubicSpline
        u=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];Q=CubicSpline(u,Q)(np.linspace(0,u[-1],60))
    P=[tuple(p) for p in Q];d.line(P,fill=255,width=wid,joint='curve')
    for p in(P[0],P[-1]): d.ellipse([p[0]-wid/2,p[1]-wid/2,p[0]+wid/2,p[1]+wid/2],fill=255)
    m=np.asarray(m,float)/255;yy,xx=np.mgrid[:h,:w];m=G(MC(m,[yy+fld(h,w,3,.8),xx+fld(h,w,3,.8)],order=1),.7)*a[...,3]*al
    a=a.copy();a[...,:3]=a[...,:3]*(1-m[...,None])+np.array(col)*m[...,None];return a
if __name__=='__main__':
    U=lambda x,y:((x-40)*4+30,(y+10)*4+30)
    c={n:cut(load(n),WH) for n in['horn1','horn2','ear1','ear2','head','tuft','beard','nose']}
    e={n:cut(load(n),WH,wob=1.4,fine=.5,rim=.5) for n in['snout','eyes','m1','m2','m3','m4','t2','t3']}
    bl=np.zeros_like(c['head']);b=over(bl,c['ear1'],None);b=over(b,c['ear2'],None)
    for n,ls in(('horn1',[[(103,25),(98,35)],[(115,37),(107,44)]]),('horn2',[[(140,14),(134,24)],[(152,29),(143,35)]])):
        h=c[n]
        for l in ls: h=ink(h,[U(*q) for q in l],11,(.36,.29,.78))
        b=over(b,h)
    b=over(b,c['beard']);b=ink(b,[U(134,132),U(136,142)],4,(.6,.55,.75),.5);b=ink(b,[U(145,130),U(143,143)],4,(.6,.55,.75),.5)
    b=over(b,c['head']);b=over(b,c['tuft']);b=ink(b,[U(131,40),U(136,46),U(134,52)],4,(.6,.55,.75),.6);b=ink(b,[U(146,39),U(149,46)],4,(.6,.55,.75),.6)
    b=over(b,c['nose']);b=over(b,e['snout'],(2,2,2,.3))
    INK=(.11,.09,.19)
    def dots(a,dx,dy):
        for x in(119,156):
            t=np.zeros_like(a);X,Y=U(x+dx,77+dy);yy,xx=np.mgrid[:a.shape[0],:a.shape[1]];t[...,3]=np.clip(13.5-np.hypot(xx-X+fld(*xx.shape,6,1),yy-Y),0,1);t[...,:3]=.985;a=over(a,t,None)
        return a
    for bn in('n','u'):
        k=b
        if bn=='u': k=ink(k,[U(108,57),U(115,52),U(125,54)],12,INK);k=ink(k,[U(149,53),U(158,49),U(167,54)],12,INK)
        o=over(k,e['eyes'],(2,2,2,.3))
        save(dots(o,3.4,-4.5),f'head_r{bn}',.66);save(dots(o,-.5,-3.5),f'head_c{bn}',.66)
        x=k
        for p in([(110,78),(119,83),(129,78)],[(147,77),(156,82),(166,77)]): x=ink(x,[U(*q) for q in p],12,INK)
        save(x,f'head_b{bn}',.66)
    z=np.zeros_like(c['head']);z0=z.copy();z0[...,3]=0
    q=ink(np.dstack([z[...,:3],np.ones(z.shape[:2])]),[U(130,115),U(135,119),U(140,115),U(145,119),U(151,114)],11,(1,1,1),1);m=z.copy();m[...,:3]=INK;m[...,3]=q[...,0];save(m,'m0',.66)
    save(e['m1'],'m1',.66);save(over(e['m2'],e['t2'],None),'m2',.66);save(over(e['m3'],e['t3'],None),'m3',.66);save(e['m4'],'m4',.66)
    bd=over(cut(load('body'),WH),cut(load('chest'),WH));save(bd,'body',.66)
    lg=over(cut(load('leg'),WH),cut(load('hoof'),WH));lg=ink(lg,[(30+31*4,30+5*4),(30+31*4,30+16*4)],8,(.2,.15,.45));save(lg,'leg',.66)
    # brass pin
    yy,xx=np.mgrid[:44,:44];r=np.hypot(xx-22,yy-22);p=np.zeros((44,44,4));lit=np.clip(1-np.hypot(xx-16,yy-15)/24,0,1);p[...,0]=.62+.38*lit;p[...,1]=.45+.42*lit;p[...,2]=.16+.42*lit;p[...,3]=np.clip(17-r,0,1);save(p,'pin')
    for i in range(9): save(cut(load(f'L{i}'),RE,wob=2.4,fine=.9),f'L{i}')
    for i in range(7): save(cut(load(f'mail{i}'),WH,wob=1.6,fine=.35,rim=.7,flat=True),f'mail{i}')
    save(cut(load('rules'),WH,wob=1,fine=.3,rim=.7,flat=True),'rules')
    r=load('rules');h,w=r.shape[:2];s=cut(r,WH,wob=20,fine=2);s[...,:3]*=(tile(CR,h,w)**3)[...,None];save(s,'rules2')
    # crumpled ball: random facets shaded like a sphere
    n=360;yy,xx=np.mgrid[:n,:n];pt=rng.uniform(0,n,(90,2));wx,wy=xx+fld(n,n,8,4),yy+fld(n,n,8,4);D=((wx[...,None]-pt[:,0])**2+(wy[...,None]-pt[:,1])**2);j=D.argmin(-1);f=rng.uniform(.86,1.05,90)[j];sd=np.sort(D,-1);cr=np.clip((np.sqrt(sd[...,1])-np.sqrt(sd[...,0]))/7,0,1)
    rr=np.hypot(xx-180,yy-180)+fld(n,n,16,7);sh=np.clip(1.12-np.hypot(xx-130,yy-120)/520,.62,1.03);b=np.zeros((n,n,4));b[...,:3]=(f*sh*(.9+.1*cr))[...,None]*np.array([1,.99,.95]);b[...,3]=np.clip(150-rr,0,1)
    for k in range(26):
        y=rng.integers(60,300);x=rng.integers(50,260);b=ink(b,[(x,y),(x+rng.integers(20,70),y+rng.integers(-24,24))],3,(.35,.45,.75),.4)
    save(b,'ball')
    # rubber stamp ink: blotchy, with dry gaps
    for n in('stampA','stampB'):
        a=load(n);h,w=a.shape[:2];yy,xx=np.mgrid[:h,:w];A=MC(a[...,3],[yy+fld(h,w,2.5,1.1),xx+fld(h,w,2.5,1.1)],order=1);k=fld(h,w,2,1)*.6+fld(h,w,14,1)*.7;A=A*np.clip(.93-.55*(k>1.05)-.13*np.clip(k,-1,1),.05,1);idx=DT(a[...,3]<.5,return_distances=False,return_indices=True);save(np.dstack([a[idx[0],idx[1],:3],G(A,.6)]),n)
    # printed slide picture with a white margin, and the thought cloud cut out by hand
    im=Image.open('img/i-000.png').convert('RGB').resize((760,1017),Image.LANCZOS);pr=Image.new('RGBA',(806,1063),(251,249,244,255));pr.paste(im,(23,23));P=Image.new('RGBA',(846,1103));P.paste(pr,(20,20));save(cut(np.asarray(P,float)/255,WH,wob=1,fine=.3,rim=.7,flat=True),'print')
    from PIL import ImageDraw
    big=Image.open('img/i-000.png').convert('RGB');cr=big.crop((170,20,730,350)).resize((840,495),Image.LANCZOS);C=np.dstack([np.asarray(cr,float)/255,np.zeros((495,840))]);R=C
    m=(R[...,2]>.72)|((R[...,0]>.75)&(R[...,2]<.6));import scipy.ndimage as nd
    m=nd.binary_closing(m,iterations=9);lab,_=nd.label(m);m=nd.binary_fill_holes(lab==np.bincount(lab[lab>0]).argmax());C[...,3]=G(m.astype(float),1.2);C=np.pad(C,((30,30),(30,30),(0,0)));save(cut(C,WH,wob=1.5,fine=.6,border=11),'cloud')
    # coloured sheets
    def sheet(w,h,col,n,tx=RE):
        t=np.tile(tx,(2,3))[:h,:w];lum=1+fld(h//8+1,w//8+1,18,.022);lum=np.asarray(Image.fromarray(lum).resize((w,h),Image.BICUBIC));o=np.array([int(col[i:i+2],16)/255 for i in(1,3,5)])*(t*lum)[...,None]+rng.normal(0,.008,(h,w,1))
        A=np.ones((h,w));ed=fld(h,1,30,3)[:,0]+fld(h,1,1.6,.8)[:,0]+9;xx=np.arange(w);A=np.clip(xx[None]-ed[:,None],0,1)*np.clip(w-xx[None]-ed[::-1][:,None],0,1);save(np.dstack([np.clip(o,0,1),A]),n)
    sheet(2060,1180,'#0f447b','navy');sheet(2060,1180,'#74408a','purple');sheet(2300,1180,'#f0701c','orange')
    # masking tape: see-through, torn ends
    for k in range(3):
        h,w=64,230;t=tile(WH,h,w)**1.4;xx=np.arange(w)[None]+fld(h,1,1.6,3)+np.zeros((h,w));o=np.array([.93,.86,.68])*(t*(1+.05*np.sin(np.arange(w)/3+k)))[...,None];save(np.dstack([np.clip(o,0,1),.86*np.clip(xx-8,0,1)*np.clip(w-8-xx,0,1)]),f'tape{k}')
    g=np.clip(.5+fld(512,512,1.1,.23)+fld(512,512,5,.10),0,1);Image.fromarray((np.dstack([np.full((512,512,3),255.),255*np.clip((g-.20)*3.2,0,1)])).astype('uint8'),'RGBA').save('sp/chalk.png')
