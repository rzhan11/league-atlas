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

# Per-role and late game feature checks. Keep all input rows synthetic.
from lanes import TIMES, draft, extract, summarize_by_role
db = connect(':memory:')
units = [
    person(i+team*5, champ, 100+100*team, role)
    for team, champs in enumerate([['Garen', 'Vi', 'Ahri', 'Jinx', 'Nami'],
                                    ['Darius', 'LeeSin', 'Syndra', 'Ezreal', 'Lulu']])
    for i, (champ, role) in enumerate(zip(champs, ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']), 1)
]
lineup = draft({'participants':units}, [units[0], units[5]])
assert 'PRIVATE' not in json.dumps(lineup)
def add_game(i, lead, outcome, minutes, damage=False, plates=False):
    records = []
    for minute in minutes:
        values = {}
        for pid in range(1, 11):
            values[str(pid)] = dict(totalGold=500*minute+(lead if pid<6 else 0),
                                    minionsKilled=5*minute, jungleMinionsKilled=int(pid==2)*3,
                                    xp=500*minute+pid)
            if damage:
                values[str(pid)]['damageStats'] = {'totalDamageDoneToChampions':pid*100}
        events = []
        if minute == 10:
            events.append(dict(timestamp=590000,type='CHAMPION_KILL',killerId=2,victimId=8,assistingParticipantIds=[3]))
            if plates:
                events.append(dict(timestamp=550000,type='TURRET_PLATE_DESTROYED',killerId=4))
        if minute == 20:
            events.append(dict(timestamp=1100000,type='CHAMPION_KILL',killerId=6,victimId=1))
        records.append(dict(timestamp=minute*60000, participantFrames=values, events=events))
    features = extract({'info':{'frames':records}}, lineup)
    with db:
        db.execute('INSERT INTO games(id,patch,a,b,won) VALUES(?,?,?,?,?)',
                   ('NA1_'+str(i),'16.24','Garen','Darius',outcome))
        db.execute('INSERT INTO details(id,draft,lane) VALUES(?,?,?)',
                   ('NA1_'+str(i),json.dumps(lineup),json.dumps(features)))
    return features

sample = add_game(11,500,1,TIMES,True,True)
assert list(sample['points'])==list(map(str,TIMES))
assert sample['roles']['jungle']['points']['40']==[500,3,-5]
assert sample['roles']['mid']['joint']==[1,0]
assert sample['roles']['top']['solo']==[0,0]
add_game(12,1100,0,TIMES[:-1],False,True)
add_game(13,-1200,0,TIMES[:4],True,False)
add_game(14,1500,1,TIMES[:4],False,False)
summary = summarize(db,'NA1','16.24',{'Garen'},minimum=2)['Garen-Darius']
assert set(summary['roles'])=={'top','mid','bot','support','jungle'}
assert summary['roles']['mid']['joint']==[100,2]
assert summary['roles']['bot']['plates']==[1,2]
assert summary['points']['10']['conditional']=={'lead500':[66.7,3],'lead1000':[50,2]}
assert summary['points']['15']['conditional']=={'lead500':[50,2]}
assert '40' not in summary['points'] and '35' in summary['points']
assert 'damage' not in summary['points']['15'] and summary['points']['10']['damageN']==2
assert summary['points']['10']['damage']==-500
assert summary['points']['10']['q50']==800
assert summary['points']['10']['q25']==75
assert summary['points']['10']['q75']==1200
by_role=summarize_by_role(db,'NA1','16.24',minimum=2)
assert by_role['support']['Lulu-Nami']['points']['10']['q25']==-1200
assert by_role['support']['Lulu-Nami']['points']['10']['conditional']['behind500']==[33.3,3]
assert by_role['bot']['Jinx-Ezreal']['points']['10']['gold']==475
assert summarize_by_role(db,'NA1','16.24',minimum=3)['bot']['Jinx-Ezreal'].get('plates') is None
assert all(not group for group in summarize_by_role(db,'NA1','16.23',minimum=1).values())
assert all(not group for group in summarize_by_role(db,'EUW1','16.24',minimum=1).values())
print('Five-role checkpoints, mirrored quartiles, conditional outcomes and independent sample gates passed')
