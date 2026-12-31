// Discrete early-game teaching model. Constants are heuristic, not live game rules.
const RiftSim=(()=>{
 const lanes=['top','mid','bot'], roles=['top','jungle','mid','bot','support'],teams=['blue','red']
 const graph={top:['upper'],upper:['top','mid','lower'],mid:['upper','lower'],lower:['mid','bot','upper'],bot:['lower']}
 // Early camp totals before scaling. Jungle starter XP applies only to the jungler.
 const sideCamps={
  blueBuff:[['Blue Sentinel',90,95,300],['Gromp',80,120,135],['Wolves',85,80,135]],
  redBuff:[['Red Brambleback',90,95,300],['Krugs',109,121,135],['Raptors',75,70,135]]
 }
 const starter={large:80,first:150}
 const minions={melee:[20,62],caster:[14,31],siege:[50,75],duoShare:.65}
 const xpCurve=[0,280,660,1140,1720,2400,3180,4060,5040,6120,7300,8580,9960,11440,13020,14700,16480,18360]
 const clone=o=>JSON.parse(JSON.stringify(o)), clip=(v,lo,hi)=>Math.min(hi,Math.max(lo,v))
 const home=(r,t)=>r==='support'?'bot':r==='jungle'?(t==='blue'?'lower':'upper'):r
 const other=t=>t==='blue'?'red':'blue', sign=t=>t==='blue'?1:-1
 function create(){
  const state={time:90,done:false,events:[],waves:{top:0,mid:0,bot:0},wards:{},camps:{}}
  for(const t of teams){
   state[t]={};state.wards[t]={top:0,mid:0,bot:0};state.camps[t]={upper:[0,0,0],lower:[0,0,0]}
   for(const r of roles)state[t][r]={hp:100,gold:0,bank:0,spent:0,level:1,xp:0,cs:0,kills:0,deaths:0,assists:0,pos:home(r,t),status:'alive',timer:0,wardCD:0}
  }
  return state
 }
 function setup(state,team,role,changes){
  const s=clone(state),p=s[team]?.[role]
  if(!p)return s
  const num=(key,lo,hi,defaultVal)=>Number.isFinite(+changes[key])?clip(Math.round(+changes[key]),lo,hi):defaultVal
  if(graph[changes.pos]){p.pos=changes.pos;p.status='alive';p.timer=0;p.hp=Math.max(1,p.hp)}
  if(p.status==='alive')p.hp=num('hp',1,100,p.hp)
  p.bank=num('bank',0,20000,p.bank);p.spent=num('spent',0,20000,p.spent);p.gold=p.bank+p.spent
  const lvl=num('level',1,18,p.level)
  if(lvl!==p.level){p.level=lvl;p.xp=xpCurve[lvl-1]}
  const lane=lanes.includes(p.pos)?p.pos:home(role,team)
  if(lanes.includes(lane))s.waves[lane]=num('wave',-2,2,s.waves[lane])
  return s
 }
 function targets(s,r,a){
  const p=s.blue[r]
  if(s.done||p?.status!=='alive')return []
  const nearby=graph[p.pos]||[]
  return a==='move'?[...nearby]:a==='gank'?nearby.filter(x=>lanes.includes(x)):[]
 }
 function legal(s,r){
  const p=s.blue[r]
  if(s.done)return []
  if(p?.status!=='alive')return ['wait']
  let lane=lanes.includes(p.pos)
  let list=lane?['farm','push','trade','back']:s.camps.blue[p.pos].some(t=>t<=s.time)?['clear']:[]
  if(lane&&!p.wardCD)list.push('ward')
  if(targets(s,r,'gank').length)list.push('gank')
  return [...list,'move','recall','wait']
 }
 function gain(p,g,xp=0,cs=0){
  p.bank+=g;p.gold+=g;p.cs+=cs;p.xp+=xp
  while(p.level<18&&p.xp>=xpCurve[p.level])p.level++
 }
 function step(state,role,action,target){
  const s=clone(state)
  if(s.done||!roles.includes(role))return s
  if(!legal(s,role).includes(action))action='wait'
  if(['move','gank'].includes(action)&&!targets(s,role,action).includes(target))action='wait'
  const tick=(s.time-90)/15,events=s.events=[], orders={blue:{},red:{}}, absent=new Set()
  const announce=(t,r,msg)=>events.push((t==='blue'?'Blue ':'Red ')+r+' '+msg)
  // Make bot choices from the same pre-turn snapshot, before applying any movement.
  for(const t of teams)for(const r of roles){
   const p=s[t][r],pos=p.pos
   let a='farm',dest
   if(p.status!=='alive')a='wait'
   else if(t==='blue'&&r===role){a=action;dest=target}
   else if(p.hp<28||p.bank>=1400)a='recall'
   else if(r==='jungle'){
    if(lanes.includes(pos)){a='move';dest=pos==='bot'?'lower':'upper'}
    else{
     const options=graph[pos].filter(x=>lanes.includes(x))
     const score=l=>sign(t)*s.waves[l]+(100-s[other(t)][l].hp)/50
     if(t=== 'red'&&tick>2&&tick%5===4){
      a='gank';dest=options.sort((x,y)=>score(y)-score(x))[0]
     }else if(s.camps[t][pos].some(v=>v<=s.time))a='clear'
     else {a='move';dest=pos==='upper'?'lower':'upper'}
    }
   }else if(pos!==home(r,t)){
    a='move';const goal=home(r,t)
    dest=graph[pos].includes(goal)?goal:lanes.includes(pos)?graph[pos][0]:goal==='bot'?'lower':'upper'
   }else if(t==='red'&&r!=='support'){
    const enemy=s.blue[pos]
    if(enemy.pos!==pos||enemy.status!=='alive')a='push'
    else if(tick%4===2&&p.hp>=enemy.hp-10)a='trade'
    else if(tick%6===3&&!p.wardCD)a='ward'
    else if(tick%5===0)a='push'
   }
   orders[t][r]={a,dest}
  }
  // A threatened recall can fail in exposed territory before the channel finishes.
  for(const t of teams)for(const r of roles){
   const p=s[t][r],lane=p.pos
   if(orders[t][r].a!=='recall'||!lanes.includes(lane)||sign(t)*s.waves[lane]<=0)continue
   const o=other(t)
   const interrupted=roles.some(q=>{
    const {a,dest}=orders[o][q]
    return (a==='trade'&&s[o][q].pos===lane)||(a==='gank'&&dest===lane&&!s.wards[t][lane])
   })
   if(interrupted){
    orders[t][r].a='wait'
    announce(t,r,'had an exposed recall interrupted in '+lane+'.')
   }
  }
  for(const t of teams)for(const r of roles){
   const p=s[t][r],{a,dest}=orders[t][r],pos=p.pos
   p.wardCD=Math.max(0,p.wardCD-15)
   if(p.status!=='alive'){
    absent.add(p);p.timer=Math.max(0,p.timer-15)
    if(!p.timer){
     p.hp=100;p.status='alive';p.pos=home(r,t)
     if(r===role&&t==='blue')announce(t,r,'returned to '+p.pos+'.')
    }else if(p.status==='dead'){p.status='returning';p.hp=100}
   }else if(a==='recall'){
    const spent=Math.floor(p.bank/300)*300
    p.bank-=spent;p.spent+=spent;p.hp=100;p.pos='base';p.status='returning';p.timer=15
    announce(t,r,'recalled and spent '+spent+'g. One more turn to return.')
   }else if(a==='move'||a==='gank'){
    p.pos=dest
    if(a==='move')absent.add(p)
    if(t==='blue'&&r===role)announce(t,r,(a==='gank'?'ganked ':'moved to ')+dest+'.')
   }else if(a==='ward'){
    s.wards[t][pos]=90;p.wardCD=120;announce(t,r,'warded '+pos+' for 90s.')
   }else if(a==='clear'){
    const camp=s.camps[t][pos],i=camp.findIndex(v=>v<=s.time)
    if(i>=0){
     const side=(pos==='upper')===(t==='blue')?'blueBuff':'redBuff'
     const [name,gold,base,respawn]=sideCamps[side][i]
     const xp=base+(r==='jungle'?starter.large+(p.campsCleared?0:starter.first):0)
     p.campsCleared=(p.campsCleared||0)+1
     camp[i]=s.time+respawn;gain(p,gold,xp,4);p.hp=Math.max(1,p.hp-4)
     if(t==='blue'&&r===role)announce(t,r,'cleared '+name+' for '+gold+'g and '+xp+' XP.')
    }
   }
   gain(p,tick===0?0:r==='support'?44:30)
  }
  for(const lane of lanes){
   const wave=s.waves[lane],groups={},power={},pressure={},hits=[]
   for(const t of teams){
    const units=groups[t]=roles.filter(r=>{
     const p=s[t][r];return p.pos===lane&&p.status==='alive'&&!absent.has(p)
    }).map(r=>({r,p:s[t][r],a:orders[t][r].a}))
    const arm=units.filter(x=>!['back','wait'].includes(x.a))
    power[t]=arm.reduce((sum,{p})=>sum+(.78+.11*p.level+p.spent/3400)*(.55+.0045*p.hp),0)
    pressure[t]=arm.reduce((v,x)=>v+(x.a==='push'?3:x.a==='farm'?1:0),0)
   }
   for(const t of teams){
    const o=other(t),us=groups[t],them=groups[o]
    const engage=us.find(x=>x.a==='gank')||us.find(x=>x.a==='trade')
    if(!engage)continue
    if(!them.length){if(t==='blue')announce(t,engage.r,'found no target in '+lane+'.');continue}
    const victim=them.find(x=>x.r===lane)||them[0]
    const gank=engage.a==='gank',safe=victim.a==='back',exposure=-sign(t)*wave
    const spotted=gank&&s.wards[o][lane]>0
    const underTower=exposure<=-2
    const advantage=power[t]-power[o]
    const damage=Math.round(clip((gank?36:17)+14*advantage+exposure*5,7,75)*(safe?.3:1)*(spotted?.32:1)*(underTower?.5:1))
    const counter=them.some(x=>['trade','gank'].includes(x.a))?0:Math.round(clip(12-7*advantage,2,35)*(safe?.25:1))
    if(spotted)events.push('A ward spotted the '+t+' gank in '+lane+'.')
    if(underTower)events.push('Tower cover in '+lane+' punished the '+t+' engage.')
    if(gank||lane===s.blue[role].pos)events.push((gank?'Gank':'Trade')+' in '+lane+' cost '+o+' '+victim.r+' '+damage+'% HP.')
    hits.push({t,src:engage,dst:victim,dmg:damage})
    if(counter||underTower)hits.push({t:o,src:victim,dst:engage,dmg:counter+(underTower?28:0)})
   }
   const credit=new Map()
   for(const h of hits){
    const p=h.dst.p
    if(p.hp>0){p.hp=Math.max(0,p.hp-h.dmg);if(!p.hp)credit.set(p,h)}
   }
   for(const [p,h] of credit){
    const {src,t,dst}=h
    p.status='dead';p.timer=30;p.pos='base';p.deaths++
    src.p.kills++;gain(src.p,300,120)
    const allies=groups[t].filter(x=>x.p!==src.p&&!['back','wait'].includes(x.a))
    for(const x of allies){x.p.assists++;gain(x.p,Math.floor(150/allies.length),60)}
    announce(t,src.r,'killed '+other(t)+' '+dst.r+' for 300g.')
   }
   for(const t of teams){
    const units=groups[t].filter(x=>x.p.status==='alive')
    const farmers=units.filter(x=>x.r!=='support'&&x.r!=='jungle'&&x.a!=='gank')
    const contested=groups[other(t)].length>0,crash=wave*sign(t)===-2
    if(!farmers.length&&lane===home(role,'blue')&&t==='blue')events.push('Blue missed '+(crash?'a crash':'farm')+' in '+lane+'.')
    for(const x of units){
     const {a,p,r}=x
     let count=a==='wait'?0:a==='back'?(contested?0:1):a==='trade'||a==='ward'?1:a==='push'||!contested||crash?3:tick%2?3:2
     if(!farmers.includes(x))count=0
     else count=Math.floor(count/farmers.length)
     // Resolve one half-wave per turn. CS is independent of proximity XP.
     const [goldEach,xpEach]=tick%2?minions.caster:minions.melee
     const cannon=tick%6===5,secures=cannon&&count>=2
     const share=units.length===1?1:2*minions.duoShare/units.length
     const xp=Math.round((3*xpEach+(cannon?minions.siege[1]:0))*share*(a==='back'&&contested?.66:1)*(a==='gank'?.33:1))
     gain(p,count*goldEach+(secures?minions.siege[0]:0),xp,count+Number(secures))
     if(t==='blue'&&role===r&&count>0)events.push('Collected '+count+' CS in '+lane+'.')
    }
    s.wards[t][lane]=Math.max(0,s.wards[t][lane]-15)
   }
   const shift=Math.sign(pressure.blue-pressure.red)
   if(Math.abs(wave)===2){
    s.waves[lane]=0
    if(lane===s.blue[role].pos||role===lane)events.push(lane+' wave crashed at the '+(wave>0?'red':'blue')+' tower and reset.')
   }else s.waves[lane]=clip(wave+shift,-2,2)
  }
  for(const t of teams)for(const r of roles){
   const p=s[t][r],a=orders[t][r].a
   if(p.status==='alive')p.hp=Math.min(100,p.hp+(a==='back'?6:2))
   if(t==='blue'&&r===role&&p.level>state[t][r].level)announce(t,r,'reached level '+p.level+'.')
  }
  s.time+=15;s.done=s.time>=600
  if(s.done)events.push('10:00 · End of the early-game simulation.')
  if(!events.length)events.push('15 seconds passed.')
  return s
 }
 return {create,step,setup,legal,targets}
})()
