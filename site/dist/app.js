const paths={
blade:'M3 3l5 1 12 12-4 4L4 8z M14 21l7-7 M18 18l4 4 M14 8l4-4 4-1-1 5-4 4 M9 17l-5 5 M3 14l7 7',
book:'M12 6Q6 2 2 5v15q5-3 10 0 5-3 10 0V5q-5-3-10 1v14',
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
mark:'M6 3h12v18l-6-4-6 4z',down:'M5 9l7 7 7-7',tower:'M4 21h16 M7 21l1-11-3-3V3h3v3h3V3h2v3h3V3h3v4l-3 3 1 11 M8 11h8 M12 21v-5',
flag:'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
crown:'M3 6l5 5 4-8 4 8 5-5-3 12H6z M7 21h10',
wave:'M2 6q2-3 5 0t5 0 5 0 5 0 M2 12q2-3 5 0t5 0 5 0 5 0 M2 18q2-3 5 0t5 0 5 0 5 0',
target:'M22 12a10 10 0 1 1-10-10 M17 12a5 5 0 1 1-5-5 M12 12L22 2 M17 7V3 M17 7h4',
warn:'M12 3L2 21h20z M12 10v5 M12 18v.1',close:'M5 5l14 14 M5 19L19 5',clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M12 6v6l4 2'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>'}
let me='Garen',them='Darius',lvl=1,phase=-1,page='All',marks=JSON.parse(localStorage.atlas||'[]')
const $=s=>document.querySelector(s),nameOf=id=>champs[id][0],pic=id=>'<img alt="" src="'+id+'.png">',spell=(id,k)=>champs[id][' QWER'.indexOf(k)],key=()=>me+'-'+them
const difficulty=(id,op)=>+foes[op][0][pool.indexOf(id)]
const badge=d=>d?'<span class="badge d'+d+'"><i></i>'+['','Favored','Even','Hard'][d]+'</span>':'—'
const tip=(i,h,s)=>'<div class=tip>'+icon(i)+'<div><h3>'+h+'</h3><p>'+s+'</p></div></div>'
const xp=['Opening wave','Wave 2 · first melee','Wave 3 · second melee','Wave 4 · casters','Wave 6 · casters','Wave 9 · first melee','Wave 11 · third melee','Wave 14 · third melee']
const waves=[
['Build a small push. Hit one melee early, then last-hit so the next wave joins yours. Keep your health advantage by trading inside your wave.','Match their first few attacks on the wave. If they use an ability to push, decide whether you can step up safely before the next melee dies.','Let the wave come to you. Last-hit only, stay in experience range and give up a contested caster rather than lose half your health.'],
'Watch both front melee minions. If yours dies first, retreat before their level-up. If you level first, learn your spell immediately and step between them and the wave. Stop as soon as they catch up.',
'If you stacked two waves, clear the remaining casters quickly and escort the cannon wave all the way to tower. If they stacked instead, thin from safety and collect the crash before chasing.',
'After a full crash, the next wave usually comes back toward you. Ward the river approach before walking past center. If their wave is larger, trim only enough to keep it outside tower range.',
'Plan your recall before spending spells. Push the whole wave under tower if they cannot contest. If it will stall outside their tower, wait for reinforcements or ask your jungler to help break the hold.',
'Check your XP bar and estimate theirs by counting missed minions. If they reach six first, concede space before the melee falls. If you lead, move up while they are still level five.',
'If ahead, leave roughly three to four extra enemy casters outside tower range and last-hit. If behind, thin a large incoming wave before it becomes a dive. Give tower space if the jungler appears.',
'Check the next objective and your inventory. Build a two-wave push before rotating, then clear the last wave quickly. If the opponent can freeze, escort it in or ping that you cannot move.']
const special=[
'Enter through lane, away from the forward brush. If Darius starts W, let him slow you before you press Q. Run straight back without turning to hit him.',
'Once he shows Q, watch the axe windup. Step inside the handle if already close, otherwise move out. Use E on the way back and keep Q for his slow.',
'Feint a last hit at the edge of his pull. If he catches you, W the follow-up, spin away, and cleanse his W slow with Q. Never walk back with bleed still ticking.',
'Use the returning wave as cover. A missed pull buys one short spin. Leave with Q before a second round of attacks, then wait for Perseverance.',
'Check Ghost before pushing beyond river. If he has it, keep the lane short. Thin with the edge of E and stop before you clear the whole wave.',
'Take one short trade and let all bleed stacks expire. On the next opening, silence before his healing swing and use R only when it finishes him. Courage cannot reduce his dunk.',
'If Darius stands in front of the wave, fake a step for the cannon to draw E. When it misses, take the cannon and spin back through the wave. Do not chase him down lane.',
'Use Q speed to break contact after his slow. If he burns Ghost, retreat directly to tower and mark the cooldown. Push the next safe wave while his chase is weaker.']
function lesson(id,t,label){return '<a target="_blank" rel="noopener" href="https://www.youtube.com/watch?v='+id+'&t='+t+'s">▷ '+label+'</a>'}
const alois=lesson('e02_wAgUx4M',93,'AloisNL · Level 1 theory'),mundo=lesson('XmQ-G85j7Us',0,'Dr. Mundo with AloisNL'),spear=i=>lesson('Y2kCuFfQ5EI',[453,584,751,935][i],'Spear Shot · '+['Laning','Post 6','Late game','Combos'][i])
function guideTab(next){
 if(next!==4)lvl=Math.min(8,lvl)
 phase=next
 history.replaceState(null,'','#'+key()+(next===4?'-enemy':next===3?'-analysis':''))
 render()
}
function guide(){
const a=plans[me],d=difficulty(me,them),[,k,risk,early,windowTip,six]=foes[them],n=lvl-1,keySpell=a[0][n],saved=marks.includes(key())
const side=(id,i)=>`<div class=side style="background-image:url(${id}.jpg);${id==='Darius'?'background-position:50% 0%':id==='Garen'?'background-position:78% 25%':''}"><button onclick="popup('${i?'Opponent':'Champion'}')"><small>${i?'Opponent':'Your champion'}</small><strong>${nameOf(id)} ${icon('down')}</strong></button></div>`
let title=[['Take control early','Read the first wave','Respect their level 1'][d-1],'Race for level 2','Play the cannon wave','Manage the bounce','Set up your recall','Track the ultimate','Hold or break the freeze','Prepare to rotate'][n]
let matchup=[early,early,risk,windowTip,risk,six,windowTip,six][n]
let head=['Opening trade','Their level-up','Key threat','Punish window','Before you push','Enemy level 6','Punish window','Before you rotate'][n]
let own=key()==='Garen-Darius'?special[n]:a[lvl+1]
if(interactions[me]?.[them]&&[2,3,5,7].includes(lvl))matchup=interactions[me][them],head='Matchup detail';let stage=phase===0?`<div class=row><h2>Level by level</h2><span class=eyebrow>Levels 1–8</span></div>
${skillGrid(lvl)}
<div class="row levelTitle"><div><div class=eyebrow>Level ${lvl}</div><h2>${title}</h2></div><div class=skill>${pic(me+keySpell)}<span><b>${keySpell}</b> · ${spell(me,keySpell)}</span></div></div>${effectBadges(me,keySpell)}
<div class=trLane><h3>${nameOf(them)} · Base cooldowns</h3>${tradeStrip(lvl)}<div class=trNote>${tradeNotes[them+foes[them][1]]||'Haste can shorten these timers.'}</div><button onclick="guideTab(4)">Damage & trade windows ${icon('book')}</button></div>
${tip('wave','Wave management' ,n?waves[n]:waves[0][d-1])}
${tip('blade','Trading pattern',own)}
${tip('warn',head+' · '+nameOf(them),matchup)}
${tip('clock',xp[n],n?'Approximate timing with full solo experience and no kills. Check your XP bar if you missed minions or shared a wave.':'Watch who reaches the wave first. Count the six opening minions and prepare for level 2 on the next wave.')}
<div class="split row"><button class=outline onclick="lvl=${lvl===8?1:lvl+1};render();document.querySelector('article').scrollIntoView()">${lvl===8?'Back to level 1':'Next level · '+(lvl+1)}</button><button onclick="go('Lessons')">Wave lessons</button></div>`:
`<h2>${phase===1?'Mid game':'Late game'} · ${nameOf(me)}</h2>${tip('flag',phase===1?'Side lane & rotations':'Teamfight role',a[9+phase])}${tip('blade','Facing '+nameOf(them),six+' '+risk)}${tip('target',phase===1?'Ahead or behind':'Before a major objective',phase===1?'With a lead, push until someone answers and move first through vision. From behind, collect the wave near your second tower and avoid blind river fights. If you cannot match the side lane, ask for a swap.':'Reset before the fight, clear the nearest side wave and enter river with a teammate. Without Teleport, stay close to the objective. If your ultimate is down, signal the cooldown before your team commits.')}${tip('clock','When to commit',windowTip+' Check that your allies are in reach before following up.')}`
return `<div class=hero>${side(me,0)+side(them,1)}<div class=versus>VS</div></div>${statBar()}<div class=tabs>${['Build','Enemy','Lane','Mid','Late','Analysis'].map((t,j)=>`<button class="${phase===[-1,4,0,1,2,3][j]?'active':''}" onclick="guideTab(${[-1,4,0,1,2,3][j]})">${icon(['blade','book','tower','flag','crown','grid'][j])}${t}</button>`).join('')}<button class="save ${saved?'on':''}" aria-label="Save matchup" aria-pressed="${saved}" onclick="toggleSave()">${icon('mark')}<span>${saved?'Saved':'Save matchup'}</span></button></div>
${phase===4?scoutView():phase===3?analysisView():`<div class=grid>${phase===-1?setup():'<article>'+stage+'</article>'}<aside><div class=row><h2>Lane plan</h2>${badge(d)}</div><div><h3>${icon('target')}Win condition</h3><p>${a[1]}</p></div><div><h3>${icon('warn')}Key threat</h3><div class=pair>${pic(them+k)} <b>${k}</b> · ${spell(them,k)}</div>${effectBadges(them,k)}<p>${risk}</p></div><div><h3>${icon('clock')}Trade window</h3><p>${windowTip}</p></div><div class=links>${phase===-1?'<button class=lock onclick="phase=0;render()">Levels 1–8</button>':''}<button class=outline onclick="vsDraft()">Compare picks</button></div></aside></div>`}
<div class="row reference"><button onclick="go('Lessons')">${icon('book')} Lessons</button><button onclick="go('Coverage')">All matchups</button></div>`
}
function toggleSave(){marks=marks.includes(key())?marks.filter(t=>t!==key()):[...marks,key()];localStorage.atlas=JSON.stringify(marks);render()}
function select(a,b){saveView();me=a;them=b;phase=-1;lvl=1;$('dialog').close();page='Guide';history.pushState(null,'','#'+key());render();scrollTo(0,0)}
const ids=Object.keys(foes).sort((a,b)=>nameOf(a).localeCompare(nameOf(b)))
function filter(v){for(let el of document.querySelectorAll('[data-search]'))el.hidden=!el.dataset.search.toLowerCase().replace(/[^a-z]/g,'').includes(v.toLowerCase().replace(/[^a-z]/g,''));$('#empty').hidden=!!document.querySelector('[data-search]:not([hidden])')}
const search='<input type=search placeholder="Search opponents" aria-label="Search opponents" oninput="filter(this.value)">',empty='<p id=empty hidden>No matching opponent. Try another name.</p>'
function popup(type,player=null){
let own=type==='Champion',sv=type==='Saved'
$('#modal').innerHTML=`<div class=row><h2>${sv?'Saved matchups':'Choose '+(own?'champion':'opponent')}</h2><button aria-label="Close" onclick="document.querySelector('dialog').close()">${icon('close')}</button></div>`+(sv?'<p>Saved on this browser.</p><br>':own?'':search)+'<div class=list>'+(sv?marks.map(x=>{let [a,b]=x.split('-');return `<button class="choice wide" onclick="select('${a}','${b}')">${pic(a)}${nameOf(a)} vs ${pic(b)}${nameOf(b)}</button>`}).join('')||'<p class=wide>Use the bookmark on a guide to save your first matchup.</p>':(own?pool:ids).map((id,i)=>(own&&[0,3].includes(i)?'<small class=wide>'+(i?'BACKUP PICKS':'MAINS')+'</small>':'')+`<button data-search="${nameOf(id)}" class=choice ${(!own&&id===(player||me))||(own&&id===player)?'disabled':''} onclick="select('${own?id:(player||me)}','${own?(player||(them===id?me:them)):id}')">${pic(id)}${nameOf(id)}</button>`).join(''))+'</div>'+empty
$('dialog').showModal();$('#modal input')?.focus()
}
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()}
function coverage(){
 const rows=ids.map(op=>{
 const high=Math.max(...pool.filter(id=>id!==op).map(id=>stats[id].vs[op][0]))
 return `<tr data-search="${nameOf(op)}"><td><button onclick="picks=['${op}'];go('Draft')">${pic(op)}${nameOf(op)}</button></td>${pool.map(id=>{
 if(id===op)return '<td>—</td>'
 const [wr,n]=stats[id].vs[op]
 return `<td><button class="cell ${wr===high?'leader':''}" onclick="select('${id}','${op}')" aria-label="${nameOf(id)} vs ${nameOf(op)}, ${fmt(wr)} in ${n} games"><b class="${tone(wr)}">${fmt(wr)}</b><small>${games(n)} games</small></button></td>`
 }).join('')}</tr>`
 }).join('')
 return `<h1>Pool coverage</h1>${roleBrowser()}<p class=meta>Game win rate · Emerald+ · Patch 16.24 · Gold outline marks the highest rate per opponent.</p>${search}<div class=matrix><table><thead><tr><th>Opponent</th>${pool.map(id=>'<th>'+pic(id)+'<br>'+nameOf(id)+'</th>').join('')}</tr></thead><tbody>${rows}</tbody></table></div>${empty}`
}
function lessons(){return `<h1>Lessons</h1><p>Practice one decision per game. These drills are original commentary. Video links jump to the creator’s lesson. Older videos are useful for mechanics, but builds and timings can change.</p>
<div class=panel><h2>The first four waves</h2>${tip('wave','Wave 1 · Decide who pushes','Count minions after the first three melee deaths. More surviving allied minions means a push away from you. Last-hit to keep that advantage small. If weaker, stay in XP range and avoid trading into the larger wave.')}${tip('blade','Wave 2 · Predict the level-up','With full solo XP, the first melee usually gives level 2. Watch your own dying minion to predict their spike. Move before it dies. Review the replay and check whether you moved early enough.')}${tip('tower','Wave 3 · Finish the crash','If you have the bigger wave, use abilities to clear the cannon wave and get all surviving minions under tower. A partial shove gives the opponent a chance to hold the wave outside tower. If defending, trim safely before the crash.')}${tip('clock','Wave 4 · Recall or stay','After a full crash, enemy reinforcements often stack up and push back. Recall immediately if you can spend and return in time. Otherwise ward and collect the returning wave. Check how much XP you missed on the replay.')}<div class=links>${alois}<a href="https://twitchtranscripts.com/channel/alois_nl/2722940529" target=_blank>AloisNL · Recall timing at 35:42</a></div></div>
<div class=panel><h2>Pantheon with Spear Shot</h2><p>Pause before each jump. Count passive stacks, identify the spell to block with E and predict how Pantheon gets back out. After six, check which wave he leaves before a roam.</p><div class=links>${[0,1,2,3].map(spear).join('')}</div></div>
<div class=panel><h2>Dr. Mundo with AloisNL</h2><p>Count the minions you could have secured with a cleaver from safety. Watch when the player steps forward to farm with E and what happens to the wave afterward.</p><div class=links>${mundo}</div></div>
<div class=panel><h2>Reference notes</h2><p>The guide combines champion plans with matchup-specific threats and estimated solo XP timings. Skill paths are suggested defaults. Recheck your XP bar after missed farm, shared waves or kills.</p><div class=links><a href="https://mogzy.lol/docs/mechanics/wave-economy/level-breakpoints">Solo XP reference</a><a href="https://www.leagueoflegends.com/en-us/champions/">Riot champion abilities</a></div></div>`}
function saveView(){
 history.replaceState({me,them,phase,lvl,page,explorer,picks:[...picks],onlyMains,sortMode,smooth},'')
}
function go(p){
 saveView()
 page=p
 history.pushState(null,'',p==='All'?atlasURL():p==='Guide'?'#'+key():'#'+p)
 render();scrollTo(0,0)
}
function restoreView(v){
 if(v?.page){
  if(v.explorer)explorer=v.explorer
  ;({me,them,phase,lvl,page,picks,onlyMains,sortMode,smooth}=v)
 }else{
  let h=location.hash.slice(1),[a,b]=h.split('-')
  if(!h||h==='All'||h.startsWith('All/')){page='All';parseAtlas(h)}
  else if(pool.includes(a)&&ids.includes(b)&&a!==b){me=a;them=b;phase=h.endsWith('-analysis')?3:h.endsWith('-enemy')?4:-1;lvl=1;page='Guide'}
  else page=['Coverage','Lessons','Sim'].includes(h)?h:'Draft'
 }
 render()
}
window.onpopstate=e=>restoreView(e.state)

function render(){
$('#nav').innerHTML=['All','Draft','Guide','Coverage','Sim'].map((p,i)=>`<button class="${page===p?'active':''}" onclick="${p==='Guide'&&page==='Draft'&&picks.length===1?'popup(\'Champion\',\''+picks[0]+'\')':'go(\''+p+'\')'}">${icon(['tower','target','blade','grid','clock'][i])}${['All lanes','Top draft','Top guide','Pool','Early game'][i]}</button>`).join('')
$('#saved').innerHTML=icon('mark')+'Saved'+(marks.length?' ('+marks.length+')':'')
$('#app').innerHTML=page==='All'?colorGuide(atlasView()):page==='Sim'?simulationView():page==='Draft'?draft():page==='Guide'?colorGuide(guide()):page==='Coverage'?coverage():lessons()
}
restoreView(history.state)
