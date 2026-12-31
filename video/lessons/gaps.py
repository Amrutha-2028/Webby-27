import json,sys
for n in map(int,sys.argv[1:] or range(1,8)):
    D=json.loads(open(f'out/L{n}.js').read()[8:-1]);E=sorted(e[1] for e in json.load(open(f'out/L{n}.ev.json')))
    for s in D['scenes']:
        P=[s['t0']]+[e for e in E if s['t0']-.3<=e<=s['t1']]+[s['t1']]
        for a,b in zip(P,P[1:]):
            if b-a>(1.6 if a==P[0] else 5): print(n,s['id'],'start' if a==P[0] else 'mid','%.1f..%.1f (%.1fs)'%(a-s['t0'],b-s['t0'],b-a),'|',' '.join(c[2] for c in D['caps'] if c[0]<b and c[1]>a)[:110])
