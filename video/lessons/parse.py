import re,json
def load(n):
    S=[];
    for l in open(f'L{n}.txt'):
        l=l.strip()
        if not l: continue
        if l[0]=='#': _,i,bg=l.split();S.append(dict(id=i,bg=bg,lines=[]));continue
        pause=0;m=re.search(r' ~([\d.]+)$',l)
        if m: pause=float(m[1]);l=l[:m.start()]
        # words: [(shown, [spoken words], cue)]
        W=[];cue=None
        for tk in re.findall(r'@\w|\[[^\]]+\][^\s]*|[^\s]+',l):
            if re.fullmatch(r'@\w',tk): cue=tk[1];continue
            m=re.match(r'\[([^|]+)\|([^\]]+)\](.*)',tk)
            W.append((m[1]+m[3],(m[2]+m[3]).split(),cue) if m else (tk,[tk],cue));cue=None
        S[-1]['lines'].append(dict(words=W,say=' '.join(' '.join(w[1]) for w in W),pause=pause))
    return S
if __name__=='__main__':
    t=0
    for n in range(1,8):
        S=load(n);w=sum(len(l['say'].split()) for s in S for l in s['lines']);t+=w;g=sum(l['pause']+.35 for s in S for l in s['lines'])+len(S)*.3;print(n,len(S),'scenes',sum(len(s['lines']) for s in S),'lines',w,'words ~%d s'%(w/3.1+g))
    print(t)
