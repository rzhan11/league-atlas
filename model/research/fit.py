"""Cross-fit a skew-symmetric binomial matchup model on unordered pair counts."""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import minimize
from scipy.special import expit,logit

ROOT=Path(__file__).resolve().parents[1]
def fit(edges,size,rank,penalty=72):
    i,j,p,n=edges.T
    i,j=i.astype(int),j.astype(int)
    def split(theta):
        z=theta.reshape(size,1+rank*2)
        return z[:,0],z[:,1:1+rank],z[:,1+rank:]
    def loss(theta):
        s,u,v=split(theta)
        d=s[i]-s[j]+(u[i]*v[j]-v[i]*u[j]).sum(axis=1)
        err=n*(expit(d)-p)
        pen=np.full_like(theta,penalty)
        pen[::1+2*rank]=72
        grad=theta*pen
        gs,gu,gv=split(grad)
        np.add.at(gs,i,err);np.add.at(gs,j,-err)
        if rank:
            h=err[:,None]
            np.add.at(gu,i,h*v[j]);np.add.at(gu,j,-h*v[i])
            np.add.at(gv,i,-h*u[j]);np.add.at(gv,j,h*u[i])
        # Subtract saturated likelihood so convergence does not depend on game count.
        val=n@(np.logaddexp(0,d)-p*d+p*np.log(p)+(1-p)*np.log1p(-p))
        return val+((theta*pen)@theta)/2,grad
    rng=np.random.default_rng(71)
    result=minimize(loss,rng.normal(0,.04,size*(1+rank*2)),method='L-BFGS-B',jac=True,
                    options={'maxiter':600,'ftol':1e-11})
    if not result.success:raise RuntimeError(result.message)
    s,u,v=split(result.x)
    base=s[:,None]-s[None,:]
    return base+u@v.T-v@u.T,s,u,v

def run(data):
    names=sorted(data['traits'])
    idx={k:i for i,k in enumerate(names)}
    e=np.array([[idx[a],idx[b],p/100,n] for a,b,p,n in data['edges']])
    i,j=e[:,:2].astype(int).T
    assert len({tuple(sorted(pair)) for pair in zip(i,j)})==len(e)
    assert all((e[:,2]>0)&(e[:,2]<1)&(e[:,3]>0))
    N=len(names)
    p,n=e[:,2],e[:,3]
    # A fixed outer test set is never used for choosing the number of factors.
    folds=np.random.default_rng(2026).permutation(len(e))%6
    out={}
    for rank,penalty in [(0,72)]+[(r,l) for r in (1,2,3) for l in (150,350,650)]:
        pred=np.zeros(len(e))
        for f in range(1,6):
            held=folds==f
            m,*_=fit(e[(folds!=0)&~held],N,rank,penalty)
            pred[held]=expit(m[i[held],j[held]])
        out[rank,penalty]=np.average((pred-p)**2,weights=n*(folds!=0))
    best,penalty=min(out,key=out.get)
    test=folds==0
    def evaluate(rank):
        m,*_=fit(e[~test],N,rank,penalty)
        y=expit(m[i[test],j[test]])
        w=n[test]
        t=p[test]
        return dict(maePP=round(100*np.average(abs(y-t),weights=w),3),
                    logLoss=round(np.average(-t*np.log(y)-(1-t)*np.log1p(-y),weights=w),6))
    cv=dict(pairs=len(e),heldOut=int(test.sum()),games=int(sum(n)),rank=best,penalty=penalty,
            baseline=evaluate(0),latent=evaluate(best),validationRMSE={str(k):round(100*np.sqrt(v),3) for k,v in out.items()})
    # Refit on all observations after evaluation. Each pair's reference excludes itself.
    model,s,u,v=fit(e,N,best,penalty)
    ref=np.zeros(len(e))
    for f in range(6):
        held=folds==f
        m,*_=fit(e[~held],N,best,penalty)
        ref[held]=m[i[held],j[held]]
    # Estimate remaining pair dispersion after removing binomial sampling noise.
    eps=logit(p)-ref
    noise=1/(n*p*(1-p))
    var=max(0,np.average(eps**2-noise,weights=n))
    pooled=expit(ref+eps*var/(var+noise))
    cells={}
    for k,(a,b,w,g) in enumerate(data['edges']):
        for x,y,sign in [(a,b,1),(b,a,-1)]:

            base=expit(s[idx[x]]-s[idx[y]])
            prior=expit(sign*ref[k])
            smooth=pooled[k] if sign==1 else 1-pooled[k]
            cells[x+'-'+y]=dict(expected=round(100*prior,2),estimate=round(100*smooth,2),
                               special=round(100*(smooth-prior),2),base=round(100*base,2))
    profiles={}
    for a,k in idx.items():
        games=np.where(i==k,n,np.where(j==k,n,0))
        rates=np.where(i==k,p,1-p)[games>0]
        matrix=model-(s[:,None]-s[None,:])
        similar=sorted((np.linalg.norm(matrix[k]-matrix[l]),b) for b,l in idx.items() if b!=a)
        profiles[a]=dict(**data['traits'][a],neutral=round(100*expit(s[k]),2),
                         spread=round(100*float(np.std(rates)),2),opponents=len(rates),
                         similar=[b for _,b in similar[:3]] if best else [],
                         factors=np.r_[u[k],v[k]].round(6).tolist())
    return dict(cv=cv,profiles=profiles,cells=cells,duos=data['duos'],patch=data['patch'])

if __name__=='__main__':
    result=run(json.loads((ROOT/'research/snapshot.json').read_text()))
    print(result['cv'],result['cells']['Garen-Darius'])
    (ROOT/'dist').mkdir(exist_ok=True)
    (ROOT/'dist/model.js').write_text('const atlasModel='+json.dumps(result,separators=(',',':'))+';\n')
