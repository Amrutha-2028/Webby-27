import json,re
G=json.load(open('out/geo.json'))
def box(g):
    if g['k']=='pic':
        if not re.match(r'i[a-z0-9]{5,8}$',g['key']): return None
        w,h=(g['z'][0]-60)*g['s']*.8,(g['z'][1]-60)*g['s']*.8;return g['x']-w/2,g['y']-h/2,g['x']+w/2,g['y']+h/2
    x,y,w,h=g['x'],g['y'],g['w'],g['h']
    if g['k']=='h': n=str(g['t']).count('\n')+1;y+=h*.12;h=h*.72+(n-1)*h*1.05
    return x,y,x+w,y+h
seen=set()
for a in G:
    if a['k']!='h': continue
    A=box(a)
    for b in G:
        if b is a or b['L']!=a['L'] or b['scn']!=a['scn']: continue
        B=box(b)
        if not B: continue
        t0=max(a.get('at') or -9,b.get('at') or -9);t1=min(a.get('to') or 1e9,b.get('to') or 1e9)
        if t1-t0<.4: continue
        ox=min(A[2],B[2])-max(A[0],B[0]);oy=min(A[3],B[3])-max(A[1],B[1])
        n=str(b.get('t') or b.get('key'));k=tuple(sorted((str(a['t']),n)))+(a['scn'],)
        if ox>8 and oy>8 and k not in seen: seen.add(k);print(a['L'],a['scn'],repr(a['t']),'x',b['k'],repr(n),'by %d x %d'%(ox,oy))
