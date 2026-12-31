import json,sys
from parse import load
def caps(L): # subtitles: whole sentences when short, else split evenly near commas and joining words
    S=[];c=[]
    for w in L:
        c.append(w)
        if w[0].rstrip('”"')[-1:] in '.?!' and w[0] not in('v.','vs.'): S.append(c);c=[]
    if c:S.append(c)
    n=lambda q:len(' '.join(x[0] for x in q));M=39;out=[]
    J={'and','but','or','so','because','that','to','for','with','from','in','on','of','when','if','then','where','who','it','you'}
    for q in S:
        k=-(-n(q)//M)
        while 1: # best split into k pieces
            best=None
            def go(st,k,acc):
                nonlocal best
                if k==1:
                    p=acc+[q[st:]]
                    if n(p[-1])>M: return
                    m=n(q)/len(p);v=sum(((n(x)-m)/8)**2 for x in p)
                    for x in p[:-1]:
                        a=x[-1][0];b=q[q.index(x[-1])+1][0].lower();v+=-1.6 if a[-1] in ',:' else(-.5 if b in J else .3);v+=1.2 if a.lower() in('a','the','an','to','of','your','you','in','and','is','it','its')else 0
                    if best is None or v<best[0]: best=(v,p)
                    return
                for e in range(st+1,len(q)-k+2):
                    if n(q[st:e])>M: break
                    go(e,k-1,acc+[q[st:e]])
            go(0,k,[])
            if best: break
            k+=1
        for p in best[1]:
            if out and best[1].__len__()==1 and out[-1][1] and n(out[-1][0])+n(p)+1<=30: out[-1][0].extend(p) if 0 else out.__setitem__(-1,(out[-1][0]+p,True))
            else: out.append((p,len(best[1])==1))
    return [[c[0][1],c[-1][2]+.35,' '.join(x[0] for x in c)] for c,_ in out]
def pack(n,scenes,mouth,dur):
    D=dict(n=n,scenes=[],caps=[],lines=[],cuet=[],mouth=mouth,dur=dur)
    for s in scenes:
        cues={}
        for l in s['lines']:
            W=l['timed'];D['caps']+=caps(W);D['lines'].append([W[0][1],W[-1][2],W[-1][0].endswith('?')])
            for w in W:
                if w[3]: cues[w[3]]=round(w[1],3);D['cuet'].append(round(w[1],3))
        D['scenes'].append(dict(id=s['id'],bg=s['bg'],t0=s['t0'],t1=s['t1'],cues=cues))
    for a,b in zip(D['caps'],D['caps'][1:]): a[1]=min(a[1],b[0]) if b[0]-a[1]<.6 else a[1]
    open(f'out/L{n}.js','w').write('const D='+json.dumps(D)+';')
if __name__=='__main__':
    for n in map(int,sys.argv[1:]):
        t=.4;S=load(n);m=[]
        for s in S:
            s['t0']=round(t-.25,2) if t>.5 else 0
            for l in s['lines']:
                l['timed']=[]
                for sh,sp,c in l['words']: d=.31*len(sp);l['timed'].append([sh,t,t+d-.02,c]);m.append([t,t+.12,'CDEB'[int(t*7)%4]]);t+=d
                t+=.35+l['pause']
            s['t1']=t;t+=.3
        pack(n,S,m,t)
