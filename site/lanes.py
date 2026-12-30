"""Match-V5 features. Store game-local participant numbers, never player IDs or raw timelines."""
from collections import Counter, defaultdict
from math import isfinite
from statistics import median
import json

TIMES = (3, 5, 8, 10, 15, 20, 25, 30, 35, 40)
ROLES = {'top': 'TOP', 'jungle': 'JUNGLE', 'mid': 'MIDDLE', 'bot': 'BOTTOM', 'support': 'UTILITY'}
BUCKETS = {'lead500': 500, 'lead1000': 1000, 'behind500': -500, 'behind1000': -1000}


def init(db):
    db.executescript("""
    CREATE TABLE IF NOT EXISTS details(id TEXT PRIMARY KEY, draft TEXT, lane TEXT);
    CREATE INDEX IF NOT EXISTS patch_index ON games(patch,id);
    """)


def draft(info, tops):
    def side(top):
        members = [p for p in info['participants'] if p['teamId'] == top['teamId']]
        roles = {}
        for key, label in ROLES.items():
            players = [p for p in members if p.get('teamPosition') == label]
            # Don't guess assignments when the role is missing or ambiguous.
            if len(players) == 1:
                p = players[0]
                roles[key] = {'id': p['participantId'], 'champ': p['championName']}
        j = roles.get('jungle', {})
        perks = top.get('perks') or {}
        return dict(top=top['participantId'], team=top['teamId'], j=j.get('id'),
                    jungle=j.get('champ'), roles=roles,
                    spells=[top.get('summoner1Id'), top.get('summoner2Id')],
                    items=[top.get('item'+str(i), 0) for i in range(6)],
                    runes=[p['perk'] for s in perks.get('styles', []) for p in s.get('selections', [])],
                    shards=perks.get('statPerks', {}))
    return {'start': info.get('gameStartTimestamp'), 'sides': list(map(side, tops))}


def member(side, role):
    if role == 'top':
        return side['top']
    if role == 'jungle':
        return side.get('j')
    return side.get('roles', {}).get(role, {}).get('id')


def numeric(x):
    return isinstance(x, (int, float)) and isfinite(x)


def extract(timeline, d):
    frames = (timeline or {}).get('info', {}).get('frames', [])
    sides = d['sides']
    checkpoints = {}
    for t in TIMES:
        f = min(frames, key=lambda x: abs(x['timestamp']-60000*t), default=None)
        if f and abs(f['timestamp']-60000*t) <= 5000:
            checkpoints[str(t)] = f.get('participantFrames') or {}

    # Restrict events to the first 15 minutes even when late frames are present.
    events = [e for f in frames for e in f.get('events', [])
              if numeric(e.get('timestamp')) and 0 <= e['timestamp'] <= 900000]
    plates = [e.get('killerId') for e in events if e.get('type') == 'TURRET_PLATE_DESTROYED']
    # Show only explicit killer credits from games with identifiable plate events.
    # This is neither shared plate gold nor an estimate for eventless games.
    plate_seen = any(isinstance(i, int) and 1 <= i <= 10 for i in plates)

    def extract_role(role, ids):
        points, damage = {}, {}
        for t, frame in checkpoints.items():
            a, b = [frame.get(str(i)) or {} for i in ids]
            def metrics(p):
                lane, jungle = p.get('minionsKilled'), p.get('jungleMinionsKilled', 0)
                return p.get('totalGold'), lane+jungle if numeric(lane) and numeric(jungle) else None, p.get('xp')
            x, y = metrics(a), metrics(b)
            if not all(map(numeric, x+y)):
                continue
            points[t] = [m-n for m, n in zip(x, y)]
            hits = [(p.get('damageStats') or {}).get('totalDamageDoneToChampions') for p in (a, b)]
            if all(map(numeric, hits)):
                damage[t] = hits[0]-hits[1]
        solo, joint, levels, skills = [0, 0], [0, 0], [{}, {}], [[], []]
        for e in events:
            pid, kind = e.get('participantId'), e.get('type')
            if pid in ids:
                k = ids.index(pid)
                if kind == 'LEVEL_UP' and 2 <= e.get('level', 0) <= 8:
                    levels[k].setdefault(str(e['level']), round(e['timestamp']/1000))
                if kind == 'SKILL_LEVEL_UP' and len(skills[k]) < 8:
                    skills[k].append(e.get('skillSlot'))
            if kind != 'CHAMPION_KILL' or e.get('victimId') not in ids:
                continue
            k = 1-ids.index(e['victimId'])
            assists, killer = e.get('assistingParticipantIds') or [], e.get('killerId')
            if not assists and killer == ids[k]:
                solo[k] += 1
            credited = set(assists+[killer])
            partner = member(sides[k], 'top' if role == 'jungle' else 'jungle')
            if partner and partner in credited and ids[k] in credited:
                joint[k] += 1
        result = dict(points=points, damage=damage, solo=solo, joint=joint, levels=levels, skills=skills)
        if plate_seen:
            result['plates'] = [plates.count(i) for i in ids]
        return result

    roles = {}
    for role in ROLES:
        ids = [member(s, role) for s in sides]
        if all(ids) and ids[0] != ids[1]:
            roles[role] = extract_role(role, ids)
    return dict(**roles['top'], roles=roles)


def samples(db, platform, patch):
    sql = """SELECT g.a,g.b,g.won,d.draft,d.lane FROM games g JOIN details d ON g.id=d.id
             WHERE g.patch=? AND g.id GLOB ? AND d.lane IS NOT NULL"""
    for a, b, w, d, r in db.execute(sql, (patch, platform+'_*')):
        yield a, b, w, json.loads(d), json.loads(r)


def percentile(sorted_values, fraction):
    index = (len(sorted_values)-1)*fraction
    i = int(index)
    return round(sorted_values[i]+(index-i)*(sorted_values[min(i+1, len(sorted_values)-1)]-sorted_values[i]), 1)


class Summary:
    def __init__(self):
        self.count = Counter()
        self.gold = defaultdict(list)
        self.levels = defaultdict(list)

    def add(self, role, side, r, k, won):
        c = self.count
        sign = 1-2*k
        for t, (gold, cs, xp) in r['points'].items():
            g = gold*sign
            self.gold[t].append(g)
            c[t+'cs'] += cs*sign
            c[t+'xp'] += xp*sign
            c[t+'ahead'] += int(g > 0)
            damage = r.get('damage', {}).get(t)
            if numeric(damage):
                c[t+'damage'] += damage*sign
                c[t+'damageN'] += 1
            if t in ('10', '15') and won in (0, 1):
                for label, threshold in BUCKETS.items():
                    if (g >= threshold if threshold > 0 else g <= threshold):
                        c[t+label] += 1
                        c[t+label+'won'] += int(won != k)
        if '15' in r['points']:
            c['soloN'] += 1
            c['solo'] += r['solo'][k] > 0
            if member(side, 'top' if role == 'jungle' else 'jungle'):
                c['jointN'] += 1
                c['joint'] += r['joint'][k] > 0
            if 'plates' in r:
                c['platesN'] += 1
                c['plates'] += r['plates'][k]
        for level, seconds in r['levels'][k].items():
            self.levels[level].append(seconds)

    def export(self, minimum):
        c = self.count
        points = {}
        for t in map(str, TIMES):
            values = self.gold.get(t, [])
            n = len(values)
            if n < minimum:
                continue
            values.sort()
            p = dict(n=n, gold=round(sum(values)/n, 1), cs=round(c[t+'cs']/n, 1),
                     xp=round(c[t+'xp']/n, 1), ahead=round(100*c[t+'ahead']/n, 1),
                     q25=percentile(values, .25), q50=percentile(values, .50), q75=percentile(values, .75))
            if c[t+'damageN'] >= minimum:
                p.update(damage=round(c[t+'damage']/c[t+'damageN'], 1), damageN=c[t+'damageN'])
            rates = {label: [round(100*c[t+label+'won']/c[t+label], 1), c[t+label]]
                     for label in BUCKETS if c[t+label] >= minimum}
            if rates:
                p['conditional'] = rates
            points[t] = p
        if not points:
            return None
        out = dict(points=points, levels={k: round(median(v)) for k, v in self.levels.items() if len(v) >= minimum})
        for name in ('solo', 'joint', 'plates'):
            n = c[name+'N']
            if n >= minimum:
                out[name] = [round(c[name]/n, 2) if name == 'plates' else round(100*c[name]/n, 1), n]
        return out


def _summaries(db, platform, patch, pool, minimum):
    # Avoid retaining millions of per-match values for groups below publication threshold.
    if minimum < 1:
        raise ValueError('minimum must be positive')
    def rows():
        for a, b, w, d, raw in samples(db, platform, patch):
            for role, r in raw.get('roles', {'top': raw}).items():
                if role not in ROLES or not r['points']:
                    continue
                pair = [a, b] if role == 'top' or pool is not None else [
                    s.get('roles', {}).get(role, {}).get('champ') for s in d['sides']]
                if not all(pair) or pair[0] == pair[1]:
                    continue
                for k in (0, 1):
                    if pool is None or pair[k] in pool:
                        key = pair[k]+'-'+pair[1-k]
                        yield (key, role), (role, d['sides'][k], r, k, w)
    counts = Counter(key for key, _ in rows())
    groups = {key: Summary() for key, count in counts.items() if count >= minimum}
    if not groups:
        return
    for key, row in rows():
        if key in groups:
            groups[key].add(*row)
    for (key, role), summary in groups.items():
        result = summary.export(minimum)
        if result:
            yield key, role, result


def summarize(db, platform, patch, pool, minimum=100):
    """All five same-game comparisons conditioned on the specified top pairing."""
    out = defaultdict(dict)
    for key, role, result in _summaries(db, platform, patch, pool, minimum):
        out[key][role] = result
    return {key: dict(**v['top'], roles=v) for key, v in out.items() if 'top' in v}


def summarize_by_role(db, platform, patch, minimum=100):
    """Pool across all stored games, keyed by each role's own champion pairing."""
    out = {role: {} for role in ROLES}
    for key, role, result in _summaries(db, platform, patch, None, minimum):
        out[role][key] = result
    return out
