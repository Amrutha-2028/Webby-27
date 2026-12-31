import sys,json,subprocess,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
K=Kokoro('model/kokoro.onnx','model/voices.bin')
L=[("This robot looks like it's thinking about what to wear.",.28),
("But is it?",.42),
("Nope. It's matching patterns.",1.05),
("Nobody wrote it a list of rules.",.22),
("You show it examples: spam, not spam, spam.",.25),
("And the computer finds the pattern by itself.",.0)]
def make(v,speed=1.0,out=None):
    parts=[np.zeros(int(.35*24000),np.float32)];lines=[];t=.35
    for s,g in L:
        a,sr=K.create(s,voice=v,speed=speed,lang='en-us')
        nz=np.where(np.abs(a)>.012)[0];a=a[max(0,nz[0]-500):nz[-1]+1800]
        lines.append(dict(text=s,start=t,end=t+len(a)/sr));parts+=[a,np.zeros(int(g*sr),np.float32)];t+=len(a)/sr+g
    x=np.concatenate(parts);sf.write(out or f'a/{v}.wav',x,24000);return x,lines
