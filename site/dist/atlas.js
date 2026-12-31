Object.assign(kitEffects,extraEffects)
// Role explorer. IDs in links are always checked against the embedded roster.
// Data Dragon championFull order, eight champions per row, P Q W E R.
const kitRows=new Map(Object.keys(roster).map((id,i)=>[id,i]))
function spellIcon(id,key){
 const n=kitRows.get(id),k='PQWER'.indexOf(key)
 if(n==null||k<0)return ''
 return `<span aria-hidden="true" class="abilityArt" style="background-position:-${(n%8*5+k)*48}px -${Math.floor(n/8)*48}px"></span>`
}
const lanes={top:'Top',jungle:'Jungle',mid:'Mid',adc:'Bot',support:'Support'}
const presets={top:['Garen','Darius'],jungle:['Warwick','LeeSin'],mid:['Ahri','Yasuo'],adc:['Jhin','Kaisa','Lux','Morgana'],support:['Lux','Morgana','Jhin','Kaisa']}
const atlasIds=Object.keys(roster).sort((a,b)=>roster[a].name.localeCompare(roster[b].name))
const validRole=r=>Object.hasOwn(lanes,r)
const known=id=>Object.hasOwn(roster,id)
const who=id=>roster[id].name
const portrait=id=>champs[id]?pic(id):`<img loading="lazy" alt="" src="https://ddragon.leagueoflegends.com/cdn/16.24.1/img/champion/${id}.png" onerror="this.style.visibility='hidden'">`
const roleAt=(role,i)=>i<2?role:role==='adc'?'support':'adc'
const modeNames={plan:'Lane plan',build:'Builds',kit:'Abilities',counter:'Counters'}
let explorer={role:'top',pair:[...presets.top],mode:'plan',lv:1,unit:1}
function parseAtlas(hash){
 const [,role,a,b,c,d]=hash.split('/')
 if(!validRole(role))return
 const selected=presets[role].map((id,i)=>[a,b,c,d][i]||id)
 if(!selected.every(known)||new Set(selected).size!==selected.length)return
 explorer={role,pair:selected,mode:'plan',lv:1,unit:1}
}
function atlasURL(){return '#All/'+[explorer.role,...explorer.pair].join('/')}
function atlasSet(change,push=false){
 if(push)saveView()
 explorer={...explorer,...change}
 if(push)history.pushState(null,'',atlasURL())
 render()
}
function chooseRole(role){
 if(role===explorer.role)return
 const {pair,role:prev}=explorer
 const next=pair.length===4&&presets[role].length===4?[...pair.slice(2),...pair.slice(0,2)]:[...presets[role]]
 atlasSet({role,pair:next,lv:1,unit:1,mode:'plan'},true)
}
function chooseUnit(i,id){
 const pair=[...explorer.pair]
 if(!known(id)||pair.includes(id))return
 pair[i]=id
 $('dialog').close()
 atlasSet({pair,unit:i,mode:explorer.mode==='counter'&&i===0?'plan':explorer.mode},true)
}
function atlasPicker(i){
 const {role,pair}=explorer,r=roleAt(role,i)
 const entries=atlasIds.filter(id=>!pair.includes(id))
 const group=(list,title)=>`<h3>${title}</h3><div class=axChoices>${list.map(id=>`<button data-search="${who(id)} ${id}" onclick="chooseUnit(${i},'${id}')">${portrait(id)}${who(id)}</button>`).join('')}</div>`
 $('#modal').innerHTML=`<div class=row><h2>Choose ${lanes[r].toLowerCase()}</h2><button aria-label="Close" onclick="document.querySelector('dialog').close()">${icon('close')}</button></div><input type=search aria-label="Search all champions" placeholder="Search all ${atlasIds.length} champions" oninput="atlasFilter(this.value)">${group(entries.filter(id=>roleBuilds[r][id]),'Common picks')}${group(entries.filter(id=>!roleBuilds[r][id]),'Other champions')}${empty}`
 $('dialog').showModal();$('#modal input').focus()
}
function atlasFilter(q){
 const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
 let any=false
 for(const g of document.querySelectorAll('.axChoices')){
  let match=false
  for(const el of g.children){
   el.hidden=!norm(el.dataset.search).includes(norm(q))
   if(!el.hidden)any=match=true
  }
  g.hidden=g.previousElementSibling.hidden=!match
 }
 $('#empty').hidden=any
}
function axStat(label,value,style=''){return `<div><small>${label}</small><strong class="${style}">${value??'—'}</strong></div>`}
function axRate(n){return Number.isFinite(n)?fmt(n):'—'}
function axMetrics(r,a,b){
 const setup=roleBuilds[r][a],cell=roleRates[r]?.[a]?.[b]
 return `<div class=axStats>${axStat('Win vs '+who(b),axRate(cell?.[0]),cell?tone(cell[0]):'')}${axStat('Games vs '+who(b),cell?games(cell[1]):null)}${axStat('Role win',axRate(setup?.wr))}${axStat('Pick rate',axRate(setup?.pick))}${axStat('Ban rate',axRate(setup?.ban))}</div>`
}
function axBuild(id,role){
 const b=roleBuilds[role][id]
 const line=(label,values)=>values?.length?`<div class=axLine><small>${label}</small><div>${values.map(name=>{
 const src=roleIcons[name]||roleIcons[name.replace(/ ×\d+$/,'')]
 return `<span>${src?`<img alt="" loading=lazy src="${src}" onerror="this.hidden=true">`:''}${name}</span>`
 }).join('')}</div></div>`:''
 return `<article><h2>${portrait(id)} ${who(id)} · ${lanes[role]}</h2>${b?line('Summoners',b.spells)+line('Start',b.start)+line('Support upgrade',b.support)+line('Boots',b.boots)+line('Core items',b.core)+line('Primary runes',b.runes.slice(0,4))+line('Secondary runes',b.runes.slice(4))+line('Stat shards',b.shards):'<p>No build sample in this role. You can still compare base stats and abilities.</p>'}</article>`
}
const levelTips={
 top:['Keep the wave close if you lose extended trades. Use the brush to drop minion aggro.','Watch the first melee of wave two for level 2. Back off early if they win the race.','Track the jungle start before pushing past river. Trade on your own side if their jungler could be top.','Crash the full wave before recalling or the opponent can hold it outside tower.','Save enough health to contest the wave that gives six.','Check the enemy level before stepping into all-in range.','If their escape is down, hold a few extra enemy minions to make them walk up.','Crash before moving to a river fight. Ping if you need another wave.'],
 jungle:['Check for an invade with teammates. Start on the side that lets you finish your route near a playable lane.','Check nearby lane health before changing your route. Finish the camp if the enemy still has a safe retreat.','Look for lanes with setup and enemies past the river. Approach from behind rather than through the wave.','Contest river only with nearby lane priority. Trade sides if your teammates cannot move.','Reset before the next camp cycle. Buy before contesting the next objective.','Use the first ultimate with a teammate who can follow up. Check enemy escapes first.','Choose between repeating a gank after a lost Flash and covering your weak side.','Clear toward the next objective. Sweep the entrance with the nearest laner.'],
 mid:['Stand off the minion line so they must choose between poke and pushing.','Count the next melee for level 2 and lean toward the side with vision.','Keep your escape for jungle pressure. Ward the route you will play toward.','Thin the wave before trading so they cannot pin you under tower.','Avoid spending all your mana before the next shove.','Watch both XP bars and respect the first ultimate.','Push before moving with jungle. Ping a missing opponent instead of following through darkness.','Reset on a crash, then look for a side lane with setup.'],
 adc:['Match the support’s position. Last-hit without exposing yourself to both opponents.','Watch the third melee of wave two with shared XP. Step back together if they level first.','Keep a minion between you and a hook. Trade when the enemy marksman starts a last-hit.','Keep the wave near your tower if the river is dark.','Sync your recall with support and avoid leaving a freeze.','Check both enemy levels. Supports can hit six on a different wave.','Hold your escape until the enemy commits. Use the next push to ward with support.','Crash before moving to dragon. Keep a safe path back to lane.'],
 support:['Contest brush with your carry in range. Save a threat for when the enemy goes for a last-hit.','Help hit the third melee on wave two. Walk up together just before the level-up.','Hold your peel if their engage is ready. Ward river on a safe push.','Trade from a side angle so their poke cannot hit you and your carry together.','Only roam on a crash or safe recall. Check your carry can collect the return wave.','Ping your ultimate and wait for follow-up range.','Sweep the lane brush and threaten from fog without leaving your carry exposed.','Move to river with jungle after pushing, then return before the next wave crashes.']
}
function axPath(id,r){return id==='Aphelios'?'':roleBuilds[r]?.[id]?.order||''}
function axSkills(id,r,lv){
 const path=axPath(id,r), learned=path.slice(0,lv)
 return [...'QWER'].map((k,j)=>{
  const rank=['Jayce','Elise','Nidalee','Karma'].includes(id)&&k==='R'?1+learned.split(k).length-1:learned.split(k).length-1
  const effects=kitEffects[id]['QWER'.indexOf(k)+1]
  let cd=roster[id].cd[j]
  let time=rank?(cd[rank-1]??cd[0]):null
  let timer=time>0?time+'s':rank?'Variable':path?'Unlearned':'Rank unknown'
  if(rank&&tradeData[id]&&tradeData[id][1].slice(0,lv)===learned)timer=tradeSpell(id,k,lv).timer
  return {k,rank,timer,effects,title:roster[id].skills[j+1][0],cd}
 })
}
function axThreat(id,r,lv){
 const list=axSkills(id,r,lv).filter(s=>s.rank)
 return ['c','p','s','m','h','d'].map(t=>list.find(s=>s.effects.some(v=>v[0]===t))).find(Boolean)
}
function axTurn(id,r,lv,enemy){
 const s=axThreat(id,r,lv)
 if(!s)return `<p>${who(id)} · No standard order here. Check which spell they learned.</p>`
 const has=t=>s.effects.some(e=>e[0]===t)
 const action=enemy?(has('c')?'Bait the control spell before committing.':has('p')?'Wait for the defensive effect to end.':has('m')?'Watch for a second dash before chasing.':'Look for a short trade after the cast.'):(has('c')?'Save this to interrupt their entry or set up follow-up.':has('p')?'Keep it for their highest damage spell.':has('h')?'Use the sustain to recover after short trades.':'Use this when they commit to a last-hit or camp.')
 return `<div class=axTurn><strong>${spellIcon(id,s.k)}${who(id)} · ${s.k} · ${s.title}</strong> <b>${s.timer}</b>${effectBadges(id,s.k)}<p>${action} ${tradeNotes[id+s.k]||''}</p></div>`
}
function axBench(role,a,b){
 const sample=roleSamples.roles?.[role==='adc'?'bot':role]?.[a+'-'+b]
 const ten=sample?.points?.['10'],fifteen=sample?.points?.['15']
 const delta=x=>Number.isFinite(x)?signed(x):null
 const fields=[['Gold Δ @ 10',delta(ten?.gold)],['CS Δ @ 10',delta(ten?.cs)],['XP Δ @ 10',delta(ten?.xp)],['First blood',null],['Gold Δ @ 15',delta(fifteen?.gold)],['Win when ahead',axRate(ten?.conditional?.lead500?.[0])]]
 return `<div class=axFuture>${fields.map(([x,v])=>axStat(x,v)).join('')}</div><p class=axHint>${ten||fifteen?'Riot timeline · Lead of 500+ gold at 10 minutes.':'Awaiting match timeline samples.'} A dash means unavailable.</p>`
}
function axCombo(pair){
 if(pair.length!==4)return ''
 const [a,b,c,d]=pair
 if([a,c].includes('Jhin')&&[a,c].includes('Lux'))return tip('target','Jhin + Lux','Poke with Lux E, then let Jhin W root before chaining Lux Q. Wait through Jhin’s reload.'+([b,d].includes('Morgana')?' If Morgana uses Black Shield, hold the roots until it breaks or expires, or switch targets.':''))
 const support=explorer.role==='support'?a:c
 const adc=support===a?c:a
 const setup=axSkills(support,'support',explorer.lv).find(s=>s.rank&&s.effects.some(e=>e[0]==='c'))
 const peel=axSkills(support,'support',explorer.lv).find(s=>s.rank&&s.effects.some(e=>['h','p'].includes(e[0])))
 return tip('target',who(adc)+' + '+who(support),setup?`Stand close enough for ${who(adc)} to follow ${who(support)}’s ${setup.k} (${setup.title}). If it misses, give ground until the next cast.`:peel?`Keep ${who(support)}’s ${peel.k} available when ${who(adc)} steps up. Take a short trade before the enemy can focus one target.`:'Hold parallel positions. Focus the opponent who steps beyond their partner and back out together.')
}
function axPlan(){
 const {pair,role,lv}=explorer,[a,b,c,d]=pair
 const unitPath=(id,i)=>`<div class=axOrder><strong>${who(id)}</strong>${Array.from({length:8},(_,j)=>`<button class="${j+1===lv?'now':''}" aria-label="${who(id)} level ${j+1}" onclick="atlasSet({lv:${j+1}})">${axPath(id,roleAt(role,i))[j]||'–'}</button>`).join('')}</div>`
 const more=role==='jungle'?'Path toward lanes with reliable setup and spend your gold before contesting neutral objectives.':'Push to a safe point before rotating. If you cannot see the enemy jungler, take the shorter route with vision.'
 const late=role==='adc'?'Hit the nearest safe target. Wait for enemy gap closers before stepping forward.':role==='support'?'Keep a control spell for the diver who can reach your carry. Ward with a teammate.':role==='jungle'?'Track Smite and approach objectives behind vision. Keep a path to the pit open.':'Collect the side wave nearest the next objective. Group before your team has to walk through fog.'
 return `<div class=grid><article><div class=row><h2>${role==='jungle'?'First clear & ganks':'Early lane'}</h2><span class=eyebrow>Level ${lv}</span></div>
 <div class=axOrder><small>Level</small>${[1,2,3,4,5,6,7,8].map(v=>`<button class="${lv===v?'now':''}" onclick="atlasSet({lv:${v}})">${v}</button>`).join('')}</div>${pair.map(unitPath).join('')}
 <p class=axHint>Typical level order · Select a column to compare spells. A dash means no standard order.</p>
 ${tip('wave','Level '+lv+' · '+lanes[role],levelTips[role][lv-1])}
 ${axCombo(pair)}<div class=axGroup><h3>Your setup</h3>${axTurn(a,role,lv,false)}${c?axTurn(c,roleAt(role,2),lv,false):''}</div>
 <div class=axGroup><h3>Watch for</h3>${axTurn(b,role,lv,true)}${d?axTurn(d,roleAt(role,3),lv,true):''}</div>
 <p class=axHint>Base timers before haste. Check charges, resets and recasts. These tips use the selected kits and role.</p>
 <details><summary>Mid & late game</summary>${tip('flag','Mid game',more)}${tip('crown','Late game',late)}</details>
 </article><aside><h2>Level 1 comparison</h2>${axBase(a,b)}
 <div><h3>Lane benchmarks</h3>${axBench(role,a,b)}</div>
 <div><h3>Best picks vs ${who(b)}</h3>${axCounters(4)}</div></aside></div>`
}
function axBase(a,b){
 return `<div class=axTable><div><small>Base</small><b>${who(a)}</b><b>${who(b)}</b></div>${['HP','HP per 5','Attack damage','Attacks / s','Range','Armor','Magic resist','Move speed'].map((l,i)=>`<div><span>${l}</span><span>${roster[a].stats[i]}</span><span>${roster[b].stats[i]}</span></div>`).join('')}</div>`
}
function axCounters(limit=999){
 const {role,pair}=explorer,b=pair[1]
 const rows=Object.entries(roleRates[role]).filter(([id,v])=>v[b]?.[1]>=100&&!pair.slice(1).includes(id)).sort((x,y)=>y[1][b][0]-x[1][b][0]||y[1][b][1]-x[1][b][1])
 return `<p class=axHint>Game win rate · 100+ games</p>`+(rows.slice(0,limit).map(([id,v])=>`<button class=axCounter onclick="${pair[0]===id?"atlasSet({mode:'plan'})":"chooseUnit(0,'"+id+"')"}">${portrait(id)}${who(id)}<small>${games(v[b][1])}</small><b class="${tone(v[b][0])}">${fmt(v[b][0])}</b></button>`).join('')||'<p>No qualifying sample in this role.</p>')
}
function axKit(){
 const {pair,role,lv,unit}=explorer,id=pair[unit],r=roleAt(role,unit),skills=axSkills(id,r,lv)
 return `<article><div class="chips">${pair.map((x,i)=>`<button class="chip ${i===unit?'picked':''}" onclick="atlasSet({unit:${i}})">${portrait(x)}${who(x)}</button>`).join('')}</div>
 <div class=levels>${[1,2,3,4,5,6,7,8].map(n=>`<button class="${n===lv?'on':''}" onclick="atlasSet({lv:${n}})">${n}</button>`).join('')}</div>
 <p class=axHint>Level ${lv} · Base cooldowns in seconds by rank. Charge and stance abilities can have separate timers.</p>
 ${roster[id].skills.map(([name,desc],i)=>{
 const k='PQWER'[i],s=skills[i-1]
 const detailed=i&&tradeData[id]&&axPath(id,r).slice(0,lv)===tradeData[id][1].slice(0,lv)
 return `<div class=axGroup><h3>${spellIcon(id,k)}<b class=gold>${i?k:'Passive'}</b> · ${name}</h3>${effectBadges(id,k)}<p>${desc}</p>${i?(detailed?tradeSpell(id,k,lv).html:`<div class=trValues><b>${s.timer}</b> · ${s.cd.some(x=>x>0)?s.cd.join(' / ')+' s':'No standard timer'}</div>`):''}</div>`
 }).join('')}</article>`
}
function axViewer(){
 return `<details class=axViewer id="localViewer"><summary>Live game · Local scoreboard</summary><p>See both teams’ levels, K/D/A, CS and items during a Rift match on the computer running League. Refreshes every six seconds. Names stay out of the display and no game data is uploaded.</p><ol><li>Download <a download href="live.py">live.py</a> and open a terminal in its folder.</li><li>Run <code>python3 live.py</code> on Mac or <code>py live.py</code> on Windows with Python 3 installed.</li><li>Start Practice Tool or a match. The local browser tab updates while the script runs. Press Ctrl+C to stop.</li></ol><small>Local only · No Riot key needed · This website does not automatically detect a game.</small></details>`
}
function atlasView(){
 const {role,pair,mode,lv}=explorer,[a,b,c,d]=pair
 const partnerRole=roleAt(role,2)
 const card=(id,i)=>`<button class="axPick ${i%2?'axOpp':''}" onclick="atlasPicker(${i})">${portrait(id)}<span><small>${['You','Enemy','Your duo','Enemy duo'][i]} · ${lanes[roleAt(role,i)]}</small><strong>${who(id)}</strong></span>${icon('down')}</button>`
 const duo=roleRates[partnerRole]?.[c]?.[d],n=roleRates[role]?.[a]?.[b]?.[1]
 const intro=mode==='build'?`<div class=axDuo>${pair.map((id,i)=>axBuild(id,roleAt(role,i))).join('')}</div>`:mode==='kit'?axKit():mode==='counter'?`<article><h2>Picks vs ${who(b)} · ${lanes[role]}</h2>${axCounters()}</article>`:axPlan()
 return `<div class=ax>
 <div class=axHead><h2>Matchup explorer</h2><button onclick="const live=document.getElementById('localViewer');live.open=true;live.scrollIntoView({block:'center'})">${icon('clock')} Live game</button></div>
 <div class=axRoles>${Object.entries(lanes).map(([k,v])=>`<button aria-pressed="${role===k}" onclick="chooseRole('${k}')">${v}</button>`).join('')}</div>
 <div class=axPicks>${card(a,0)}<button class=axSwap aria-label="Swap sides" onclick="atlasSet({pair:explorer.pair.map((_,i)=>explorer.pair[i^1])},true)">⇄</button>${card(b,1)}${c?card(c,2)+'<span></span>'+card(d,3):''}</div>
 ${axMetrics(role,a,b)}
 <div class=axHint>OP.GG · 16.24 · Global Emerald+ · ${lanes[role]} game outcomes${n&&n<100?' · Small sample':''}${!n?' · No matchup sample':''} ${c?`<br>${who(c)} vs ${who(d)} · ${duo?fmt(duo[0])+' in '+games(duo[1])+' games':'No sample'} · Separate role rates. Exact 2v2 —`:''}</div>
 <div class=axMenu>${Object.entries(modeNames).map(([k,v])=>`<button aria-pressed="${k===mode}" onclick="atlasSet({mode:'${k}'})">${k==='plan'&&role==='jungle'?'Jungle plan':v}</button>`).join('')}
 ${role==='top'&&pool.includes(a)&&foes[b]?`<button class=gold onclick="select('${a}','${b}')">Deep guide ↗</button>`:''}</div>
 ${intro}${axViewer()}</div>`
}
