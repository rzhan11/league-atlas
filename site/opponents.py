"""Rebuild the enemy cards with python opponents.py EXPORT_DIR (Data Dragon + saved OP.GG top builds)."""
import json,re,html,sys
from pathlib import Path
base=Path(sys.argv[1])
out=Path(__file__).parent/'dist'
champs=json.loads((out/'champs.js').read_text().split('=',1)[1].strip().rstrip(';'))
runes={r['name']:[t['name'],r['icon'],r['id']] for t in json.loads((base/'runes.json').read_text()) for slot in t['slots'] for r in slot['runes']}
def clean(s):
 return html.escape(' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split()),quote=False)
cards={}
used={}
for id in champs:
 info=json.loads((base/(id+'.json')).read_text())
 assert info['version']=='16.24.1'
 d=info['data'][id]
 slug=id.lower()
 src=html.unescape((base/'stats'/(slug+'-build')).read_text())
 assert 'Top Build Patch 16.24' in src and 'Skill order' in src
 run=re.findall(r'<img alt="([^"]+)"[^>]+?class="[^"]*bg-black opacity-100[^"]*"',src)[:6]
 shards=re.findall(r'<img alt="([^"]+)"[^>]*opacity-100[^>]*perkShard/',src)[:3]
 order=re.findall(r'\b[QWER]\b',re.sub('<[^>]+>',' ',src.split('Skill order',1)[1][:11000]))[3:11]
 assert len(run)==6 and len(shards)==3 and len(order)==8 and len(set(run))==6,id
 used.update({r:runes[r] for r in run})
 stats=[d['stats'][k] for k in 'hp hpregen attackdamage attackspeed attackrange armor spellblock movespeed'.split()]
 spells=[[clean(x['name']),clean(x['description'])] for x in [d['passive']]+d['spells']]
 cards[id]=dict(stats=stats,skills=spells,order=order,runes=run,shards=shards)
(out/'opponents.js').write_text('const opponents='+json.dumps(cards,ensure_ascii=False,indent=1)+';\nconst enemyRunes='+json.dumps(used,indent=1)+';\n')
