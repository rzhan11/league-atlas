let smooth=false,picks=[],onlyMains=false,sortMode='average'
const fmt=w=>w.toFixed(2)+'%',games=n=>n.toLocaleString('en-US'),tone=w=>w>=51?'good':w<49?'bad':'gold'
const source=(a,part='counters')=>'<a target="_blank" rel="noopener" href="https://www.op.gg/lol/champions/'+stats[a].slug+'/'+part+'/top">OP.GG</a>'
function ranked(list=picks){
return pool.slice(0,onlyMains?3:7).filter(a=>!list.includes(a)).map(a=>{
let rows=list.map(b=>[b,smooth?atlasModel.cells[a+'-'+b].estimate:stats[a].vs[b][0],stats[a].vs[b][1]])
let rates=rows.map(row=>row[1])
let avg=list.length?rates.reduce((x,y)=>x+y,0)/list.length:stats[a].wr
let low=list.length?Math.min(...rates):avg
return {a,rows,avg,low,score:sortMode==='worst'?low:avg}
}).sort((x,y)=>y.score-x.score||y.avg-x.avg)
}
function pick(b){
if(picks.includes(b))picks=picks.filter(x=>x!==b)
else if(picks.length<5)picks.push(b)
render()
}
function results(q=''){
const clean=x=>x.toLowerCase().replace(/[^a-z]/g,'')
let found=(q?ids:['Darius','Aatrox','Jax','Garen','Mordekaiser','Fiora','Sett','Teemo','Camille','Malphite','Renekton','Yone',...ids]).filter(b=>!picks.includes(b)&&clean(nameOf(b)).includes(clean(q)))
return picks.length===5?'Remove a pick to add another.':Array.from(new Set(found)).slice(0,46).map(b=>`<button class=chip onclick="pick('${b}')">${pic(b)}${nameOf(b)}</button>`).join('')||'No top laner found.'
}
function draft(){
 const rows=ranked()
 const filterButton=(label,flag,action)=>`<button class="chip ${flag?'picked':''}" aria-pressed="${flag}" onclick="${action};render()">${label}</button>`
 return `<div class=workspace>
 <section class=picker><h2>Enemy top</h2>
 ${picks.length?'<div class=chips>'+picks.map(b=>`<button class="chip picked" aria-label="Remove ${nameOf(b)}" onclick="pick('${b}')">${pic(b)}${nameOf(b)} ${icon('close')}</button>`).join('')+'</div>':''}
 ${picks.length<5?`<input type=search aria-label="Find enemy top laner" placeholder="${picks.length?'Add a possible top…':'Search champions…'}" oninput="document.getElementById('matches').innerHTML=results(this.value)" onkeydown="if(event.key==='Enter'&&this.value.trim())document.querySelector('#matches button')?.click()">`:''}
 <div class=row><small>${picks.length} / 5 selected</small>${picks.length?'<button class=gold onclick="picks=[];render()">Clear</button>':''}</div>
 <div id=matches>${results()}</div></section>
 <div class=compare><div class="row sort"><h2>${picks.length===1?'Against '+nameOf(picks[0]):picks.length?'Compare picks':'Your champions'}</h2>
 <div class=chips>${filterButton('Mains only',onlyMains,'onlyMains=!onlyMains')}${picks.length?filterButton('Smoothed',smooth,'smooth=!smooth'):''}${picks.length>1?filterButton('Worst case',sortMode==='worst',"sortMode=sortMode==='worst'?'average':'worst'"):''}</div></div>
 <p class=meta>${smooth&&picks.length?'Model estimates · ':''}${!picks.length?'Pick an enemy to rank your pool, or select your champion first.':picks.length===1?'Game win rate · Select a champion for the guide.':sortMode==='worst'?'Ranked by lowest win rate. Select a matchup below.':'Equal weight per opponent. Select a matchup below.'}</p>
 <div class=rankings>${rows.map(({a,rows,score},i)=>{
 let identity=`<div class=identity>${pic(a)}<div><h3>${nameOf(a)}</h3><small>${pool.indexOf(a)<3?'Main':'Backup'}</small></div></div>`
 if(rows.length<2)return `<button class="rank single ${!i&&rows.length?'best':''}" onclick="${rows.length?"select('"+a+"','"+picks[0]+"')":"popup('Opponent','"+a+"')"}">${identity}${rows.length?badge(difficulty(a,picks[0])):''}<div class=rate><b class=${tone(score)}>${fmt(score)}</b><small>${rows.length?games(rows[0][2])+' games'+(rows[0][2]<500?' · Low sample':''):'Overall WR'}</small></div></button>`
 return `<div class="rank multi ${!i?'best':''}"><div class=row>${identity}<div class=rate><b class=${tone(score)}>${fmt(score)}</b><small>${sortMode==='worst'?'Lowest':'Mean'} WR</small></div></div><div class=pairings>${rows.map(([b,wr,n])=>`<button onclick="select('${a}','${b}')">${pic(b)}<span>${nameOf(b)}<small>${fmt(wr)} · ${games(n)} games</small></span></button>`).join('')}</div></div>`
 }).join('')||'<p>All mains are selected as opponents. Turn off Mains only to see backups.</p>'}</div>
 <div class="row reference"><small>${source(rows[0]?.a||'Garen')} · Emerald+ · 16.24</small><button onclick="go('Coverage')">All matchups</button></div>
 </div></div>`
}
function vsDraft(){picks=[them];onlyMains=false;go('Draft')}
function statBar(){
let [w,n]=stats[me].vs[them]
let own=riotStats[me+'-'+them]
return `<div class=statbar><div><b class=${tone(w)}>${fmt(w)}</b> win rate</div><div><b>${games(n)}</b> games${n<500?' · Small sample':''}</div><small>${source(me)} · 16.24 · Emerald+</small></div>${own?`<div class=statbar>Riot sample · ${own.region} · ${own.patch} · ${own.games} games · ${fmt(own.wr)} WR · ${own.timelines} timelines · 10 min average leads · ${own.gold} gold / ${own.cs} CS / ${own.xp} XP</div>`:''}`
}
const inGroup=(s)=>s.split(' ').includes(them)
function setup(){
let a=stats[me],r=[...a.runes],start=[...a.items[0]],core=[...a.items[2]],boots=a.items[1][0]
let poke=inGroup('Teemo Quinn Vayne Jayce Kennen Gnar Gangplank Vladimir Malphite Rumble Gragas Kayle')
let magic=inGroup('Teemo Kennen Vladimir Malphite Mordekaiser Rumble Gwen Gragas Singed Chogath')
let auto=inGroup('Darius Jax Sett Irelia Tryndamere Warwick Yasuo Yone Riven Renekton Quinn Garen Trundle Urgot Fiora Camille Wukong MonkeyKing')
let heals=inGroup('Aatrox Warwick DrMundo Vladimir Irelia Fiora Volibear Olaf Trundle Gwen Darius')
if(poke)start[0]="Doran's Shield"
if(auto)boots='Plated Steelcaps'
if(magic&&inGroup('Kennen Teemo Gragas Chogath'))boots="Mercury's Treads"
if(me==='Sion'&&!magic)core[0]='Sunfire Aegis'
let burst=inGroup('Renekton Riven Pantheon Sett Irelia MonkeyKing Camille')
let slot=r.findIndex(v=>['Conditioning','Second Wind','Bone Plating'].includes(v))
if(slot>=0&&(burst||poke))r[slot]=poke?'Second Wind':'Bone Plating'
let recall=magic?'Null-Magic Mantle':auto?'Cloth Armor':me==='DrMundo'?'Cloth Armor':'Boots'
let note=magic?'Magic resistance helps with repeated spell damage.':auto?'Cheap armor reduces physical trades. Steelcaps help against repeated basic attacks.':me==='DrMundo'?'Magical Footwear delays your boots. Consider armor against physical pressure.':'Move speed helps you dodge and control trade distance.'
let extra=heals?(me==='Mordekaiser'?'Oblivion Orb':['DrMundo','Sion'].includes(me)?'Bramble Vest':"Executioner's Calling"):null
let trees={Garen:['Sorcery','Resolve'],Mordekaiser:['Precision','Resolve'],Pantheon:['Precision','Sorcery'],Sion:['Resolve','Inspiration'],DrMundo:['Resolve','Inspiration'],Darius:['Precision','Sorcery'],Warwick:['Precision','Resolve']}[me]
let line=(h,arr,map=items)=>`<div class=buildline><small>${h}</small><div>${arr.map(v=>`<span>${pic(map[v])}${v}</span>`).join('')}</div></div>`
return `<div class="panel build">${skillGrid()}${ownEffects()}<div class=twocol><div><h2>Items</h2>${line('Start',start)}${line('Boots',[boots])}${line('Core build',core)}${summoners()}</div><div><h2>Runes</h2>${line(trees[0],r.slice(0,4),perks)}${line(trees[1],r.slice(4),perks)}${shardGrid(a)}</div></div>
<details><summary>First recall & situational buys</summary>${line('If pressured',[recall])}<p>${note} If you’re ahead, prioritize components for ${core[0]}.</p>${extra?line('If healing is deciding fights',[extra])+'<p>'+ (extra==='Bramble Vest'?'Applies healing reduction when they attack you. Skip it if they can heal without hitting you.':'Apply damage before their heal. Delay this purchase if your team already covers healing reduction.')+'</p>':''}<p>${foes[them][2]}</p></details>
</div>`
}
function summoners(){
 const spells={Garen:'Ignite',Pantheon:'Ignite',Mordekaiser:'Ignite',Darius:'Ghost',Warwick:'Barrier',Sion:'Teleport',DrMundo:'Teleport'}
 const files={Ignite:'Dot',Ghost:'Haste',Barrier:'Barrier',Teleport:'Teleport',Flash:'Flash'}
 return `<div class=loadout><div><h3>Summoner spells</h3><div class=sums>${['Flash',spells[me]].map(s=>'<span>'+pic('Summoner'+files[s])+s+'</span>').join('')}</div></div></div>`
}
function shardGrid(a){
 const slots=[[5008,5005,5007],[5008,5010,5001],[5011,5013,5001]]
 const selected={'Adaptive Force':5008,'Attack Speed':5005,'Health Scaling':5001}
 return `<div class=loadout><div><h3>Stat shards</h3><div class=shards>${a.shards.map((s,i)=>`<div aria-label="Row ${i+1}, column ${slots[i].indexOf(selected[s])+1}, ${s}">${slots[i].map(v=>`<img alt="" class="${v===selected[s]?'chosen':''}" src="shard${v}.png">`).join('')}<span>${s==='Health Scaling'?'Scaling health':s}</span></div>`).join('')}</div></div></div>`
}
