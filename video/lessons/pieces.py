# turns every registered piece into textured paper
import os,sys,json,hashlib,numpy as np
from PIL import Image
sys.path.insert(0,'../vid')
import importlib.util
sp=importlib.util.spec_from_file_location('cut','../vid/cut.py');K=importlib.util.module_from_spec(sp);sp.loader.exec_module(K)
from multiprocessing import Pool
def one(k):
    K.rng=np.random.default_rng(int(hashlib.md5(k.encode()).hexdigest()[:8],16));s=json.load(open(f'raw/{k}.json'));R=lambda i:K.load(f'{k}_{i}')
    if s['kind']=='icon':
        o=None
        for i in range(s['n']):
            c=K.cut(R(i),K.WH,wob=1.7,fine=.55,rim=.8);o=c if o is None else K.over(o,c,(3,4,3.2,.36))
    elif s['kind']=='card': o=K.cut(R(0),K.WH,wob=1.1,fine=.32,rim=.6,flat=True)
    elif s['kind']=='letter': o=K.cut(R(0),K.RE,wob=2.4,fine=.8)
    elif s['kind']=='stamp':
        a=R(0);h,w=a.shape[:2];yy,xx=np.mgrid[:h,:w];A=K.MC(a[...,3],[yy+K.fld(h,w,2.5,.9),xx+K.fld(h,w,2.5,.9)],order=1);q=K.fld(h,w,2,1)*.6+K.fld(h,w,14,1)*.7;A=A*np.clip(.95-.5*(q>1.1)-.12*np.clip(q,-1,1),.05,1);c=[int(s['col'][i:i+2],16)/255 for i in(1,3,5)];o=np.dstack([np.ones((h,w,3))*c,K.G(A,.6)])
    elif s['kind']=='crop':
        p,x,y,w,h=s['c'][:5];im=Image.open(f'crop/pg-{p:02d}.png').convert('RGB');f=im.width/646;c=im.crop([round(v*f) for v in(x,y,x+w,y+h)]);W=min(1000,max(560,c.width));c=c.resize((W,round(W*h/w)),Image.LANCZOS)
        b=18;P=Image.new('RGBA',(W+2*b,c.height+2*b),(251,249,244,255));P.paste(c,(b,b));Q=Image.new('RGBA',(P.width+60,P.height+60));Q.paste(P,(30,30));o=K.cut(np.asarray(Q,float)/255,K.WH,wob=1.1,fine=.3,rim=.6,flat=True)
    K.save(o,k);return k
def bg(kc):
    k,c=kc;K.rng=np.random.default_rng(int(hashlib.md5(k.encode()).hexdigest()[:8],16));w,h=2300,1300;K.tile(K.RE,9,9)
    t=np.tile(K.RE,(2,3))[:h,:w];l=1+K.fld(h//8+1,w//8+1,18,.022);l=np.asarray(Image.fromarray(l).resize((w,h),Image.BICUBIC));o=np.array([int(c[i:i+2],16)/255 for i in(1,3,5)])*(t*l)[...,None]+K.rng.normal(0,.006,(h,w,1))
    ed=K.fld(h,1,30,3)[:,0]+K.fld(h,1,1.6,.8)[:,0]+9;eb=K.fld(1,w,30,3)[0]+K.fld(1,w,1.6,.8)[0]+9;x=np.arange(w)[None];y=np.arange(h)[:,None];A=np.clip(x-ed[:,None],0,1)*np.clip(w-x-ed[::-1][:,None],0,1)*np.clip(y-eb[None],0,1)*np.clip(h-y-eb[::-1][None],0,1)
    Image.fromarray((np.clip(np.dstack([o,A]),0,1)*255).astype('uint8'),'RGBA').save(f'sp/{k}.png',format='WEBP',quality=93,method=2)
if __name__=='__main__':
    from glob import glob
    T=[os.path.basename(f)[:-5] for f in glob('raw/*.json')];T=[k for k in T if not os.path.exists(f'sp/{k}.png')];B=[x for x in json.load(open('bgs.json')).items() if not os.path.exists(f'sp/{x[0]}.png')]
    with Pool(3) as p: p.map(one,T,4);p.map(bg,B,2)
    S={os.path.basename(f)[:-4]:Image.open(f).size for f in glob('sp/*.png')};open('sizes.js','w').write('window.SIZES='+json.dumps(S));print(len(T),'cut',len(B),'sheets',len(S),'total')
