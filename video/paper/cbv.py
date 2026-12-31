import torch,sys,time,numpy as np,soundfile as sf
torch.set_num_threads(4)
from chatterbox.tts import ChatterboxTTS
m=ChatterboxTTS.from_pretrained('cpu');print('loaded',flush=True)
L=["Okay, so this robot looks like it's picking out an outfit, right?",
"But it's not really thinking. It's just matching patterns.",
"Your spam filter does the same thing.",
"Nobody wrote it a rulebook. It just got shown a ton of emails.",
"Spam... not spam... spam. And after a while, it figured out what the spam ones have in common."]
for k in range(2):
    for i,s in enumerate(L):
        torch.manual_seed(11+k*7+i);t=time.time()
        w=m.generate(s,exaggeration=[.6,.5][k],cfg_weight=[.4,.5][k],temperature=.75)
        sf.write(f'v2/l{i}_{k}.wav',w.squeeze().numpy(),m.sr);print(k,i,round(w.shape[-1]/m.sr,2),'s took',round(time.time()-t),flush=True)
