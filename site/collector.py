"""Offline Riot Match-V5 importer. Run from the Site repository before publishing.
RIOT_API_KEY must be a production key for public use. Feed one ranked match ID
per line, e.g. python collector.py NA1 16.24 < match-ids.txt
Alternatively supply consenting seed PUUIDs in RIOT_SEEDS (comma separated).
Only aggregate statistics go into dist. Keep the private SQLite cache between runs.
"""
import json,os,re,sqlite3,sys,time,urllib.request,urllib.error,urllib.parse
from pathlib import Path
from collections import defaultdict
import lanes
from contextlib import closing
ROOT=Path(__file__).resolve().parent
CHAMPS=json.loads((ROOT/'dist/champs.js').read_text().split('=',1)[1].strip().rstrip(';'))
POOL=set('Garen Pantheon Mordekaiser Warwick Sion Darius DrMundo'.split())
ROUTES={p:r for r,s in [('americas','NA1 LA1 LA2 BR1'),('europe','EUW1 EUN1 TR1 RU ME1'),('asia','KR JP1'),('sea','OC1 SG2 TW2 VN2')] for p in s.split()}
def connect(path):
 db=sqlite3.connect(path)
 db.executescript('''
 CREATE TABLE IF NOT EXISTS state(k TEXT PRIMARY KEY,v REAL);
 CREATE TABLE IF NOT EXISTS games(id TEXT PRIMARY KEY,patch TEXT,a TEXT,b TEXT,won INT,gold INT,cs INT,xp INT);
 CREATE TABLE IF NOT EXISTS queue(id TEXT PRIMARY KEY);
 ''')
 lanes.init(db)
 return db
def state(db,k):
 row=db.execute('SELECT v FROM state WHERE k=?',(k,)).fetchone()
 return row[0] if row else 0
def setstate(db,k,v):
 db.execute('INSERT OR REPLACE INTO state VALUES(?,?)',(k,v))
 db.commit()
class Client:
 def __init__(self,db,platform,key,budget=100):
  self.db,self.key,self.budget=db,key,budget
  self.base='https://'+ROUTES[platform]+'.api.riotgames.com/lol/match/v5/matches/'
 def request(self,path):
  for attempt in range(4):
   if self.budget<=0: raise RuntimeError('Run budget reached. Pending matches saved.')
   self.budget-=1
   now=time.time()
   delay=state(self.db,'next')-now
   if delay>60:raise RuntimeError('Cooldown active. Pending matches saved.')
   if delay>0:time.sleep(delay)
   setstate(self.db,'next',time.time()+1.25)
   req=urllib.request.Request(self.base+path,headers={'X-Riot-Token':self.key})
   try:
    with urllib.request.urlopen(req,timeout=20) as resp:
     interval=1.25
     for prefix in ['X-App-Rate-Limit','X-Method-Rate-Limit']:
      used={int(sec):int(n) for n,sec in (s.split(':') for s in resp.headers.get(prefix+'-Count','').split(',') if ':' in s)}
      for part in resp.headers.get(prefix,'').split(','):
       if ':' not in part:continue
       limit,sec=map(int,part.split(':'))
       interval=max(interval,sec/max(1,limit)*1.05)
       if used.get(sec,0)>=limit:interval=max(interval,sec+1)
     setstate(self.db,'next',time.time()+interval)
     return json.load(resp)
   except urllib.error.HTTPError as e:
    if e.code==429:
     setstate(self.db,'next',time.time()+int(e.headers.get('Retry-After') or 120)+1)
     raise RuntimeError('Riot cooldown saved. Resume later.') from None
    if e.code==404:return None
    if e.code<500:raise RuntimeError('Riot HTTP '+str(e.code)) from None
   except (urllib.error.URLError,TimeoutError):pass
   setstate(self.db,'next',time.time()+2**(attempt+1))
  raise RuntimeError('Riot service unavailable. Pending matches saved.')
def pair(match,all_roles=False):
 info=match['info']
 if info['queueId']!=420 or info['gameDuration']<600:return
 tops=[p for p in info['participants'] if p['teamPosition']=='TOP']
 if len(tops)!=2 or tops[0]['teamId']==tops[1]['teamId']:return
 a,b=tops
 if a['championName'] not in POOL:a,b=b,a
 if all_roles:return a,b
 if a['championName'] not in POOL or b['championName'] not in CHAMPS:return
 return a,b
def ingest(db,client,mid,patch,all_roles=False):
 row=db.execute('SELECT patch,a FROM games WHERE id=?',(mid,)).fetchone()
 detail=db.execute('SELECT draft,lane FROM details WHERE id=?',(mid,)).fetchone()
 if not row or (row[1] and row[0]==patch and not detail):
  raw=client.request(mid)
  if not raw:
   with db:db.execute('DELETE FROM queue WHERE id=?',(mid,))
   return
  version='.'.join(raw['info']['gameVersion'].split('.')[:2])
  tops=pair(raw,all_roles)
  with db:
   if tops:
    a,b=tops
    d=lanes.draft(raw['info'],tops)
    db.execute('INSERT OR IGNORE INTO games VALUES(?,?,?,?,?,NULL,NULL,NULL)',(mid,version,a['championName'],b['championName'],int(a['win'])))
    db.execute('INSERT OR REPLACE INTO details VALUES(?,?,NULL)',(mid,json.dumps(d)))
   else:db.execute('INSERT OR IGNORE INTO games(id,patch) VALUES(?,?)',(mid,version))
 detail=db.execute('SELECT draft FROM details JOIN games USING(id) WHERE id=? AND patch=? AND lane IS NULL',(mid,patch)).fetchone()
 if detail:
  r=lanes.extract(client.request(mid+'/timeline'),json.loads(detail[0]))
  values=r['points'].get('10',[None]*3)
  with db:
   db.execute('UPDATE games SET gold=?,cs=?,xp=? WHERE id=?',(*values,mid))
   db.execute('UPDATE details SET lane=? WHERE id=?',(json.dumps(r),mid))
 with db:db.execute('DELETE FROM queue WHERE id=?',(mid,))

def aggregate(db,platform,patch,minimum=100):
 totals=defaultdict(lambda:[0]*6)
 for a,b,w,g,c,x in db.execute('SELECT a,b,won,gold,cs,xp FROM games WHERE patch=? AND a IS NOT NULL AND id GLOB ?',(patch,platform+'_*')):
  for first,second,sign in [(a,b,1),(b,a,-1)]:
   if first not in POOL:continue
   t=totals[first+'-'+second]
   t[0]+=1;t[1]+=w if sign==1 else 1-w
   if g is not None:
    t[2]+=1
    for i,n in enumerate([g,c,x]):t[i+3]+=sign*n
 return {k:dict(region=platform,patch=patch,games=n,wr=round(100*w/n,2),timelines=m,gold=round(g/m),cs=round(c/m,1),xp=round(x/m)) for k,(n,w,m,g,c,x) in totals.items() if m>=minimum}
def main(platform,patch,all_roles=False):
 import hashlib,fcntl
 if platform not in ROUTES or not re.fullmatch(r'\d+\.\d+',patch):raise ValueError('Invalid platform or patch')
 key=os.environ['RIOT_API_KEY']
 cache=ROOT/'.collector'
 cache.mkdir(exist_ok=True,mode=0o700)
 with open(cache/'lock','w') as lock,closing(connect(cache/('all-roles.db' if all_roles else 'stats.db'))) as db:
  fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
  client=Client(db,platform,key,int(os.getenv('RIOT_BUDGET','100')))
  def enqueue(ids):
   db.executemany('INSERT OR IGNORE INTO queue SELECT ? WHERE NOT EXISTS(SELECT 1 FROM games WHERE id=?)',((i,i) for i in ids if re.fullmatch(platform+r'_\d+',i)))
   db.commit()
  if not sys.stdin.isatty():enqueue(line.strip() for line in sys.stdin)
  try:
   for seed in set(os.getenv('RIOT_SEEDS','').split(','))-{''}:
    k=hashlib.sha256((platform+seed).encode()).hexdigest()
    since=int(state(db,k))
    if time.time()-since<3600:continue
    now=int(time.time())
    result=client.request('by-puuid/'+urllib.parse.quote(seed,safe='')+'/ids?queue=420&count=100'+('&startTime='+str(since-7200) if since else ''))
    if result is not None:enqueue(result);setstate(db,k,now)
   with db:
    db.execute('INSERT OR IGNORE INTO queue SELECT id FROM details JOIN games USING(id) WHERE patch=? AND id GLOB ? AND lane IS NULL',(patch,platform+'_*'))
   for (mid,) in db.execute('SELECT id FROM queue WHERE id GLOB ? ORDER BY rowid',(platform+'_*',)).fetchall():ingest(db,client,mid,patch,all_roles)
  finally:
   data=export_analytics(db,platform,patch,ROOT/'dist/riot.js',all_roles)
   print(len(data),'top matchups with 100+ timelines')

def export_analytics(db,platform,patch,path,all_roles=False):
 data=aggregate(db,platform,patch)
 extra=lanes.summarize(db,platform,patch,POOL)
 for k,v in data.items():v.update(extra.get(k,{}))
 # Save sparse cross-role tables separately. Never export a raw match or draft.
 roles=lanes.summarize_by_role(db,platform,patch) if all_roles else {}
 payload={'platform':platform,'patch':patch,'roles':roles}
 tmp=path.with_suffix('.tmp')
 tmp.write_text('const riotStats='+json.dumps(data,separators=(',',':'))+';\nconst roleSamples='+json.dumps(payload,separators=(',',':'))+';\n')
 tmp.replace(path)
 return data

if __name__=='__main__':
 import argparse
 ap=argparse.ArgumentParser(description=__doc__)
 ap.add_argument('platform',choices=sorted(ROUTES))
 ap.add_argument('patch')
 ap.add_argument('--all-roles',action='store_true',help='Include ranked games outside the top pool. Uses a separate database and additional timeline requests.')
 main(**vars(ap.parse_args()))
