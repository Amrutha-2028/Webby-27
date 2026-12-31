import numpy as np,soundfile as sf
v,sr=sf.read('a/v.wav');N=int(14.9*48000);R=48000;rng=np.random.default_rng(3)
v=np.interp(np.arange(0,len(v),sr/R),np.arange(len(v)),v);v=v/np.abs(v).max()*.86
x=np.zeros(N);x[:len(v)]+=v
fx=np.zeros(N)
def put(t,s,g):
    i=int(t*R);s=s[:N-i];fx[i:i+len(s)]+=s*g
def tone(f0,f1,d,dec):
    n=int(d*R);t=np.arange(n)/R;f=f0*(f1/f0)**(t/d);return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*dec)*np.minimum(1,t*400)
def noise(d,lo,hi,shape):
    n=int(d*R);X=np.fft.rfft(rng.standard_normal(n));f=np.fft.rfftfreq(n,1/R);X[(f<lo)|(f>hi)]=0;y=np.fft.irfft(X,n);y/=np.abs(y).max();return y*shape(np.linspace(0,1,n))
pop=lambda:tone(420,900,.09,38);whoosh=lambda d=.45:noise(d,250,2600,lambda u:np.sin(np.pi*u)**2);thud=lambda:tone(150,60,.2,20)
click=lambda:noise(.018,1800,6500,lambda u:(1-u)**4)
for i in range(22): put(.12+i*.047,click(),.05)
for i in range(4): put(.62+i*.05,thud(),.10)
for i in range(8): put(1.78+i*.045,thud(),.11)
put(3.24,pop(),.2);put(4.6,whoosh(.55),.2);put(5.06,pop(),.2);put(6.0,pop(),.16);put(6.82,whoosh(),.2)
for i in range(18): put(7.1+i*.045,click(),.06)
put(8.02,noise(.22,900,5000,lambda u:np.sin(np.pi*u)),.12);put(8.6,whoosh(),.2)
for i in range(3): put(9.24+i*.17,thud(),.22)
for t in(10.05,10.48,11.03): put(t,thud(),.38);put(t,click(),.18)
put(11.79,noise(.75,1200,2400,lambda u:np.sin(np.pi*u)),.05);put(12.4,pop(),.2)
for f,t in((784,13.72),(1175,13.84)): put(t,tone(f,f,.7,7),.10)
y=x+fx;y=np.tanh(y*1.05);print('peak',np.abs(y).max(),'voice rms',np.sqrt((v**2).mean()),'fx peak',np.abs(fx).max());sf.write('a/mix.wav',y,R)
