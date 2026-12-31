# exact start/end of every scripted word, plus a listen-back check that the right words were said
import sys,os,re,json,glob,torch,torchaudio,soundfile as sf,numpy as np
from parse import load
torch.set_num_threads(2);B=torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H;m=B.get_model();lab={c:i for i,c in enumerate(B.get_labels())}
def al(f,words):
    y,sr=sf.read(f);y=y.astype('float32');z=torchaudio.functional.resample(torch.tensor(y)[None],sr,16000);z=torch.nn.functional.pad(z,(1600,3200))
    with torch.inference_mode(): e=torch.log_softmax(m(z)[0],-1)
    T=[];own=[]
    for i,w in enumerate(words):
        for ch in re.sub(r"[^A-Z']",'',w.upper()): T.append(lab[ch]);own.append(i)
        T.append(lab['|']);own.append(-1)
    T,own=T[:-1],own[:-1];p,sc=torchaudio.functional.forced_align(e,torch.tensor([T]));sp=torchaudio.functional.merge_tokens(p[0],sc[0].exp());R=z.shape[1]/e.shape[1]/16000;o={}
    for s,w in zip(sp,own):
        if w<0: continue
        a,b=s.start*R-.1,s.end*R-.1;q=o.setdefault(w,[a,b,[]]);q[1]=b;q[2].append(s.score)
    g=''.join(B.get_labels()[k] for k in torch.unique_consecutive(e[0].argmax(-1)).tolist() if k)
    return[[round(max(0,o[i][0]),3),round(o[i][1],3),round(float(np.mean(o[i][2])),2)] if i in o else None for i in range(len(words))],len(y)/sr,g.replace('|',' ')
out=json.load(open('align.json')) if os.path.exists('align.json') else {}
for n in map(int,sys.argv[1:]):
    for s in load(n):
        for i,l in enumerate(s['lines']):
            for f in glob.glob(f'voice/{n}_{s["id"]}_{i}.*.wav'):
                k=os.path.basename(f)[:-4]
                if k in out or 'tmp' in k: continue
                w=[x for q in l['words'] for x in q[1]];a,d,g=al(f,w);out[k]=dict(w=a,dur=d,heard=g,say=l['say'])
                low=[(w[j],a[j][2]) for j in range(len(w)) if a[j] and a[j][2]<.45]
                gap=max([a[j+1][0]-a[j][1] for j in range(len(w)-1) if a[j] and a[j+1]]+[0]);tail=d-max(x[1] for x in a if x);rate=len(w)/d
                if low or gap>1.1 or tail>1.3 or rate<1.7: print(k,'rate %.1f gap %.1f tail %.1f'%(rate,gap,tail),low,'|',l['say'],'|',g)
json.dump(out,open('align.json','w'))
