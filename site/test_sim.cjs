'use strict'
// Run with node test_sim.cjs. Uses only Node's built-in modules.
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const source = file => readFileSync(__dirname + '/dist/' + file + '.js','utf8')
const R = new Function(source('sim') + '\nreturn RiftSim')()
const roles = ['top','jungle','mid','bot','support']
const lanes = ['top','mid','bot']
const sides = ['blue','red']
const positions = [...lanes,'upper','lower','base']
const start = R.create()
assert.equal(start.time,90)
assert.deepEqual(start,R.create())
const {step, setup, legal, targets} = R
const score = (s,side,key) => roles.reduce((n,r)=>n+s[side][r][key],0)

function valid(s) {
  assert.equal(s.done,s.time===600)
  assert(s.time>=90 && s.time<=600 && s.time%15===0)
  for (const side of sides) {
    for (const lane of lanes) {
      assert(Math.abs(s.waves[lane])<=2)
      assert(s.wards[side][lane]>=0)
    }
    for (const r of roles) {
      const p = s[side][r]
      assert(p.hp>=0 && p.hp<=100)
      assert(p.level>=1 && p.level<=18)
      assert(positions.includes(p.pos),p.pos)
      assert(['alive','dead','returning'].includes(p.status),p.status)
      for (const key of ['gold','bank','spent','xp','cs','kills','deaths','assists','timer']) {
        assert(Number.isFinite(p[key]) && p[key]>=0,key + ' = ' + p[key])
      }
      assert(Math.abs(p.gold-p.bank-p.spent)<1e-6,JSON.stringify(p))
    }
  }
  assert(Array.isArray(s.events))
  for(const text of s.events)assert.doesNotMatch(text,/undefined|NaN|Infinity/)
}

// Preserve every snapshot for undo and a fair comparison of counterfactual moves.
function act(s,r,a,t) {
  const before = JSON.stringify(s)
  assert(legal(s,r).includes(a),r+' '+a+' not available')
  if(t) assert(targets(s,r,a).includes(t))
  const out = step(s,r,a,t)
  assert.equal(JSON.stringify(s),before,'step mutated the input snapshot')
  assert.equal(out.time,s.time+15)
  valid(out)
  return out
}

const injured = setup(start,'blue','mid',{hp:29,bank:900})
assert.deepEqual(start,R.create(),'setup leaked changes into the previous turn')
const reset = act(injured,'mid','recall')
assert(reset.blue.mid.spent>=900)
assert(reset.blue.mid.hp>injured.blue.mid.hp)
assert(!legal(reset,'mid').includes('trade'))
const missed = act(reset,'mid','wait')
assert.equal(missed.blue.mid.cs,reset.blue.mid.cs)

const weakTop = setup(start,'red','top',{hp:30,wave:-1})
const trap = setup(weakTop,'blue','jungle',{pos:'upper'})
const attack = act(trap,'jungle','gank','top')
assert.deepEqual(attack,step(trap,'jungle','gank','top'))
assert(attack.red.top.deaths>0)
assert.equal(score(attack,'blue','kills'),1)
assert.equal(score(attack,'red','deaths'),1)
assert(attack.blue.jungle.kills + attack.blue.jungle.assists>0)
const vulnerable = setup(trap,'red','top',{hp:20})
assert.equal(act(vulnerable,'jungle','gank','top').red.top.deaths,1)
const shielded=structuredClone(trap)
shielded.wards.red.top=75
const spotted=act(shielded,'jungle','gank','top')
assert.equal(spotted.red.top.deaths,0)
assert(spotted.red.top.hp>attack.red.top.hp)
assert.deepEqual(step(start,'jungle','gank','top'), step(start,'jungle','wait'))
const firstClear=act(start,'jungle','clear')
const thirdClear=act(act(firstClear,'jungle','clear'),'jungle','clear')
assert.equal(thirdClear.blue.jungle.cs,12)
assert(!legal(thirdClear,'jungle').includes('clear'))
const ward = act(start,'top','ward')
assert(ward.wards.blue.top>0)

// Reproducible action coverage. The seed makes a failed sequence replayable.
let seed = 73
function pick(arr) {
  seed = (Math.imul(1664525,seed)+1013904223)>>>0
  return arr[Math.floor(seed*arr.length/4294967296)]
}
const seen = new Set()
let turns = 0
for (let run=0;run<75;run++) {
  let s = R.create()
  while (!s.done) {
    const role = pick(roles)
    const action = pick(legal(s,role))
    assert(action)
    const target = pick(targets(s,role,action))
    seen.add(action)
    const next = act(s,role,action,target)
    for (const side of sides) for (const r of roles) {
      for (const k of ['gold','xp','level','cs','kills','deaths','spent'])
        assert(next[side][r][k]>=s[side][r][k],r+' '+k+' decreased')
    }
    s = next
    turns++
  }
  assert.equal(s.time,600)
  assert.deepEqual(step(s,'top','farm'),s)
}
assert.equal(turns,75*34)
for (const a of ['gank','move','recall','trade','push','farm','clear','back','ward','wait'])assert(seen.has(a),a)
console.log(turns+' simulated turns passed across '+seen.size+' actions')

// Exercise the same three scripts loaded by the site, with no live browser or network.
const scripts = Array.from(readFileSync(__dirname+'/dist/index.html','utf8').matchAll(/<script src=["']?([\w-]+)\.js/g),m=>source(m[1]))
const ui = new Function('assert',[
  "const nodes={},document={querySelector:s=>nodes[s]??={}},window={},localStorage={},scrollTo=()=>{},history={},location={hash:'#Sim'};",
  ...scripts,
  `
assert.equal(page,'Sim')
function checkPage() {
  const before = JSON.stringify(simLab.state)
  render()
  const html = nodes['#app'].innerHTML
  assert.equal(JSON.stringify(simLab.state),before,'render changed simulation')
  assert.doesNotMatch(html.replaceAll(',undefined)',')'),/undefined|NaN|Infinity|\\[object Object\\]/)
  assert(html.includes('<svg'))
  return html
}
for(let idx=0;idx<4;idx++) {
  simPreset(idx)
  const initial=simLab.state
  if(idx===1)assert(RiftSim.step(initial,'jungle','gank','top').red.top.deaths>initial.red.top.deaths)
  if(idx===2){
    assert(RiftSim.legal(initial,'mid').includes('recall'))
    assert.equal(initial.blue.mid.bank,850)
  }
  if(idx===3){
    const warded=RiftSim.step(initial,'support','ward')
    const exposed=RiftSim.step(initial,'support','wait')
    assert(warded.blue.bot.hp>exposed.blue.bot.hp)
  }
  for (const role of ['top','mid','bot','support','jungle']) {
    simSelect(role)
    assert.equal(simLab.role,role)
    const input = simLab.state
    const original = JSON.stringify(input)
    const predictions=simForecast(input,role)
    for(const row of predictions) {
      let future=RiftSim.step(input,role,row.action,row.target)
      while(future.time<Math.min(input.time+60,600))future=RiftSim.step(future,role,...simFollow(future,role))
      assert.equal(future.time,row.time)
      assert.deepEqual(row.player,future.blue[role])
      assert.equal(row.lead,Math.round(future.blue[role].gold-future.red[role].gold))
      assert.equal(row.team,simGoldDiff(future))
    }
    const action=RiftSim.legal(input,role)[0]
    const target=RiftSim.targets(input,role,action)[0]
    simPlay(action,target)
    assert.equal(simLab.state.time,input.time+15)
    checkPage()
    simUndo()
    assert.equal(JSON.stringify(simLab.state),original,'undo should restore preset')
  }
}
simPreset(0)
while(!simLab.state.done)simPlay(RiftSim.legal(simLab.state,'top')[0])
assert.equal(simLab.state.time,600)
checkPage()
simUndo()
assert.equal(simLab.state.time,585)
assert(simForecast(simLab.state,'top').every(row=>row.time===600))
console.log('Simulator UI presets, role controls, comparisons and undo passed')
`
].join('\n'))
ui(assert)

const rules=require('./early.json').levelOneCamps
let clear=R.create()
for(const name of ['Red_Brambleback','Krug','Raptor']){
 const time=clear.time,before=clear.blue.jungle
 clear=R.step(clear,'jungle','clear')
 const row=rules[name]
 assert.equal(clear.blue.jungle.xp-before.xp,row[3]+80+(before.campsCleared?0:150))
 assert.equal(clear.camps.blue.lower[clear.blue.jungle.campsCleared-1],time+row[1])
}
assert.equal(clear.blue.jungle.xp,676)
assert.equal(R.step(R.step(R.create(),'top','farm'),'top','farm').blue.top.xp,279)
