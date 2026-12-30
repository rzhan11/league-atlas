from research.context import train,evaluate
args=("Garen","Darius","Vi","LeeSin",1)
# Synthetic design with a known jungle effect. Never write simulated rows to the site.
rows=[(i,('Garen','Darius',j,'LeeSin',(-1)**i),[g,g/100,g/2]) for i in range(1200)
      for j,g in [('Vi',250),('Evelynn',-200)]]
f=train(rows,True)
assert abs(f(args)+f(('Darius','Garen','LeeSin','Vi',-1))).max()<1e-6
assert all(evaluate(rows,args)['useJungle'])
print('Jungle model symmetry and selection passed')
