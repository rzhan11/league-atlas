process.chdir(__dirname+'/dist')
const window={},history={pushState(){},replaceState(){}}, location={hash:""}
const fs=require('fs'),assert=require('assert')
let nodes={}
const document={querySelector:s=>nodes[s]??={focus(){},showModal(){},close(){}}},localStorage={},scrollTo=()=>{}
eval(['champs','enemy','plans','data','riot','draft','model','timeline','partners','analysis','sim','sim-compare','sim-ui','opponents','trade-data','trade','effects','scout','roster','extras','builds','rates','atlas','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
assert.equal(Object.keys(kitEffects).length,173)
assert.equal(highlightEffects('Slow push the wave.'),'Slow push the wave.')
assert(highlightEffects('His stun slows, heals and shields.').includes('fx-c'))
assert(highlightEffects('The shield grants CC immunity.').includes('fx-p'))
assert(effectBadges('Shen','R').includes('Shield ally'))
assert(effectBadges('Mordekaiser','W').includes('Heal on recast'))
assert(effectBadges('Vayne','E').includes('Wall hit stuns'))
for(const id of ids){
 assert.equal(kitEffects[id].length,5,id)
 for(const effects of kitEffects[id])for(const entry of effects)assert(/^[cshpmd][A-Z]/.test(entry),id+entry)
 assert.equal(tradeData[id][1].slice(0,8),opponents[id].order.join(''))
 for(let lv=1;lv<=18;lv++){
  let points=0
  for(const k of tradeKeys){
   const t=tradeSpell(id,k,lv)
   points+=t.rank
   assert(!/undefined|NaN|@[a-z]|null|Infinity/.test(t.html+t.timer),id+k+lv)
   assert(t.rank?t.html.includes('Rank '+t.rank):t.timer.startsWith('Lv '))
  }
  assert.equal(points,lv+(id==='Jayce'?1:0),id+lv)
 }
}
assert.equal(tradeSpell('Darius','E',3).timer,'26s')
assert.equal(tradeSpell('Darius','Q',4).timer,'7.75s')
assert.equal(tradeSpell('Darius','R',5).rank,0)
assert(tradeSpell('Darius','R',6).html.includes('125'))
assert.equal(tradeSpell('Pantheon','Q',1).timer,'4.4s tap · 11s throw')
assert.equal(tradeSpell('TahmKench','R',6).timer,'120s')
assert(tradeSpell('Gnar','Q',1).timer.includes('Mega'))
assert(tradeSpell('Fiora','Q',1).html.includes('6.5s'))
console.log('46 kits × 18 levels passed')
let count=0;for(let op of ids){picks=[op];assert(!draft().includes('undefined'));assert(ranked().every((x,i,r)=>!i||r[i-1].score>=x.score))}picks=['Darius','Garen'];assert(ranked().length===5);sortMode='worst';assert(!draft().includes('undefined'))
for(let a of pool)for(let b of ids)if(a!==b){
assert(difficulty(a,b)>0)
select(a,b)
guideTab(4)
const card=guide()
const colored=colorGuide(card)
assert.equal(colored.split('class="fxList"').length-1,5)
assert(!colored.includes('fx-undefined'))
assert.equal(colored.replace(/<[^>]+>/g,''),card.replace(/<[^>]+>/g,''))
assert(!card.includes('undefined') && card.includes('Likely runes') && card.includes('Level 1 stats'))
assert(card.includes('Ability order') && card.includes('Max order'))
assert.equal(card.split('class="point point').length-1,36)
assert.equal(skillPath(a,true).slice(0,8),plans[a][0])
assert.equal(skillPath(b,false),tradeData[b][1])
for(const k of 'QWE')assert.equal(skillPath(a,true).split(k).length-1,5)
for(const lv of [1,6,8,18])assert.equal(skillGrid(lv).split(' current"').length-1,2)
assert(card.includes('Key threat') && card.includes('Likely start'))
assert(opponents[b].skills.length===5 && opponents[b].skills.every(([title,text])=>title&&text&&card.includes(text)))
for(let f of card.matchAll(/src="([A-Za-z0-9]+[.]png)"/g)) assert(fs.existsSync(f[1]),f[1])
for(phase=-1;phase<4;phase++)for(lvl=1;lvl<=(phase?1:8);lvl++){
let html=guide();if(phase===-1){assert(html.indexOf('Stat shards')>html.indexOf('Runes'));assert(html.split('class="chosen"').length===4)}assert(!html.includes('undefined'));for(let f of html.matchAll(/(?:src="|url\\()([a-zA-Z0-9]+\\.(?:png|jpg))/g)) assert(fs.existsSync(f[1]),f[1]);count++
}}
select('Garen','Darius');toggleSave();popup('Saved');assert(marks.includes(key()));toggleSave();popup('Champion');popup('Opponent');go('Coverage');assert(coverage().split('class="cell ').length===316);assert(coverage().includes('47.44%'));go('Lessons');console.log(count,'states OK')
`)
eval(['champs','enemy','plans','data','riot','draft','model','timeline','partners','analysis','sim','sim-compare','sim-ui','opponents','trade-data','trade','effects','scout','roster','extras','builds','rates','atlas','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
smooth=true
for(let b of ids){
 picks=[b]
 assert(!draft().includes('undefined'))
 for(let x of ranked())assert(x.score===atlasModel.cells[x.a+'-'+b].estimate)
}
for(let a of pool){
 me=a;them=a==='Darius'?'Garen':'Darius'
 for(let j in atlasModel.duos[a]){chosenJungle=j;assert(!duoPanel().includes('undefined'))}
}
restoreView(null)
location.hash='#Garen-Darius-analysis';restoreView(null)
assert(phase===3 && nodes['#app'].innerHTML.includes('Matchup effect'))
`)
eval(['champs','enemy','plans','data','riot','draft','model','timeline','partners','analysis','sim','sim-compare','sim-ui','opponents','trade-data','trade','effects','scout','roster','extras','builds','rates','atlas','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
const sample={points:{'10':{gold:500,xp:120,cs:10,ahead:66,n:122,damage:73,damageN:120,q25:-1,q50:300,q75:600,conditional:{lead500:[68,100]}},'40':{gold:200,xp:150,cs:3,ahead:60,n:101}},levels:{'6':344}}
riotStats[key()]={region:'NA1',patch:'16.24',...sample,roles:{top:sample,mid:sample}}
roleSamples.roles.mid={'Ahri-Lux':sample}
assert(roleBrowser().includes('Ahri vs Lux'))
assert(timelinePanel().includes('Median level 6 · 5:44'))
assert(timelinePanel().includes('68% wins in 100 games'))
for(const role in atlasPartners){
 allyRole=role
 for(const a of pool) {
  me=a;them=a==='Garen'?'Darius':'Garen'
  assert(!duoPanel().includes('undefined'))
 }
}
`)
location.hash="";history.state=null
eval([...fs.readFileSync('index.html','utf8').matchAll(/<script src=([\w-]+\.js)>/g)].map(m=>fs.readFileSync(m[1],'utf8')).join('\n')+`
assert.equal(page,'All')
assert.ok(nodes['#app'].innerHTML.includes('Garen'))
assert.equal(atlasIds.length,173)
assert(fs.existsSync("abilities.webp"))
const cells=new Set(atlasIds.flatMap(id=>Array.from("PQWER",k=>spellIcon(id,k))))
assert.equal(cells.size,865)
assert(!cells.has(""))
function checkAtlas(){
 let html=colorGuide(atlasView())
 assert(!html.includes("undefined")&&!html.includes("NaN")&&!html.includes("[object Object]"),atlasURL()+' '+explorer.mode)
}
let records=0
for(let r of Object.keys(lanes)){
 chooseRole(r)
 for(let id of atlasIds){
  assert.equal(kitEffects[id].length,5,id)
  for(let i=1;i<=8;i++){
   const s=axSkills(id,r,i)
   assert.equal(s.length,4)
   assert(s.every(x=>!x.timer.includes('undefined')))
  }
  let pair=[id,...atlasIds.filter(t=>t!==id).slice(0,presets[r].length-1)]
  explorer={role:r,pair,unit:0,mode:'kit',lv:8}
  checkAtlas()
  assert(axBuild(id,r).includes(who(id)))
 }
 for(let [id,row] of Object.entries(roleRates[r])){
  assert(known(id))
  for(let [enemy,[rate,n]] of Object.entries(row)){
   assert(known(enemy)&&id!==enemy&&n>0&&rate>=0&&rate<=100)
   assert(axMetrics(r,id,enemy).includes(fmt(rate)))
   records++
  }
 }
 explorer={role:r,pair:presets[r],unit:1,mode:'plan',lv:1}
 for(let mode in modeNames){explorer.mode=mode;checkAtlas()}
}
parseAtlas('All/support/Lux/Morgana/Jhin/Kaisa')
assert(atlasView().includes('49.35%'))
assert(atlasView().includes('49.11%'))
assert.equal(records,14256)
console.log('All 173 champions and five roles passed, '+records+' matchup records')
`)
