function scoutView(){
 const foe=opponents[them],you=opponents[me],watch=foes[them][1]
 const labels=['Health','HP per 5s','Attack damage','Attacks / sec','Attack range','Armor','Magic resist','Move speed']
 const runeList=list=>`<h3>${enemyRunes[list[0]][0]}</h3>${list.map(r=>`<div class=scRune>${pic('r'+enemyRunes[r][2])}${r}</div>`).join('')}`
 return `<div class="grid scout">
 <article><div class=eyebrow>${nameOf(them)} · Enemy kit</div>
 <h2>Abilities</h2><p class=scThreat>${foes[them][2]}</p>
 ${tradeControls(lvl)}
 ${foe.skills.map(([title,desc],i)=>{
  const slot='PQWER'[i]
  return `<div class=scSpell>${pic(them+(i?slot:''))}<div><h3><b>${i?slot:'Passive'}</b> ${title}${slot===watch?'<small>Key threat</small>':''}${slot===foe.order[0]?'<small class=scStart>Likely start</small>':''}</h3>${effectBadges(them,slot)}<p>${desc}</p>${i?tradeSpell(them,slot,lvl).html:''}</div></div>`
 }).join('')}
 <div class=scNote>Riot Data Dragon · 16.24.1 · <a href="https://wiki.leagueoflegends.com/en-us/${encodeURIComponent(nameOf(them).replaceAll(' ','_'))}" target="_blank" rel="noopener">League of Legends Wiki</a> · OP.GG skill order through 15, remaining ranks inferred.</div></article>
 <aside><div><h2>Level 1 stats</h2><table><thead><tr><th scope=col>Base</th><th scope=col>${nameOf(them)}</th><th scope=col>You</th></tr></thead>
 <tbody>${labels.map((label,i)=>`<tr><th scope=row>${label}</th><td>${foe.stats[i]}</td><td>${you.stats[i]}</td></tr>`).join('')}</tbody></table>
 <div class=scNote>Before items, runes and passive effects. You’re playing ${nameOf(me)}.</div></div>
 <div><h2>Likely runes</h2>${runeList(foe.runes.slice(0,4))}${runeList(foe.runes.slice(4))}
 <h3>Stat shards</h3><p>${foe.shards.join(' · ')}</p>
 <div class=scNote>OP.GG · Top · 16.24<br>Runes and skill order are common picks across matchups. Check their keystone in game.</div></div></aside></div>`
}
