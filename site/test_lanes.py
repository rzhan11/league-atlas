from collector import connect,ingest,aggregate
from lanes import samples,summarize

from unittest.mock import Mock
import json
db=connect(':memory:')
def person(pid,champ,team,role):
    return dict(participantId=pid,championName=champ,teamId=team,teamPosition=role,win=team==100,puuid='PRIVATE')
m=dict(info=dict(queueId=420,gameDuration=1530,participants=[
    person(1,'Garen',100,'TOP'),person(2,'Vi',100,'JUNGLE'),
    person(6,'Darius',200,'TOP'),person(7,'LeeSin',200,'JUNGLE')],gameVersion='16.24.1',gameStartTimestamp=4000))
def frame(t):
    return dict(timestamp=t*60000+130,participantFrames={'1':dict(totalGold=t*300,minionsKilled=t*7,xp=t*550),
                                                       '6':dict(totalGold=t*310,minionsKilled=t*6,xp=t*560)},events=[])
frames=list(map(frame,[3,5,8,10,15]))
frames[0]['events']=[dict(type='LEVEL_UP',timestamp=125000,participantId=1,level=3),
                     dict(type='CHAMPION_KILL',timestamp=165000,killerId=1,victimId=6)]
frames[2]['events']=[dict(type='CHAMPION_KILL',timestamp=475000,killerId=7,victimId=1,assistingParticipantIds=[6])]
t=dict(info=dict(frames=frames))
client=Mock()
client.request.side_effect=[m,RuntimeError('cooldown'),t]
try:ingest(db,client,'NA1_33','16.24')
except RuntimeError:pass
ingest(db,client,'NA1_33','16.24')
assert client.request.call_count==3
assert 'PRIVATE' not in str(list(samples(db,'NA1','16.24')))
res=summarize(db,'NA1','16.24',{'Garen','Darius'},1)
assert res['Garen-Darius']['points']['15']['gold']==-150 and res['Darius-Garen']['points']['8']['cs']==-8
assert res['Garen-Darius']['levels']['3']==125
assert res['Garen-Darius']['solo']==[100,1] and res['Darius-Garen']['joint']==[100,1]
assert not summarize(db,'NA1','16.24',{'Garen'})
print('Timeline and resume tests passed')
