import sys,json,urllib.request,urllib.parse
k,name=sys.argv[1:3]
if name.startswith('?'):
    d=json.load(urllib.request.urlopen('https://images-api.nasa.gov/search?media_type=video&q='+urllib.parse.quote(name[1:]),timeout=30));name=d['collection']['items'][0]['data'][0]['nasa_id']
d=json.load(urllib.request.urlopen('https://images-api.nasa.gov/asset/'+urllib.parse.quote(name),timeout=30));h=[i['href'] for i in d['collection']['items'] if i['href'].endswith('.mp4')]
u=next((x for s in('~large','~medium','~orig') for x in h if s in x),h[0]).replace('http:','https:')
open(f'clip/src/{k}.mp4','wb').write(urllib.request.urlopen(urllib.parse.quote(u,safe=':/~%'),timeout=100).read());print(k,name,u[-14:])
