import torch,sys,os,time,soundfile as sf,warnings,logging
warnings.filterwarnings('ignore');torch.set_num_threads(2)
from parse import load
from chatterbox.tts import ChatterboxTTS
me,of=int(sys.argv[1]),int(sys.argv[2]);seed=int(sys.argv[3]) if len(sys.argv)>3 else 0;only=sys.argv[4].split(',') if len(sys.argv)>4 else None
m=ChatterboxTTS.from_pretrained('cpu')
J=[(f'{n}_{s["id"]}_{i}',l['say']) for n in range(1,8) for s in load(n) for i,l in enumerate(s['lines'])]
if only: J=[j for j in J if j[0] in only]
for k,(name,txt) in enumerate(J):
    f=f'voice/{name}.{seed}.wav'
    if k%of!=me or os.path.exists(f): continue
    torch.manual_seed(100+seed*977+k);t=time.time();w=m.generate(txt,exaggeration=.5,cfg_weight=.5,temperature=.72);sf.write(f+'.tmp.wav',w.squeeze().numpy(),m.sr);os.rename(f+'.tmp.wav',f)
    print(k,len(J),name,round(w.shape[-1]/m.sr,1),round(time.time()-t),flush=True)
