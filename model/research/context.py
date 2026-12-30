"""Learn how lane leads vary with jungle picks. Run offline on approved Match-V5 samples."""
import argparse, json, sqlite3, sys
from collections import Counter
from pathlib import Path
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import lsqr
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
def samples(db,platform,patch):
    sql="""SELECT a,b,won,draft,lane FROM games JOIN details USING(id)
           WHERE patch=? AND id GLOB ? AND lane IS NOT NULL"""
    for a,b,w,d,r in db.execute(sql,(patch,platform+'_*')):
        yield a,b,w,json.loads(d),json.loads(r)

def design(a,b,j,k,side,mode):
    # Marginal, allied and opposing interactions use shared coefficients.
    # Smaller feature scales imply stronger ridge shrinkage for rare combinations.
    r=Counter()
    r['blue']=side
    for x,y,l,m,sign in [(a,b,j,k,1),(b,a,k,j,-1)]:
        r['top:'+x]+=sign
        r['pair:'+x+':'+y]+=.55*sign
        if mode:
            r['jg:'+l]+=sign
            r['ally:'+x+':'+l]+=.45*sign
            r['enemy:'+x+':'+m]+=.45*sign
            r['duel:'+l+':'+m]+=.3*sign
            r['four:'+':'.join([x,y,l,m])]+=.18*sign
    return r

def records(db,platform,patch,minute):
    for a,b,w,d,r in samples(db,platform,patch):
        us,them=d['sides']
        j,k=us.get('jungle'),them.get('jungle')
        pt=r['points'].get(str(minute))
        if not (pt and j and k and d['start']):continue
        yield d['start'],(a,b,j,k,1 if us['team']==100 else -1),pt

def train(rows,mode):
    cols={};values=[];indices=[];ptr=[0]
    for _,args,_ in rows:
        for key,v in design(*args,mode).items():
            indices.append(cols.setdefault(key,len(cols)))
            values.append(v)
        ptr.append(len(values))
    X=csr_matrix((values,indices,ptr),shape=(len(rows),len(cols)))
    Y=np.array([row[2] for row in rows])
    coef=np.column_stack([lsqr(X,y,damp=6,atol=1e-7,btol=1e-7)[0] for y in Y.T])
    def predict(args):
        return sum((v*coef[cols[k]] for k,v in design(*args,mode).items() if k in cols),np.zeros(3))
    return predict

def evaluate(rows,args,minimum=1000):
    rows=sorted(rows,key=lambda r:r[0])
    if len(rows)<minimum:return {'status':'insufficient games','n':len(rows)}
    cut=rows[int(.8*len(rows))][0]
    earlier=[r for r in rows if r[0]<cut];later=[r for r in rows if r[0]>=cut]
    if not earlier or not later:return {'status':'missing time split'}
    def loss(mode):
        f=train(earlier,mode)
        return np.mean([abs(f(x)-y) for _,x,y in later],axis=0)
    base,full=loss(False),loss(True)
    a,b,j,k,side=args
    support=Counter()
    for _,(x,y,l,m,_),_ in rows:
        for t,o,s,h in [(x,y,l,m),(y,x,m,l)]:
            support[t,o]+=1;support['ally',t,s]+=1;support['exact',t,o,s,h]+=1
    n=support[a,b];own=support['ally',a,j];opp=support['ally',b,k]
    out=dict(n=len(rows),test=len(later),topPair=n,allyPair=own,enemyPair=opp,
             exact=support['exact',a,b,j,k],topMAE=base.round(2).tolist(),contextMAE=full.round(2).tolist())
    if min(n,own,opp)<30:return dict(out,status='insufficient pair coverage')
    old,new=train(rows,False)(args),train(rows,True)(args)
    return dict(out,status='exploratory',useJungle=(full<base).tolist(),
                estimates=dict(zip(['gold','cs','xp'],np.where(full<base,new,old).round(1).tolist())))

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    for arg in ['db','platform','patch','top','opponent','jungle','enemy_jungle']:ap.add_argument(arg)
    ap.add_argument('--side',choices=['blue','red','average'],default='average')
    args=ap.parse_args()
    query=(args.top,args.opponent,args.jungle,args.enemy_jungle,{'blue':1,'red':-1,'average':0}[args.side])
    with sqlite3.connect(Path(args.db).resolve().as_uri()+'?mode=ro',uri=True) as db:
        print(json.dumps({t:evaluate(records(db,args.platform,args.patch,t),query) for t in [3,5,8,10,15,20,25,30,35,40]},indent=2))
