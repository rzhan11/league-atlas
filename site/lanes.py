"""Match-V5 feature extraction. Never retain player names, PUUIDs or raw timelines."""
from collections import Counter,defaultdict
import json,re
TIMES=(3,5,8,10,15)

def init(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS details(id TEXT PRIMARY KEY, draft TEXT, lane TEXT);
    CREATE INDEX IF NOT EXISTS patch_index ON games(patch,id);
    """)

def draft(info,tops):
    def side(top):
        jg=[x for x in info['participants'] if x.get('teamPosition')=='JUNGLE' and x['teamId']==top['teamId']]
        j=jg[0] if len(jg)==1 else {}
        perks=top.get('perks',{})
        return dict(top=top['participantId'],team=top['teamId'],j=j.get('participantId'),
                    jungle=j.get('championName'),spells=[top.get('summoner1Id'),top.get('summoner2Id')],
                    items=[top.get('item'+str(i),0) for i in range(6)],
                    runes=[p['perk'] for s in perks.get('styles',[]) for p in s.get('selections',[])],
                    shards=perks.get('statPerks',{}))
    return {'start':info.get('gameStartTimestamp'), 'sides':list(map(side,tops))}

def extract(timeline,d):
    frames=(timeline or {}).get('info',{}).get('frames',[])
    sides=d['sides']
    ids=[s['top'] for s in sides]
    points={}
    for t in TIMES:
        # Match clocks drift slightly. Never substitute a later checkpoint.
        f=min(frames,key=lambda x:abs(x['timestamp']-60000*t),default=None)
        if not f or abs(f['timestamp']-60000*t)>5000:continue
        def metrics(pid):
            q=f['participantFrames'][str(pid)]
            return q['totalGold'],q.get('minionsKilled',0)+q.get('jungleMinionsKilled',0),q['xp']
        try:points[str(t)]=[a-b for a,b in zip(*map(metrics,ids))]
        except (KeyError,TypeError):continue
    solo=[0,0];assisted=[0,0];levels=[{},{}];skills=[[],[]]
    for f in frames:
        for e in f.get('events',[]):
            ms=e.get('timestamp')
            if ms is None or ms>900000:continue
            pid=e.get('participantId')
            if pid in ids:
                k=ids.index(pid)
                if e['type']=='LEVEL_UP' and 2<=e.get('level',0)<=8:
                    levels[k].setdefault(str(e['level']),round(ms/1000))
                if e['type']=='SKILL_LEVEL_UP' and len(skills[k])<8:
                    skills[k].append(e.get('skillSlot'))
            if e['type']!='CHAMPION_KILL' or e.get('victimId') not in ids:continue
            k=1-ids.index(e['victimId'])
            assists=e.get('assistingParticipantIds') or []
            killer=e.get('killerId')
            if not assists and killer==ids[k]:solo[k]+=1
            involved=set(assists+[killer])
            if sides[k]['j'] and sides[k]['j'] in involved and ids[k] in involved:assisted[k]+=1
    return dict(points=points,solo=solo,joint=assisted,levels=levels,skills=skills)

def samples(db,platform,patch):
    sql="""SELECT g.a,g.b,g.won,d.draft,d.lane FROM games g JOIN details d ON g.id=d.id
           WHERE g.patch=? AND g.id GLOB ? AND d.lane IS NOT NULL"""
    for a,b,w,d,r in db.execute(sql,(patch,platform+'_*')):
        yield a,b,w,json.loads(d),json.loads(r)

def summarize(db,platform,patch,pool,minimum=100):
    counts=defaultdict(Counter)
    level_times=defaultdict(lambda:defaultdict(list))
    for a,b,w,d,r in samples(db,platform,patch):
        for x,y,k in [(a,b,0),(b,a,1)]:
            if x not in pool:continue
            c=counts[x+'-'+y]
            for t,values in r['points'].items():
                c[t]+=1
                for name,v in zip(['gold','cs','xp'],values):c[t+name]+=v*(1-2*k)
                c[t+'ahead']+=int(values[0]*(1-2*k)>0)
            if '15' in r['points']:
                c['solo']+=r['solo'][k]>0
                if d['sides'][k]['j']:
                    c['seen']+=1
                    c['joint']+=r['joint'][k]>0
            for level,seconds in r['levels'][k].items():
                level_times[x+'-'+y][level].append(seconds)
    from statistics import median
    out={}
    for key,c in counts.items():
        points={t:dict(n=c[t],ahead=round(100*c[t+'ahead']/c[t],1),
                       **{m:round(c[t+m]/c[t],1) for m in ['gold','cs','xp']})
                for t in map(str,TIMES) if c[t]>=minimum}
        if not points:continue
        out[key]=dict(points=points,levels={k:round(median(v)) for k,v in level_times[key].items() if len(v)>=minimum})
        for m,den in [('solo','15'),('joint','seen')]:
            if c[den]>=minimum:out[key][m]=[round(100*c[m]/c[den],1),c[den]]
    return out
