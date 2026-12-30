// Rank arrays come from the patch 16.24 snapshot. Keep champion level separate from spell rank.
const tradeNotes={
 AatroxQ:'Wait for the third swing or the recast window to expire.',
 AmbessaQ:'A hit unlocks a second sweep. Watch for the follow-up dash.',
 CamilleQ:'She can strike again. Wait for the empowered second hit to expire.',
 DariusQ:'Step inside the blade to deny the heal. His pull can still keep you in range.',
 DariusW:'A killing blow, including a last-hit, halves the cooldown.',
 DariusR:'A kill can unlock another cast. Maximum damage assumes five bleed stacks.',
 FioraW:'Bait the parry before using your crowd control.',
 FioraR:'The damage comes from hitting vitals.',
 GangplankE:'One charge. Check stored barrels before stepping up.',
 GarenE:'Damage is per spin. Wait for the spin to end before counting the cooldown.',
 GnarQ:'Catching the boomerang refunds 40%. Picking up the boulder refunds 70%.',
 GragasE:'Hitting a target cuts the remaining cooldown by 40%.',
 GwenE:'Her first attack refunds part of the cooldown.',
 GwenR:'She has two more casts after the first volley.',
 IllaoiW:'Half the usual cooldown during her ultimate.',
 IllaoiE:'The percentage transfers damage from the spirit to you.',
 IreliaQ:'Kills reset the dash. A marked target leaves just 0.2s. Watch low minions.',
 JaxE:'Wait out the stun before attacking. Dodged attacks increase its damage.',
 JayceR:'The bonus hit applies after switching to hammer.',
 KSanteQ:'Bonus resists and All Out shorten this timer.',
 KSanteW:'Entering All Out refreshes this spell.',
 KSanteE:'Half the usual cooldown in All Out.',
 MonkeyKingQ:'Hits from Wukong or his clone can shorten this timer.',
 NasusQ:'Half the usual cooldown during his ultimate.',
 OlafQ:'If he picks up the axe, he can throw again much sooner.',
 OlafE:'Each basic attack against you cuts one second.',
 PantheonQ:'The tap refunds 60%. The increased damage applies below 20% health.',
 RenektonE:'Hitting a unit unlocks a second dash. Wait for both.',
 RivenQ:'The timer starts on the first cast. Delayed swings can leave a very short gap.',
 RivenR:'Damage is from the second cast and scales with missing health.',
 RumbleE:'One charge. He may still have another harpoon.',
 SettW:'The center deals true damage. Sidestep it and wait for the shield to decay.',
 SionQ:'Interrupting the charge can leave only a 2s cooldown.',
 TahmKenchW:'Hitting a champion refunds part of the cooldown.',
 TeemoR:'One charge. Stored traps can still be placed.',
 TryndamereE:'Crits reduce the timer by 0.75s, doubled against champions.',
 UrgotW:'At max rank this becomes a toggle.',
 VayneQ:'Her ultimate shortens this timer. Count from the empowered attack.',
 VolibearQ:'Stopping the run with crowd control can reset it.',
 VolibearW:'Leave before the second bite. The wound lasts 8s and the repeat hit heals him.',
 YasuoQ:'Attack speed can shorten this to 1.33s.',
 YoneQ:'Attack speed can shorten this to 1.33s.',
 YoneW:'Attack speed can shorten this to 6s.',
 YoneE:'The percentage repeats stored damage on his return.',
 YorickR:'The Maiden and Walkers deal damage separately. Count from the Maiden’s death.'
}
const tradeKeys='QWER'
function enemyRank(id,slot,level){
 if(id==='Jayce'&&slot==='R')return 1
 return [...tradeData[id][1].slice(0,level)].filter(c=>c===slot).length
}
function tradeFormula(formula,rank,level,id){
 const n=level-1
 const ad=opponents[id].stats[2]+tradeData[id][0]*n*(.7025+.0175*n)
 const slots={morde:Math.max(0,level-9)*7,shen:10+Math.min(5,Math.floor(n/3))*6,tahm:Math.min(60,5*level),hammer:[25,60,95,130][[6,11,16].filter(i=>level>=i).length],slam:(9+171*n/17+1.1*ad)*(1.05+.05*rank)}
 let f=formula.replace(/\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)+/g,s=>s.split('/')[rank-1])
  .replace(/@(\w+)/g,(_,key)=>key==='slam'?Math.round(slots.slam)+' (+ '+(42+2*rank)+'% AP)':slots[key])
 // Fold total AD into the raw number. Keep bonus AD, AP, health and other conditional scaling visible.
 f=f.replace(/^(\d+(?:\.\d+)?) \(\+ ([\d.]+)% AD\)/,(_,base,p)=>Math.round(+base+ad*p/100))
    .replace(/^([\d.]+)% AD/,(_,p)=>Math.round(ad*p/100))
    .replace(/^(\d+) \(\+ (\d+)\)/,(_,a,b)=>+a + +b)
 return f
}
function tradeSpell(id,slot,level){
 const index=tradeKeys.indexOf(slot),rank=enemyRank(id,slot,level),tag=id+slot
 const next=tradeData[id][1].indexOf(slot)+1
 if(!rank)return {rank,timer:'Lv '+next,html:'<details class=trLocked><summary>Usually learned at level '+next+' · Preview</summary>'+tradeSpell(id,slot,next).html+'</details>'}
 const forms=tradeData[id][2][index]
 const times=[]
 const blocks=forms.map(([cd,damage],j)=>{
  let seconds=cd.length===1?cd[0]:cd[rank-1]
  let time=cd.length?(seconds===0?'Toggle':seconds+'s'):'On hit'
  if(['TeemoR','GangplankE','RumbleE'].includes(tag))time+=' / charge'
  if(tag==='PantheonQ')time=+(seconds*.4).toFixed(2)+'s tap · '+time+' throw'
  if(tag==='YasuoE')time+=' · '+(11-rank)+'s same target'
  if(tag==='GnarR')time='Mega '+time
  if(tag==='SingedQ')time='1s toggle'
  const form=forms.length===1?'':(id==='Gnar'?['Mini','Mega']:['Hammer','Cannon'])[j]+' '
  times.push(form+time)
  const lines=damage.map(([label,f])=>`<div><span>${label}</span> ${tradeFormula(f,rank,level,id)}</div>`).join('')
  return `<div class=trValues><b>${form}${time}</b> · Rank ${rank}${lines||'<div>No direct damage</div>'}</div>`
 }).join('')
 const note=tag==='FioraQ'?'On hit, including a minion, the cooldown drops to '+tradeData[id][2][0][0][0][rank-1]/2+'s.':tradeNotes[tag]
 return {rank,timer:times.join(' / '),html:blocks+(note?`<div class=trNote>${note}</div>`:'')}
}
function enemyWindow(level){
 const slot=foes[them][1],spellInfo=tradeSpell(them,slot,level)
 return spellInfo.rank?`<strong>${slot} · ${spellInfo.timer}</strong> ${foes[them][4]}`:`<strong>${slot} · Usually level ${spellInfo.timer.slice(3)}</strong> ${foes[them][3]}`
}
function tradeStrip(level){
 return `<div class=trStrip>${[...tradeKeys].map(k=>{
 const t=tradeSpell(them,k,level)
 return `<div class="${!t.rank?'trOff':foes[them][1]===k?'trWatch':''}">${pic(them+k)}<b>${k}</b><span>${t.timer}</span></div>`
 }).join('')}</div>`
}
function enemyLevel(level){
 lvl=level
 render()
}
function tradeControls(level){
 const order=tradeData[them][1]
 return `<div class=trHeader><b>Enemy level ${level}</b><select aria-label="Enemy level" onchange="enemyLevel(+this.value)">${[...order].map((k,i)=>`<option value="${i+1}" ${i+1===level?'selected':''}>Level ${i+1} · ${k}</option>`).join('')}</select></div>
 <div class="levels trLevels">${[...order.slice(0,8)].map((k,i)=>`<button class="${i+1===level?'on':''}" onclick="enemyLevel(${i+1})" aria-label="Enemy level ${i+1}, learn ${k}" aria-pressed="${i+1===level}">${i+1}<small>${k}</small></button>`).join('')}</div>
 ${tradeStrip(level)}<p class=trWindow>${enemyWindow(level)}</p>
 <div class=scNote>Typical skill order · Base cooldowns before haste. Damage is before defenses, using base AD at this level. Health, AP and bonus AD terms depend on the actual fight. Items and buffs can change these numbers. Bonus damage excludes the normal attack.</div>`
}
