let chosenJungle=''
function signed(v){return (v>0?'+':'')+v}
function duoPanel(){
 const duo=atlasModel.duos[me]
 const choices=Object.keys(duo).filter(j=>j!==nameOf(them)).sort((a,b)=>duo[b][1]-duo[a][1])
 const chosen=choices.includes(chosenJungle)?chosenJungle:choices[0]
 const [rate,n]=duo[chosen]
 const diff=+(rate-stats[me].wr).toFixed(2)
 const partners=pool.filter(id=>id!==them&&atlasModel.duos[id][chosen]).sort((a,b)=>atlasModel.duos[b][chosen][0]-atlasModel.duos[a][chosen][0])
 return `<div class="panel partners"><div class=row><h2>Top + jungle</h2><label>Ally <select aria-label="Ally jungler" onchange="chosenJungle=this.value;document.getElementById('duo').innerHTML=duoPanel()">${choices.map(j=>`<option ${j===chosen?'selected':''}>${j}</option>`).join('')}</select></label></div>
 <p><strong>${nameOf(me)} + ${chosen}</strong> won <b class=${tone(rate)}>${fmt(rate)}</b> of ${games(n)} games. That’s ${signed(diff)} pp versus ${nameOf(me)} overall.</p>
 <p class=meta>All opposing teams combined. This doesn’t isolate the effect of a gank or predict a specific 2v2.</p>
 <p class="gank"><strong>Gank setup</strong> ${gankPlan(chosen)}</p><div class=duolist>${partners.map(id=>{
  const [w,count]=atlasModel.duos[id][chosen]
  return `<button class="${id===me?'current':''}" onclick="chosenJungle=this.closest('.partners').querySelector('select').value;select('${id}','${them}');phase=3;render()">${pic(id)}<span>${nameOf(id)}</span><small>${games(count)} games</small><b class=${tone(w)}>${fmt(w)}</b></button>`
 }).join('')}</div><small>${source(me,'synergies')} · Patch 16.24 · Only listed pairings shown</small></div>`
}
function timelinePanel(){
 const data=riotStats[key()]
 if(!data?.points)return ''
 return `<div class=panel><h2>Lane leads</h2><p class=meta>Riot · ${data.region} · ${data.patch} · Differences from ${nameOf(me)}’s side</p><div class=matrix><table><thead><tr><th>Min</th><th>Gold</th><th>CS</th><th>XP</th><th>Ahead in gold</th><th>Games</th></tr></thead><tbody>${Object.entries(data.points).map(([t,v])=>`<tr><td>${t}</td><td>${signed(v.gold)}</td><td>${signed(v.cs)}</td><td>${signed(v.xp)}</td><td>${v.ahead}%</td><td>${v.n}</td></tr>`).join('')}</tbody></table></div>
 ${data.solo?'<p>Solo kill on the opposing top by 15 min · '+data.solo[0]+'% of '+games(data.solo[1])+' games</p>':''}
 ${data.joint?'<p>Both ally top and jungle helped kill the opposing top by 15 min · '+data.joint[0]+'% of '+games(data.joint[1])+' games</p>':''}
 ${data.levels?.['6']?'<p>Median level 6 · '+Math.floor(data.levels[6]/60)+':'+String(data.levels[6]%60).padStart(2,'0')+'</p>':''}</div>`
}
function analysisView(){
 const {profiles,cells,cv}=atlasModel
 const x=cells[key()], [w,n]=stats[me].vs[them]
 const a=profiles[me],b=profiles[them]
 const row=(title,p,q)=>`<div class=comparison><b>${p}</b><span>${title}</span><b>${q}</b></div>`
 const z=1.96,p=w/100,radius=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)),den=1+z*z/n
 const ci=sign=>fmt(100*(p+z*z/(2*n)+sign*radius)/den)
 const mechanic=key()==='Garen-Darius'?special[2]:interactions[me]?.[them]
 return `<div class="grid analysis"><div><article><div class=row><h2>Matchup effect</h2><span class="${x.special>0?'good':'bad'}">${signed(x.special)} pp</span></div>
 <p>${nameOf(me)} wins ${Math.abs(x.special)} percentage points ${x.special>=0?'more':'less'} often against ${nameOf(them)} than their other matchups suggest, after smoothing.</p>
 <div class=metrics>${[['Observed',w],['Expected',x.expected],['Smoothed',x.estimate]].map(([label,val])=>`<div><small>${label}</small><b class=${tone(val)}>${fmt(val)}</b></div>`).join('')}</div>
 <p class=meta>${games(n)} games · Approx. 95% interval for the observed rate ${ci(-1)}–${ci(1)}</p>
 ${tip('blade',mechanic?'Specific interaction':'Trade window',mechanic||foes[them][4])}
 <details><summary>How the estimates work</summary><p>Expected uses champion strength and ${cv.rank} learned interaction patterns from other matchups, holding out this pair. Smoothed combines that expectation with the observed result, giving more weight to larger samples. The difference is a statistical pattern. The trading advice is a separate coaching note.</p><p>In a same-patch test on ${games(cv.heldOut)} of ${games(cv.pairs)} pairs, average absolute error weighted by games was ${cv.latent.maePP.toFixed(2)} pp. Champion strength alone scored ${cv.baseline.maePP.toFixed(2)} pp. This measures game results, not who wins lane. The interval assumes independent games and excludes patch and sampling bias.</p></details>
 </article>${timelinePanel()}<div id=duo>${duoPanel()}</div></div>
 <aside><h2>Champion profiles</h2><div class=comparison><span>${pic(me)}${nameOf(me)}</span><small>vs</small><span>${pic(them)}${nameOf(them)}</span></div>
 ${row('Strength',fmt(a.neutral),fmt(b.neutral))}${row('Matchup spread',a.spread+' pp',b.spread+' pp')}
 ${[['Base HP','hp'],['Armor','armor'],['Magic resist','spellblock'],['Attack range','attackrange'],['Move speed','movespeed']].map(([title,k])=>row(title,a[k],b[k])).join('')}
 <p class=meta>Strength estimates win rate against a neutral opponent. Spread is the standard deviation of observed win rates across the other 45 tops.</p>
 ${a.similar.length?`<div><h3>Similar matchup patterns</h3><p class=meta>Closest to ${nameOf(me)} after removing overall strength</p><div class=lookalikes>${a.similar.map(id=>'<span>'+pic(id)+nameOf(id)+'</span>').join('')}</div></div>`:''}
 <div><button class=outline onclick="phase=0;render()">Level plan</button></div></aside></div>`
}
function gankPlan(j){
 const combo={
  'Pantheon|Lee Sin':'Stun with W when Lee has a clear Q line. Wait for the mark before chasing. Save E for the return damage if the enemy jungler appears.',
  'Garen|Jarvan IV':'Let Jarvan threaten his flag combo first. Silence as the knockup ends to delay the escape. Keep in mind that his arena can also block your way out.',
  'Mordekaiser|Viego':'Fight together until the first takedown gives Viego a reset. Using R on the shared target early takes it away from him.',
  'Sion|Viego':'Slow with E and let Viego aim his stun. Start your Q while the target is locked down and release just before they can dash.',
  'Darius|Lee Sin':'Let Lee close the gap while you slow with W. Keep E for the escape after his kick. Avoid pulling a target away from his Q.',
  'Warwick|Vi':'Hold Q to move behind the target as Vi finishes her knockup. Fear them back toward Vi. Save R until the fear ends.',
  'DrMundo|Jarvan IV':'Land the cleaver first to slow their sidestep. Leave a clear path for Jarvan and keep the next cleaver for the escape.'
 }
 const top={Garen:'Save Q silence until your ally is close enough to follow.',Pantheon:'Hold W until your jungler enters follow-up range.',Mordekaiser:'Save E for their dash. Avoid isolating the shared target with R.',Sion:'Use E to slow first, then charge Q along their escape route.',Darius:'Open with W if possible and save pull for their escape.',DrMundo:'Find a cleaver angle around the wave before your ally commits.',Warwick:'Move behind the target with held Q before using fear.'}
 const jg={'Lee Sin':'Leave a clear Q line between Lee and the target.',Viego:'Focus the same target to give Viego a reset.',Graves:'Lead the target away from minions that block Graves’ shots.',Kayn:'Keep the wave near the wall Kayn can enter from.',Lillia:'Avoid waking a sleeping target with a light hit before your burst.',"Kha'Zix":'Draw the enemy away from their wave to set up isolation.',Sylas:'Leave a clear line for the second cast of Sylas’s E.',Sion:'Keep the target in a straight lane for Sion’s charge.',Talon:'Play toward the wall Talon can cross.',Rengar:'Draw the target toward the brush for Rengar’s leap.',Hecarim:'Leave space behind the target for Hecarim to knock them back.',Vi:'Chain your control after Vi’s knockup.',"Jarvan IV":'Wait for the flag knockup before spending a second disable.',"Master Yi":'Keep the target close enough for Yi to attack after Alpha Strike.'}
 return combo[me+'|'+j]||top[me]+' '+jg[j]
}
