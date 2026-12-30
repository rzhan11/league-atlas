// Compare legal interventions at one decision boundary with a fixed follow-up policy.
const simChoices={farm:'Farm',push:'Push',trade:'Trade',back:'Back off',ward:'Ward',recall:'Recall',move:'Move',gank:'Gank',clear:'Clear',wait:'Wait'}
function simFollow(s,role){
 const legal=RiftSim.legal(s,role),pos=s.blue[role].pos
 if(role==='jungle'){
  if(legal.includes('clear'))return ['clear']
  if(legal.includes('move')){
   const options=RiftSim.targets(s,role,'move')
   const next=options.find(o=>o==='upper'||o==='lower')
   if(next)return ['move',next]
  }
 }
 return [legal.includes('farm')?'farm':legal.includes('wait')?'wait':legal[0]]
}
function simForecast(state,role){
 const rows=[]
 for(const action of RiftSim.legal(state,role)){
  const targets=RiftSim.targets(state,role,action)
  for(const target of targets.length?targets:[undefined]){
   let future=RiftSim.step(state,role,action,target)
   for(let i=1;i<4&&!future.done;i++){
    const choice=simFollow(future,role)
    if(!choice[0])break
    future=RiftSim.step(future,role,...choice)
   }
   const p=future.blue[role]
   rows.push({action,target,player:p,lead:Math.round(p.gold-future.red[role].gold),team:simGoldDiff(future),time:future.time})
  }
 }
 return rows
}
function simGoldDiff(s){return Math.round(Object.keys(s.blue).reduce((v,k)=>v+s.blue[k].gold-s.red[k].gold,0))}
function simTrend(state,role){
 const list=simLab.past.map(o=>o.state).concat(state)
 const samples=[...new Map(list.map(s=>[s.time,s])).values()]
 const gap=s=>Math.round(s.blue[role].gold-s.red[role].gold)
 const values=samples.map(gap)
 const baseline=Math.max(100,...values.map(Math.abs))
 const x=i=>36+i*524/Math.max(1,samples.length-1)
 const y=v=>56-v*43/baseline
 const points=values.map((v,i)=>x(i)+','+y(v)).join(' ')
 return `<div class=scTrend><div class=row><h3>${simRoles[role]} gold difference</h3><b class="${gap(state)>=0?'good':'bad'}">${signed(gap(state))}g</b></div>
 ${samples.length>1?`<svg viewBox="0 0 600 132" role="img" aria-label="Gold lead by time, blue ${simRoles[role]} minus red ${simRoles[role]}">
 <path d="M36 56H560" stroke="#697585" stroke-dasharray="5 4"/><text x="10" y="61">0</text>
 <polyline fill="none" stroke="#80caff" stroke-width="3" points="${points}"/>
 ${values.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${v<0?'#ff9186':'#6ddcb9'}"><title>${simClock(samples[i].time)} · ${signed(v)}g</title></circle>`).join('')}
 ${samples.map((s,i)=>i===0||i===samples.length-1||((s.time%120===0)&&x(i)>115&&x(i)<480)?`<text x="${x(i)}" y="126" text-anchor="middle">${simClock(s.time)}</text>`:'').join('')}</svg>`:'<p class=meta>Take an action to start tracking your lead.</p>'}
 <p class=meta>Blue minus red for this role · Earned gold includes money already spent.</p></div>`
}
function simCompare(state,role){
 const rows=state.done?[]:simForecast(state,role)
 return `<div class="panel scForecast">${rows.length?`<div class=row><h2>Compare the next ${rows[0].time-state.time}s</h2><small>At ${simClock(rows[0].time)}</small></div>
 <p class=meta>Each row starts here. After the first action, laners farm and junglers return to camps when possible. Click an action to play only its first turn.</p>
 <div class=scScroll><table><thead><tr><th>First action</th><th>HP</th><th>Level</th><th>Spent</th><th>Role lead</th><th>Team lead</th></tr></thead><tbody>
 ${rows.map(r=>`<tr><td><button onclick="simPlay('${r.action}',${r.target?"'"+r.target+"'":'undefined'})">${simChoices[r.action]||r.action}${r.target?' · '+simPlaces[r.target]:''}</button></td><td>${r.player.status==='dead'?'Dead':Math.round(r.player.hp)+'%'}</td><td>${r.player.level}</td><td>${Math.round(r.player.spent)}g</td><td class="${r.lead>=0?'good':'bad'}">${signed(r.lead)}g</td><td class="${r.team>=0?'good':'bad'}">${signed(r.team)}g</td></tr>`).join('')}
 </tbody></table></div>`:''}${simTrend(state,role)}</div>`
}
