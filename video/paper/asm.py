# picks a take per line, trims it, levels it, checks the words, writes voice + timings
import numpy as np,soundfile as sf,json,re,sys
from faster_whisper import WhisperModel
T=["Okay, so this robot looks like it's picking out an outfit, right?","But it's not really thinking. It's just matching patterns.","Your spam filter does the same thing.","Nobody wrote it a rulebook. It just got shown a ton of emails.","Spam... not spam... spam. And after a while, it figured out what the spam ones have in common."]
W=WhisperModel('small.en',compute_type='int8',cpu_threads=4)
def tr(x,sr):
    s,_=W.transcribe(np.interp(np.arange(0,len(x),sr/16000),np.arange(len(x)),x).astype(np.float32),word_timestamps=True);return [w for z in s for w in z.words]
if len(sys.argv)<2:
    for i in range(5):
        for k in(0,1):
            x,sr=sf.read(f'v2/l{i}_{k}.wav');print(i,k,round(len(x)/sr,2),''.join(w.word for w in tr(x,sr)))

else:
    G=[.30,.62,.42,.45,0];R=24000;out=[np.zeros(int(.25*R))];t=.25;L=[]
    for i,s in enumerate(T):
        x,sr=sf.read(f'v2/l{i}_1.wav');assert sr==R;e=np.convolve(np.abs(x),np.ones(240)/240,'same');nz=np.where(e>.012)[0];x=x[max(0,nz[0]-700):nz[-1]+1500];x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.115
        x[:200]*=np.linspace(0,1,200);x[-600:]*=np.linspace(1,0,600)
        ws=tr(x,R);tk=s.split();hw=[]
        for w in ws:
            q=re.sub(r"[^a-z']",'',w.word.lower())
            if hw and hw[-1][0]=='rule' and q=='book': hw[-1]=['rulebook',hw[-1][1],w.end]
            else: hw.append([q,w.start,w.end])
        assert [h[0] for h in hw]==[re.sub(r"[^a-z']",'',k.lower()) for k in tk],(hw,tk)
        L.append(dict(text=s,start=round(t,2),end=round(t+len(x)/R,2),words=[[k,round(t+float(h[1]),2),round(t+float(h[2]),2)] for k,h in zip(tk,hw)]));out+=[x,np.zeros(int(G[i]*R))];t+=len(x)/R+G[i]
    y=np.concatenate(out);sf.write('v2/v.wav',y/np.abs(y).max()*.9,R);json.dump(L,open('v2/words.json','w'));open('v2/t.txt','w').write(' '.join(T).replace('...','.'))
    for l in L: print(l['start'],l['end'],[(w[0],w[1]) for w in l['words']])
