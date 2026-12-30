process.chdir(__dirname+'/dist')
const window={},history={pushState(){},replaceState(){}}, location={hash:""}
const fs=require('fs'),assert=require('assert')
let nodes={}
const document={querySelector:s=>nodes[s]??={focus(){},showModal(){},close(){}}},localStorage={},scrollTo=()=>{}
eval(['champs','enemy','plans','data','riot','draft','model','analysis','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
let count=0;for(let op of ids){picks=[op];assert(!draft().includes('undefined'));assert(ranked().every((x,i,r)=>!i||r[i-1].score>=x.score))}picks=['Darius','Garen'];assert(ranked().length===5);sortMode='worst';assert(!draft().includes('undefined'))
for(let a of pool)for(let b of ids)if(a!==b){
assert(difficulty(a,b)>0)
select(a,b)
for(phase=-1;phase<4;phase++)for(lvl=1;lvl<=(phase?1:8);lvl++){
let html=guide();if(phase===-1){assert(html.indexOf('Stat shards')>html.indexOf('Runes'));assert(html.split('class="chosen"').length===4)}assert(!html.includes('undefined'));for(let f of html.matchAll(/(?:src="|url\\()([a-zA-Z0-9]+\\.(?:png|jpg))/g)) assert(fs.existsSync(f[1]),f[1]);count++
}}
select('Garen','Darius');toggleSave();popup('Saved');assert(marks.includes(key()));toggleSave();popup('Champion');popup('Opponent');go('Coverage');assert(coverage().split('class="cell ').length===316);assert(coverage().includes('47.44%'));go('Lessons');console.log(count,'states OK')
`)
eval(['champs','enemy','plans','data','riot','draft','model','analysis','app'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+`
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
