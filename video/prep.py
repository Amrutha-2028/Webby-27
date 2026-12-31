from voice import *
from faster_whisper import WhisperModel
import re
x,l=make('am_fenrir',1.0,'a/v.wav')
W=WhisperModel('small.en',compute_type='int8',cpu_threads=3)
s,_=W.transcribe(np.interp(np.arange(0,len(x),1.5),np.arange(len(x)),x).astype(np.float32),word_timestamps=True)
hw=[w for z in s for w in z.words]
out=[];i=0
for ln in l:
    ws=[]
    for tok in ln['text'].split():
        w=hw[i];i+=1
        assert re.sub(r'\W','',w.word.lower())==re.sub(r'\W','',tok.lower()),(w.word,tok)
        ws.append([tok,round(float(w.start),2),round(float(w.end),2)])
    ws[0][1]=max(ws[0][1],round(ln['start'],2)); out.append(dict(text=ln['text'],start=round(ln['start'],2),end=round(ln['end'],2),words=ws))
json.dump(dict(dur=len(x)/24000,lines=out),open('a/words.json','w'));print(len(x)/24000);[print(o['start'],o['end'],o['words']) for o in out]
open('a/t.txt','w').write(' '.join(z['text'] for z in l))
