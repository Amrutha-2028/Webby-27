import subprocess,numpy as np,sys,glob,re,json,os
from faster_whisper import WhisperModel
from parse import load
from difflib import SequenceMatcher as Q
m=WhisperModel('small.en',device='cpu',compute_type='int8',cpu_threads=2)
z=lambda s:re.sub(r"[^a-z0-9' ]",' ',s.lower()).split();H=json.load(open('heard.json')) if os.path.exists('heard.json') else {}
for n in map(int,sys.argv[1:]):
    for s in load(n):
        for i,l in enumerate(s['lines']):
            for f in glob.glob(f'voice/{n}_{s["id"]}_{i}.*.wav'):
                k=os.path.basename(f)[:-4]
                if 'tmp' in k or k in H: continue
                g=' '.join(x.text for x in m.transcribe(np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ar','16000','-ac','1','-f','f32le','-'],capture_output=True).stdout,'float32'),beam_size=4,condition_on_previous_text=False)[0]);H[k]=g;a,b=z(l['say']),z(g);r=Q(None,a,b).ratio()
                if a!=b: print(k,round(r,2),[(' '.join(a[o[1]:o[2]]),' '.join(b[o[3]:o[4]])) for o in Q(None,a,b).get_opcodes() if o[0]!='equal'])
json.dump(H,open('heard.json','w'))
