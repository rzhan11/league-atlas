"""Normalize locally supplied OP.GG pages and Riot Data Dragon files.
Never fetch pages in a user's browser. Keep mirrored observations only once.
Usage: python normalize.py path/to/export
See README for input names.
"""
import html,json,re,sys
from pathlib import Path
from collections import Counter
root=Path(__file__).resolve().parent
def js(name):
 return json.loads((root/'dist'/name).read_text().split('=',1)[1].split(';')[0])
ch=js('champs.js')
stats=js('data.js')
def norm(x):return re.sub('[^a-z]','',x.lower())
byname={norm(v[0]):k for k,v in ch.items()}
raw=Path(sys.argv[1])
edges={}
duos={}
traits={}
for a in ch:
 c=json.loads((raw/(a+'.json')).read_text())['data'][a]
 traits[a]={k:c['stats'][k] for k in ['hp','movespeed','attackrange','armor','spellblock','hpregen']}
 if a in stats:
  for b,values in stats[a]['vs'].items():
   if (b,a) not in edges:edges[a,b]=values
  page=html.unescape((raw/'stats'/(stats[a]['slug']+'-duo')).read_text()).replace('\\"','"')
  assert 'Patch 16.24' in page
  duos[a]={}
  for n,wr,j in re.findall(r'"play":(\d+),"synergy_position":"JUNGLE","win_rate":([\d.]+),"pick_rate":[\d.]+,"synergy_champion_name":"([^"]+)"',page):
   assert re.fullmatch("[A-Za-z '.&-]+",j)
   duos[a][j]=[round(float(wr)*100,2),int(n)]
  assert len(duos[a])>=5
for slug,a in byname.items():
 path=raw/'stats'/(slug+'-counter')
 if not path.exists():continue
 page=html.unescape(path.read_text())
 if 'Patch 16.24' not in page or 'Counters for Top' not in page:continue
 body=' '.join(re.sub('<[^>]+>',' ',page).split()).split('Search a champion Win rate Games ')[-1]
 for op,wr,num in re.findall(r"([\w'. ]+?) ([\d.]+)% ([\d,]+)",body):
  b=byname.get(norm(op))
  if not b or a==b or (b,a) in edges or (a,b) in edges:continue
  edges[a,b]=[float(wr),int(num.replace(',',''))]
out=dict(patch='16.24',edges=[[a,b,w,n] for (a,b),(w,n) in edges.items()],duos=duos,traits=traits)
print(len(edges),sum(n for _,n in edges.values()),Counter(j for v in duos.values() for j in v))
(root/'snapshot.json').write_text(json.dumps(out,sort_keys=True))
