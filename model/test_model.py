from matchup import data,run
m=run(data)
assert len(m['cells'])==2070 and m['cv']['pairs']==1035
for a,b,wr,n in data['edges']:
    one=m['cells'][a+'-'+b]
    two=m['cells'][b+'-'+a]
    assert abs(one['estimate']+two['estimate']-100)<.02
    assert abs(one['special']+two['special'])<.02
    assert min(one['expected'],wr)-.02<=one['estimate']<=max(one['expected'],wr)+.02
    assert 0<one['estimate']<100 and n>0
assert len(m['profiles'])==46
print('Model checks passed',m['cv'])
