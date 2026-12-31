# joins one lesson: best takes -> timeline, subtitles, mouth shapes; then sound (python lesson.py N time|sound)
import sys,json,glob,re,os,subprocess,numpy as np,soundfile as sf
from parse import load
from fake import pack
R=48000;n=int(sys.argv[1]);A=json.load(open('align.json'));PICK=json.load(open('pick.json')) if os.path.exists('pick.json') else {}
if sys.argv[2]=='time':
    S=load(n);t=.55;V=[]
    for s in S:
        s['t0']=round(t-.3,2) if t>1 else 0
        for i,l in enumerate(s['lines']):
            k=f'{n}_{s["id"]}_{i}';seed=PICK.get(k,0);a=A[f'{k}.{seed}'];y,sr=sf.read(f'voice/{k}.{seed}.wav');w=a['w'];fl=[x for x in w if x]
            b=max(0,fl[0][0]-.09);e=min(len(y)/sr,fl[-1][1]+.22);y=y[int(b*sr):int(e*sr)];y=np.interp(np.arange(0,len(y),sr/R),np.arange(len(y)),y);f=int(.012*R);y[:f]*=np.linspace(0,1,f);f=int(.07*R);y[-f:]*=np.linspace(1,0,f);r=np.sqrt((y[np.abs(y)>.02]**2).mean());V.append((t,y*.11/r))
            j=0;l['timed']=[]
            for sh,sp,c in l['words']:
                q=[x for x in w[j:j+len(sp)] if x];j+=len(sp);l['timed'].append([sh,t+q[0][0]-b,t+q[-1][1]-b,c])
            t+=e-b+.46+l['pause']
        s['t1']=t;t+=.42
    dur=t+.55;x=np.zeros(int(dur*R))
    for a,y in V: i=int(a*R);x[i:i+len(y)]+=y
    sf.write(f'out/v{n}.wav',x/np.abs(x).max()*.86,R);open(f'out/d{n}.txt','w').write(' '.join(l['say'] for s in S for l in s['lines']))
    # mouth shapes in parallel chunks, cut at scene starts
    from concurrent.futures import ThreadPoolExecutor
    def m(i):
        s=S[i];a,b=s['t0'],S[i+1]['t0'] if i+1<len(S) else dur;p=f'out/m{n}_{i}';sf.write(p+'.wav',x[int(a*R):int(b*R)]/np.abs(x).max()*.86,R);open(p+'.txt','w').write(' '.join(l['say'] for l in s['lines']))
        r=subprocess.run(['../vid/rh/Rhubarb-Lip-Sync-1.13.0-Linux/rhubarb','-q','-f','json','-d',p+'.txt','--extendedShapes','GHX','--threads','2',p+'.wav'],capture_output=True,text=True);return[[round(a+c['start'],2),round(a+c['end'],2),c['value']] for c in json.loads(r.stdout)['mouthCues']]
    with ThreadPoolExecutor(2) as p: M=[c for q in p.map(m,range(len(S))) for c in q]
    pack(n,S,M,round(dur,2));print(n,'length',round(dur,1),'s',len(M),'mouth shapes')
else:
    from scipy.signal import fftconvolve
    v,_=sf.read(f'out/v{n}.wav');N=len(v);fx=np.zeros(N);rng=np.random.default_rng(8+n);D=json.loads(open(f'out/L{n}.js').read()[8:-1])
    def put(t,s,g):
        i=max(0,int(t*R));s=s[:N-i];fx[i:i+len(s)]+=s*g*rng.uniform(.75,1.15)
    def nz(d,lo,hi,sh):
        k=int(d*R);X=np.fft.rfft(rng.standard_normal(k));f=np.fft.rfftfreq(k,1/R);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);y=np.fft.irfft(X,k);return y/np.abs(y).max()*sh(np.linspace(0,1,k))
    def crackle(d,k):
        m=int(d*R);y=np.zeros(m)
        for _ in range(k):
            i=int(rng.beta(1.4,1.8)*m);s=nz(rng.uniform(.002,.009),1500,9000,lambda u:(1-u)**3)*rng.exponential(.4);q=min(len(s),m-i);y[i:i+q]+=s[:q]
        return np.clip(y,-1,1)
    slap=lambda:nz(.07,180,3200,lambda u:np.exp(-u*9)*np.minimum(1,u*60))
    def lay(t,g=.17): put(t,slap(),g);put(t+.015,crackle(.10,14),g*.6)
    def drag(t,d=.5,g=.12):
        for k in range(4): put(t+k*d/4,nz(d/4*rng.uniform(.8,1.3),500,5200,lambda u:np.sin(np.pi*u)**.7),g*(1-.15*k))
        put(t,crackle(d,60),g*.7)
    def pen(t,d,g=.042):
        d=min(d,1.6);k=int(d/.075)+1
        for i in range(k): put(t+i*d/k,nz(rng.uniform(.045,.075),1800,6000,lambda u:np.sin(np.pi*u)**.6),g)
    last={};c=0
    for k,t,d in sorted(json.load(open(f'out/L{n}.ev.json')),key=lambda e:e[1]):
        if t>N/R-.3 or t-last.get(k,-9)<(.05 if k in('lay','slap') else .12): continue
        last[k]=t;c+=1
        if k=='lay': lay(t+.06)
        elif k=='slap': put(t+.06,slap(),.09)
        elif k=='pen': pen(t,d)
        elif k=='slide': drag(t,.28,.07)
        elif k=='stamp': put(t,nz(.13,45,420,lambda u:np.exp(-u*7)*np.minimum(1,u*50)),.5);put(t,slap(),.2)
    for s in D['scenes'][1:]: drag(s['t0']-.2)
    k=int(.16*R);ir=rng.standard_normal(k)*np.exp(-np.arange(k)/R*34);ir/=np.sqrt((ir**2).sum());room=lambda s,w:s+w*fftconvolve(s,ir)[:N]
    t=np.fft.irfft(np.fft.rfft(rng.standard_normal(N))/np.maximum(1,np.fft.rfftfreq(N,1/R)/120),N);t=t/np.abs(t).max()*.006
    y=np.tanh((room(v,.07)+room(fx,.14)+t)*1.03);y[-int(.3*R):]*=np.linspace(1,0,int(.3*R));sf.write(f'out/a{n}.wav',y,R);print(n,'sounds',c)
