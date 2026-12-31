# voice + paper / tape / marker / stamp noises, all made here from filtered noise
import numpy as np,soundfile as sf,json
from scipy.signal import fftconvolve
L=json.load(open('v2/words.json'));W=lambda l,n:L[l]['words'][n][1]
v,sr=sf.read('v2/v.wav');R=48000;N=int(17.5*R);rng=np.random.default_rng(8)
v=np.interp(np.arange(0,len(v),sr/R),np.arange(len(v)),v);v=v/np.abs(v).max()*.86;x=np.zeros(N);x[:len(v)]=v[:N];fx=np.zeros(N)
def put(t,s,g):
    i=max(0,int(t*R));s=s[:N-i];fx[i:i+len(s)]+=s*g*rng.uniform(.8,1.15)
def nz(d,lo,hi,sh):
    n=int(d*R);X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/R);X*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4);y=np.fft.irfft(X,n);return y/np.abs(y).max()*sh(np.linspace(0,1,n))
def crackle(d,k): # paper crinkle: lots of tiny random snaps
    n=int(d*R);y=np.zeros(n)
    for _ in range(k):
        i=int(rng.beta(1.4,1.8)*n);s=nz(rng.uniform(.002,.009),1500,9000,lambda u:(1-u)**3)*rng.exponential(.4);m=min(len(s),n-i);y[i:i+m]+=s[:m]
    return np.clip(y,-1,1)
slap=lambda:nz(.07,180,3200,lambda u:np.exp(-u*9)*np.minimum(1,u*60))
def lay(t,g=.2): put(t,slap(),g);put(t+.015,crackle(.10,14),g*.6)
def drag(t,d=.5,g=.13):
    for k in range(4): put(t+k*d/4,nz(d/4*rng.uniform(.8,1.3),500,5200,lambda u:np.sin(np.pi*u)**.7),g*(1-.15*k))
    put(t,crackle(d,60),g*.7)
def pen(t,d,g=.05):
    k=int(d/.075)+1
    for i in range(k): put(t+i*d/k,nz(rng.uniform(.045,.075),1800,6000,lambda u:np.sin(np.pi*u)**.6),g)
def stamp(t): put(t,nz(.13,45,420,lambda u:np.exp(-u*7)*np.minimum(1,u*50)),.55);put(t,slap(),.22)
lay(.02,.16);lay(W(0,7),.22)
for i in range(9): put(W(1,0)-.42+i*.083,slap(),.11)
pen(W(1,2),.5,.075);drag(4.83);pen(W(1,7),.6);pen(W(1,8)+.15,.4,.06);drag(6.75);pen(W(2,0),.55);lay(W(2,4)-.02);lay(W(2,6)+.08);lay(8.8)
c=W(3,4);put(c+.12,crackle(.42,230),.34);put(c+.62,nz(.3,300,1800,lambda u:np.sin(np.pi*u)**2),.10);put(c+1.05,nz(.09,90,900,lambda u:np.exp(-u*8)),.16)
for i in range(7): lay(W(3,7)+.06+i*.125,.17)
for n in(0,1,3): stamp(W(4,n)-.03)
for t,d in((W(4,8),.3),(W(4,8)+.3,.3),(W(4,10),.4),(W(4,12),.35),(W(4,14),.4),(W(4,16),.35)): pen(t,d)
n=int(.16*R);ir=rng.standard_normal(n)*np.exp(-np.arange(n)/R*34);ir/=np.sqrt((ir**2).sum());room=lambda s,w:s+w*fftconvolve(s,ir)[:N]   # a small room, so voice and hands sound like they're in the same place
t=np.fft.irfft(np.fft.rfft(rng.standard_normal(N))/np.maximum(1,np.fft.rfftfreq(N,1/R)/120),N);t=t/np.abs(t).max()*.006
y=np.tanh((room(x,.07)+room(fx,.14)+t)*1.03);y[-int(.25*R):]*=np.linspace(1,0,int(.25*R));print('peak',round(np.abs(y).max(),2));sf.write('v2/mix.wav',y,R)
