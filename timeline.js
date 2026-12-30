const roleLabels={top:'Top',jungle:'Jungle',mid:'Mid',bot:'Bot',support:'Support'}
let timelineRole='top',sampleRole='top',sampleMatch=''
function leadTable(d){
 if(!d?.points)return '<p>No checkpoint meets the minimum sample size.</p>'
 const pts=Object.entries(d.points)
 const damage=pts.some(([,v])=>Number.isFinite(v.damage))
 const qs=pts.some(([,v])=>Number.isFinite(v.q50))
 return `<div class="matrix checkpoints"><table><thead><tr><th>Min</th><th>Gold</th><th>CS</th><th>XP</th><th>Ahead</th>${damage?'<th>Damage</th>':''}<th>Games</th></tr></thead><tbody>${pts.map(([t,v])=>`<tr><td>${t}</td><td class="${v.gold>0?'good':v.gold<0?'bad':''}">${signed(v.gold)}</td><td>${signed(v.cs)}</td><td>${signed(v.xp)}</td><td>${v.ahead}%</td>${damage?'<td>'+(v.damage==null?'—':signed(v.damage)+' ('+v.damageN+')')+'</td>':''}<td>${games(v.n)}</td></tr>`).join('')}</tbody></table></div>
 <p class=meta>Mean differences · Ahead means more gold than the opposing role. Each row includes only games that reached that minute.${damage?' Damage to champions includes its sample count.':''}</p>
 ${qs?`<details><summary>Typical gold range</summary>${pts.filter(([,v])=>v.q50!=null).map(([t,v])=>`<p>${t} min · Median ${signed(v.q50)}g · Middle 50% from ${signed(v.q25)} to ${signed(v.q75)}g</p>`).join('')}</details>`:''}
 ${pts.filter(([,v])=>v.conditional&&Object.keys(v.conditional).length).map(([t,v])=>`<details><summary>Win rate by gold lead at ${t} min</summary>${Object.entries(v.conditional).map(([k,[w,n]])=>`<p>${k.startsWith('lead')?'Ahead':'Behind'} by at least ${k.replace(/\D/g,'')}g · ${w}% wins in ${games(n)} games</p>`).join('')}</details>`).join('')}
 ${[['solo','Solo kill on lane opponent by 15'],['joint','Joint takedown with jungle or top by 15'],['plates','Mean credited plates by 15, games with plate events only']].filter(([k])=>d[k]).map(([k,label])=>`<p>${label} · ${d[k][0]}${k==='plates'?'':'%'} (${games(d[k][1])} games)</p>`).join('')}
 ${d.levels?.['6']?'<p>Median level 6 · '+simClock(d.levels['6'])+'</p>':''}`
}
function timelinePanel(){
 const data=riotStats[key()]
 if(!data?.points)return ''
 const roles=Object.keys(data.roles||{top:data})
 const role=roles.includes(timelineRole)?timelineRole:'top'
 return `<div class="panel partners"><div class=row><h2>Gold, CS & XP</h2><select aria-label="Compare roles" onchange="timelineRole=this.value;render()">${roles.map(r=>`<option value="${r}" ${r===role?'selected':''}>${roleLabels[r]}</option>`).join('')}</select></div>
 <p class=meta>Riot · ${data.region} · ${data.patch} · ${roleLabels[role]} on ${nameOf(me)}’s team vs the same role on ${nameOf(them)}’s team</p>${leadTable(data.roles?.[role]||data)}</div>`
}
function roleBrowser(){
 const roles=Object.keys(roleLabels).filter(r=>Object.keys(roleSamples.roles?.[r]||{}).length)
 if(!roles.length)return ''
 if(!roles.includes(sampleRole))sampleRole=roles[0]
 const table=roleSamples.roles[sampleRole],names=Object.keys(table).sort()
 if(!names.includes(sampleMatch))sampleMatch=names[0]
 const option=(k,text,selected)=>`<option value="${k}" ${k===selected?'selected':''}>${text}</option>`
 return `<div class="panel partners"><div class=row><h2>Role matchups</h2><select aria-label="Pick role" onchange="sampleRole=this.value;render()">${roles.map(r=>option(r,roleLabels[r],sampleRole)).join('')}</select><select aria-label="Pick matchup" onchange="sampleMatch=this.value;render()">${names.map(n=>option(n,n.replace('-',' vs '),sampleMatch)).join('')}</select></div><p class=meta>Riot · ${roleSamples.platform} · ${roleSamples.patch} · Sampled ranked games · First pick minus second</p>${leadTable(table[sampleMatch])}</div>`
}
