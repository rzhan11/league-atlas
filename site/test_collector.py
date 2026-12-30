from collector import *
from unittest.mock import Mock,patch
db=connect(':memory:')
a,b=[dict(teamPosition='TOP',championName=n,participantId=i,teamId=i*100,win=i==1) for i,n in enumerate(['Garen','Darius'],1)]
def frame(g,c,x):return dict(totalGold=g,minionsKilled=c,jungleMinionsKilled=0,xp=x)
m=dict(info=dict(queueId=420,gameDuration=1400,participants=[a,b],gameVersion='16.24.1'))
t=dict(info=dict(frames=[dict(timestamp=600100,participantFrames={'1':frame(3300,70,5000),'2':frame(3100,62,4800)})]))
client=Mock()
client.request.side_effect=[m,t]
for _ in range(2):ingest(db,client,'NA1_1','16.24')
assert client.request.call_count==2
assert not aggregate(db,'NA1','16.24')
data=aggregate(db,'NA1','16.24',1)
assert data['Garen-Darius']['gold']==200 and data['Darius-Garen']['cs']==-8
assert not aggregate(db,'EUW1','16.24',1)
assert not aggregate(db,'NA1','16.23',1)
client.request.side_effect=[dict(info={**m['info'],'queueId':400})]
ingest(db,client,'NA1_2','16.24')
assert client.request.call_count==3
with patch('urllib.request.urlopen',side_effect=urllib.error.HTTPError('demo',429,'limited',{'Retry-After':'120'},None)) as req:
 for _ in range(2):
  try:Client(db,'NA1','test').request('NA1_3')
  except RuntimeError:pass
 assert req.call_count==1 and state(db,'next')>time.time()+119
print('Collector checks passed')
# A separate all-role cache can include games without any pool champion.
from collector import export_analytics, pair
import tempfile, pathlib
other=dict(info={**m['info'],'participants':[{**a,'championName':'Jax'},{**b,'championName':'Gwen'}]})
assert pair(other) is None and pair(other,True)
client.request.side_effect=[other,t]
ingest(db,client,'NA1_3','16.24',True)
with tempfile.TemporaryDirectory(dir='.') as root:
 path=pathlib.Path(root)/'riot.js'
 assert not export_analytics(db,'NA1','16.24',path,True)
 result=path.read_text()
 assert 'NA1_3' not in result and 'Gwen' not in result and 'const roleSamples=' in result
