"""Inspect an arbitrary pair without running a web server."""
import argparse,json
from pathlib import Path
from research.fit import run
root=Path(__file__).resolve().parent
data=json.loads((root/'research/snapshot.json').read_text())
def query(a,b):
    if a==b or a not in data['traits'] or b not in data['traits']:
        raise ValueError('Choose two different champion IDs from --list.')
    model=run(data)
    rate,n=next((w if x==a else 100-w,n) for x,y,w,n in data['edges'] if {a,b}=={x,y})
    return dict(champion=a,opponent=b,patch=data['patch'],observed=round(rate,2),games=n,
                **model['cells'][a+'-'+b],profile=model['profiles'][a],
                jungleAcrossAllOpponents=data['duos'].get(a,{}))
if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('champions',nargs='*')
    p.add_argument('--list',action='store_true')
    args=p.parse_args()
    if args.list:print(*sorted(data['traits']))
    elif len(args.champions)==2:print(json.dumps(query(*args.champions),indent=2))
    else:p.error('Pass two champions or --list')
