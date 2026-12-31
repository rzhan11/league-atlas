const simLab={state:null,role:'top',past:[],preset:0,editing:false,team:'blue'}
const simRoles={top:'Top',jungle:'Jungle',mid:'Mid',bot:'Bot',support:'Support'}
const simPlaces={top:'Top',mid:'Mid',bot:'Bot',upper:'Upper jungle',lower:'Lower jungle',base:'Base'}
const simPresets=['First wave','Top gank','Mid recall','Bot gank']
const simClock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
function simSelect(role){simLab.role=role;simLab.editing=false;render()}
function simRemember(){simLab.past.push({state:simLab.state,role:simLab.role})}
function simPlay(action,target){
 const {state,role}=simLab
 if(!state||state.done||!RiftSim.legal(state,role).includes(action))return
 const choices=RiftSim.targets(state,role,action)
 if(choices.length&&!choices.includes(target))return
 const next=RiftSim.step(state,role,action,target)
 simRemember();simLab.state=next;simLab.editing=false;render()
}
function simUndo(){if(simLab.past.length){Object.assign(simLab,simLab.past.pop());simLab.editing=false;render()}}
function simPreset(idx){
 let state=RiftSim.create()
 const edit=(team,role,val)=>state=RiftSim.setup(state,team,role,val)
 const lane=['top','top','mid','bot'][idx]
 const role=['top','jungle','mid','support'][idx]
 for(let i=0;i<[0,6,10,9][idx];i++)state=RiftSim.step(state,lane,'farm')
 if(idx===1){
  edit('red','top',{pos:'top',hp:37,wave:-1})
  state.wards.red.top=0
  edit('blue','jungle',{pos:'upper'})
  state.events=['Red top is low and pushing. Try a top gank, then undo and compare with clearing.']
 }else if(idx===2){
  edit('blue','mid',{pos:'mid',hp:35,wave:2,bank:850})
  state.events=['Blue mid has 850 gold to spend and a wave at the red tower. Compare a recall with staying for more farm.']
 }else if(idx===3){
  edit('blue','mid',{pos:'mid',hp:100,wave:1})
  edit('blue','bot',{pos:'bot',hp:55,wave:1})
  state.wards.blue.bot=0
  edit('red','jungle',{pos:'lower'})
  state.events=['Blue bot is exposed. Compare warding with backing off or trading as support.']
 }
 Object.assign(simLab,{state,role,past:[],editing:false,preset:idx,team:'blue'})
 render()
}
function simEdit(){simLab.editing=!simLab.editing;simLab.team='blue';render()}
function simApply(form){
 const vals=Object.fromEntries(new FormData(form))
 const changes={hp:+vals.hp,bank:+vals.bank,level:+vals.level,pos:vals.pos}
 if(vals.wave!==undefined)changes.wave=+vals.wave
 const {team,role,state}=simLab
 const next=RiftSim.setup(state,team,role,changes)
 simRemember();next.events=['Setup changed. Pick an action to advance time.'];simLab.state=next;simLab.editing=false;render()
}
function simField(state){
 const spots={top:[129,83],mid:[260,220],bot:[391,357],upper:[190,160],lower:[330,280]}
 const lanes=['top','mid','bot']
 const flat=Object.entries(simRoles)
 const groups={}
 for(const team of ['blue','red'])for(const [id,title] of flat){
  const p=state[team][id],loc=p.pos==='base'?team+'base':p.pos
  ;(groups[loc]??=[]).push({team,id,title,p})
 }
 const xy=(lane,w)=>{const [x,y]=spots[lane];return [x+Math.round(w*29),y-Math.round(w*24)]}
 let actors='',extra=''
 const occupied=[]
 for(const lane of lanes){
  const [x,y]=xy(lane,state.waves[lane])
  extra+=`<g transform="translate(${x} ${y})"><path d="M-9 -3L-2 -3L-2 5L-9 5Z" fill="#87caff"/><path d="M2 -3L9 -3L9 5L2 5Z" fill="#ff8275"/></g>`
  for(const team of ['red','blue']){
   const [wx,wy]={top:[141,127],mid:[260,164],bot:[380,311]}[lane]
   if(state.wards[team][lane]>0)extra+=`<g transform="translate(${wx+(team==='blue'?-12:12)} ${wy})" stroke="${team==='blue'?'#8ddaff':'#ff9891'}" stroke-width="2" fill="#091820"><path d="M-9 0Q0-11 9 0Q0 11-9 0Z"/><circle r="2"/></g>`
  }
 }
 for(const [loc,players] of Object.entries(groups)){
  const [mx,my]=spots[loc]?xy(loc,state.waves[loc]||0):(loc==='bluebase'?[55,377]:[465,63])
  const teams={blue:0,red:0}
  for(const {team,id,title,p} of players){
   const sign=team==='blue'?-1:1,offset=teams[team]++
   const inside=lanes.includes(loc)
   let x=mx+(inside?sign*27:0)+[0,34,-34,56,-56][offset]
   let y=my-(inside?sign*21:0)+[0,34,-34,-15,15][offset]
   const accept=(a,b)=>a>=26&&b>=35&&a<=494&&b<=416&&occupied.every(([u,v])=>Math.hypot(u-a,v-b)>45)
   if(!accept(x,y)){
    search:for(let r=10;r<480;r+=8)for(let k=0;k<16;k++){
     const a=Math.round(x+r*Math.cos(k*Math.PI/8)),b=Math.round(y+r*Math.sin(k*Math.PI/8))
     if(accept(a,b)){x=a;y=b;break search}
    }
   }
   occupied.push([x,y])
   const blue=team==='blue',col=blue?'#93ceff':'#ff9789',selected=blue&&id===simLab.role
   actors+=`<g transform="translate(${x} ${y})" opacity="${p.status==='dead'?.45:1}" ${blue?'onclick="simSelect(\''+id+'\')" style="cursor:pointer"':''}>
    <title>${team} ${title} · ${Math.round(p.hp)}% HP · ${simPlaces[p.pos]}</title>
    ${selected?'<circle r="22" fill="#d1a85c44" stroke="#ffdb8e" stroke-width="2.5"/>':''}
    <circle r="17.5" fill="${blue?'#102b46':'#461d23'}" stroke="${col}" stroke-width="2"/>
    <text y="4" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">${({jungle:'JG',support:'SUP'})[id]||id.toUpperCase()}</text>
    <rect x="-18" y="-30" width="36" height="7" rx="3" fill="#061018"/><rect x="-17" y="-29" height="5" rx="2" width="${.34*p.hp}" fill="${col}"/>
   </g>`
  }
 }
 const road='M50 390L50 163Q50 40 181 40H470V274Q470 400 338 400H50L470 40'
 const river='M58 30C160 118 145 141 219 176S322 293 388 318L476 403'
 const grove=[[90,237],[114,268],[169,214],[262,98],[272,126],[341,82],[129,180],[223,77],[209,351],[232,380],[138,361],[353,212],[411,177],[403,230],[294,338],[274,303],[322,366],[36,40],[489,375]]
 const towers=[[50,194],[186,40],[180,280],[340,160],[333,400],[470,246]]
 return `<svg class="sl-map" viewBox="0 0 520 440" role="img" aria-label="Lane map with health bars. Blue base at bottom left. Red base at top right.">
 <defs><linearGradient id="slbg" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#132e41"/><stop offset=".5" stop-color="#163331"/><stop offset="1" stop-color="#38252c"/></linearGradient>
 <g id="slpine"><path d="M0 -11L8 3H5L12 11Q0 15-12 11L-5 3H-8Z" fill="#0e2729" stroke="#28544a"/><path d="M0 -10L-6 2L0 0Z" fill="#4a7964"/></g></defs>
 <rect width="520" height="440" rx="12" fill="url(#slbg)"/>
 <path fill="none" stroke="#56715d" stroke-width="8" opacity=".35" d="M55 219L156 120L310 47M212 391L360 317L459 208M110 340L153 248L97 171M420 109L340 191L434 260M205 48L277 137L354 98M174 343L264 318L301 399"/>
 ${grove.map(([x,y])=>`<g transform="translate(${x} ${y})"><use href="#slpine" x="-11"/><use href="#slpine" y="-11"/><use href="#slpine" x="9" y="6"/></g>`).join('')}
 <g fill="none" stroke-linejoin="round"><path d="${river}" stroke="#204d59" stroke-width="43"/><path d="${river}" stroke="#307483" stroke-width="26" opacity=".66"/><path d="${river}" stroke="#56abaa" stroke-dasharray="18 13" opacity=".55" stroke-width="2"/>
 <path d="${road}" stroke="#162322" stroke-width="34"/><path d="${road}" stroke="#645e47" stroke-width="26"/><path d="${road}" stroke="#b9a370" stroke-dasharray="7 10" opacity=".6"/></g>
 ${towers.map(([x,y],i)=>`<g transform="translate(${x} ${y})" stroke="${i%2?'#ee927e':'#7cbff1'}" stroke-width="2" fill="#101b24"><circle r="12"/><path d="M-5 6H5L4-2L6-6H-6L-4-2Z"/></g>`).join('')}
 ${['50 390','470 40'].map((pt,i)=>`<g transform="translate(${pt}) rotate(45)" stroke="${i?'#f89082':'#93cfec'}" fill="${i?'#522b33':'#183c59'}"><rect x="-23" y="-23" width="46" height="46" rx="7"/><rect x="-11" y="-11" width="22" height="22" fill="currentColor" opacity=".35"/></g>`).join('')}
 ${extra}${actors}</svg>`
}
function simOptions(entries,value){
 return entries.map(([k,label])=>`<option value="${k}" ${String(k)===String(value)?'selected':''}>${label}</option>`).join('')
}
function simWaveOptions(pos){
 const {role,state}=simLab
 const lane=pos in state.waves?pos:role==='support'?'bot':role
 return lane==='jungle'?'':`${simPlaces[lane]} wave<select name="wave">${simOptions(['Blue tower','Blue side','Even','Red side','Red tower'].map((txt,i)=>[i-2,txt]),state.waves[lane])}</select>`
}
function simWaveEdit(form){form.querySelector('.sl-waveedit').innerHTML=simWaveOptions(form.elements.pos.value)}
function simForm({team,role,state}){
 const p=state[team][role]
 const lane=role==='support'?'bot':role
 return `<form class="sl-form" onsubmit="event.preventDefault();simApply(this)">
 <label>Side<select onchange="simLab.team=this.value;render()">${simOptions([['blue','Blue'],['red','Red']],team)}</select></label>
 <label>Position<select name="pos" onchange="simWaveEdit(this.form)">${simOptions(Object.entries(simPlaces).filter(([v])=>v!=='base'),p.pos==='base'?(role==='jungle'?'upper':lane):p.pos)}</select></label>
 <label>Health %<input name="hp" type="number" min="1" max="100" required value="${Math.max(1,Math.round(p.hp))}"></label>
 <label>Gold to spend<input type="number" name="bank" min="0" max="20000" required value="${Math.round(p.bank)}"></label>
 <label>Level<input type="number" name="level" min="1" max="18" required value="${p.level}"></label>
 <label class="sl-waveedit">${simWaveOptions(p.pos)}</label>
 <button class="sl-hot" type="submit">Apply setup</button><button type="button" onclick="simEdit()">Cancel</button></form>`
}
function simulationView(){
 if(!simLab.state)simLab.state=RiftSim.create()
 const {state,role,preset,past,editing}=simLab
 const p=state.blue[role],r=state.red[role],delta=Math.round(p.gold-r.gold)
 const names={push:'Push wave',farm:'Farm',trade:'Trade',back:'Back off',ward:'Ward',move:'Move',recall:'Recall & buy',gank:'Gank',clear:'Clear camps',wait:'Wait'}
 const stats=(q,team)=>`<div class="sl-player ${team}"><div><strong>${team==='blue'?'Blue':'Red'} ${simRoles[role]}</strong> Lv ${q.level}</div><div class="sl-bar"><i style="width:${q.hp}%"></i></div>
 <div>${Math.round(q.hp)}% HP <small>${q.status==='alive'?simPlaces[q.pos]:q.status+' '+q.timer+'s'}</small></div>
 <div><small>Gold earned</small> ${Math.round(q.gold)}</div><div><small>Unspent</small> ${Math.round(q.bank)}</div><div><small>XP · CS</small> ${Math.round(q.xp)} · ${q.cs}</div><div><small>K / D / A</small> ${q.kills} / ${q.deaths} / ${q.assists}</div></div>`
 const controls=RiftSim.legal(state,role).map(id=>{
  const targets=RiftSim.targets(state,role,id)
  if(!targets.length)return `<button onclick="simPlay('${id}')">${names[id]||id}</button>`
  return `<div class="sl-target"><select aria-label="${names[id]} destination">${simOptions(targets.map(v=>[v,simPlaces[v]]),targets[0])}</select><button onclick="simPlay('${id}',this.previousElementSibling.value)">${names[id]}</button></div>`
 }).join('')
 const waves=['top','mid','bot'].map(lane=>`<span><b>${simPlaces[lane]}</b> ${['Blue tower','Blue side','Even','Red side','Red tower'][Math.round(state.waves[lane])+2]}${state.wards.blue[lane]>0?' · Ward '+state.wards.blue[lane]+'s':''}</span>`).join('')
 return `<div class="sl-lab">
 <div class="sl-head"><h1>Early game</h1><div><select aria-label="Scenario" onchange="simPreset(+this.value)">${simOptions(simPresets.map((s,i)=>[i,s]),preset)}</select>
 <button onclick="simUndo()" ${past.length?'':'disabled'}>Undo</button><button onclick="simPreset(${preset})">Reset</button></div></div>
 <div class="sl-grid">
 <div class="sl-board">
 <div class="sl-flex"><strong>${simClock(state.time)} <small>/ 10:00</small></strong><span class="sl-blue">Blue · You</span><span class="sl-red">Red · Rival</span></div>
 ${simField(state)}<div class="sl-waves">${waves}</div></div>
 <div class="sl-card"><div class="sl-roles">${Object.entries(simRoles).map(([k,t])=>`<button aria-pressed="${k===role}" onclick="simSelect('${k}')">${t}</button>`).join('')}</div>
 <div class="sl-flex"><span>Gold difference <b class="${delta<0?'sl-red':'sl-blue'}">${delta>0?'+':''}${delta}</b></span><button onclick="simEdit()">${editing?'Close':'Edit setup'}</button></div>
 ${editing?simForm(simLab):`<div class="sl-players">${stats(p,'blue')}${stats(r,'red')}</div>
 ${state.done?'<h3>10 minutes reached</h3><button class="sl-hot" onclick="simPreset('+preset+')">Try again</button>':`<h3>Choose an action <small>+15 sec</small></h3><div class="sl-actions">${controls}</div>`}`}
 <div class="sl-events" aria-live="polite">${(state.events.length?state.events:['Control one blue role each turn. Other players move automatically. Use Undo to try another decision.']).map(e=>'<p>'+e+'</p>').join('')}</div></div></div>
 ${typeof simCompare==='function'&&!editing?simCompare(state,role):''}
 <p class="sl-note">Practice model · Each turn represents 15 seconds. Uses early camp and minion values without level scaling, jungle treats or catch-up XP. Movement, wave timing, combat, vision, passive gold and last hits are approximations.</p></div>`
}
