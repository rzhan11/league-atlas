// Each row is passive | Q | W | E | R. Prefixes set the visual category.
// c control, s slow, h sustain, p protection, m mobility, d damage or utility.
const kitEffects={}
for(const line of `Aatrox hHeal on hit,dMax HP damage|cKnockup on sweet spot,dThree swings|sSlow,cPull if inside|mDash,hChampion damage heals|mMove speed,hStronger healing,cFears nearby minions
Ambessa mDash after cast,dEmpowered attack|dMax HP damage,dSecond cast on hit|pShield self,dRetaliate|sSlow,dSecond spin after dash|cSuppress → stun,mBlink,hAbility healing
Camille pShield self vs damage type|dTwo hits,dDelayed true damage|sOuter slow,hHeal on outer champion hit|mWall dash,cStun on champion hit|pUntargetable on cast,cTrap target,cKnock others away
Chogath hHeal on kill,dMana restore|cKnockup,sSlow|cSilence|sSlow,dThree empowered attacks|dTrue damage,dPermanent HP on kill
Darius dBleed,dBonus AD at five stacks|hHeal on outer blade,dBlade applies bleed|sSlow,dAttack reset|cPull,sSlow,dArmor penetration|dTrue damage,dRecast on kill
DrMundo pBlocks one immobilize,hCanister heal|sSlow,hHealth refund on hit|hRecover gray health,dRecast burst|dAttack reset,dLaunch killed unit|hSelf regen,mMove speed,dBonus health
Fiora dVital true damage,hVital heal,mMove speed|mDash,dCooldown refund on hit|pParry,sSlow + attack slow,cStun if immobilize parried|sFirst hit slows,dSecond hit crits|dFour vitals,hArea heal for team on success
Gangplank dTrue damage burn,mMove speed|dRanged hit,dBonus gold on kill|pCleanse,hHeal self|sSlow,dBarrel chain|sArea slow,dGlobal barrage
Garen hRegen out of combat|cSilence,mMove speed,pClears slows|pShield self,pDamage reduction,pTenacity|dMulti-hit,dArmor shred after six hits|dTrue damage,dMissing HP scaling
Gnar dRage transformation,dMega gains health|sSlow,dPickup reduces cooldown|dMini · third hit,mMini · speed burst,cMega · stun|mLeap,sSlow,dMini · bounce|cMega · knockback,sSlow,cWall hit stuns
Gragas hHeal on cast|sSlow,dCharge for damage|pDamage reduction,dEmpowered attack|mDash,cKnockback + stun|cArea knockback
Gwen dMax HP damage,hHeal vs champions|dMulti-hit,dCenter true damage|pUntargetable from outside,pResistances|mDash,dAttack speed,dBonus range|sSlow,dThree volleys
Illaoi dTentacle slam,hHeal on champion slam|dSlam,dStronger tentacles|mShort leap,dCommands slam|dSpirit damage transfer,sSlow on break or exit|pDisplacement immunity,dSummon tentacles
Irelia dStacking attack speed,dBonus damage at full stacks|mDash,hHeal self,dResets on kill or mark|pDamage reduction,dCharged strike|cStun,dMark|sBlade wall slow,dMark
Jax dStacking attack speed|mLeap to unit|dAttack reset,dBonus magic damage|pDodge attacks,cArea stun|pBonus resists on hit,dEmpowered repeat hits
Jayce mMove speed on transform|mHammer · leap,sHammer · slow,dCannon · poke|dHammer · area damage,dCannon · rapid attacks|cHammer · knockback,mCannon · ally speed gate|dSwap stance,dEmpower next hit
KSante dMark detonation|sSlow,cThird cast pulls|pDamage reduction,mDash,cPush + stun|mDash,pShield self,pShield ally on dash|cRoot + displacement,dAll Out
Kayle dLevel evolutions,dStacking attack speed|sSlow,dArmor + MR shred|hHeal self + ally,mMove speed|dRanged attack,dMissing HP damage|pInvulnerable self or ally,dArea damage
Kennen cStun at three marks|dMark on hit|dPassive mark,dZap marked targets|mMove speed,dMark on contact|dRepeated marks,pBonus resists
Malphite pShield self|sSlow,mSteal move speed|pBonus armor,dEmpowered attacks|sAttack speed slow|mDash,pUnstoppable,cArea knockup
MonkeyKing pStacking armor,hRegen|dArmor shred,dAttack reset|mDash,mInvisibility,dClone|mDash,dAttack speed|cKnockup,mMove speed,dTwo casts
Mordekaiser dDamage aura at three hits,mMove speed|dIsolation bonus|pShield self,hHeal on recast|cPull,dMagic penetration|sSlow on cast,cIsolate for 7s,dSteal stats,hHeal self
Nasus hLife steal|dAttack reset,dPermanent stacks on kill|sRamping slow,sAttack speed slow|dArmor shred,dDamage zone|pBonus HP + resists,dFaster Q,dDamage aura
Olaf dAttack speed at low HP,hLife steal|sSlow,dArmor shred,dAxe pickup refund|pShield self,dAttack speed|dTrue damage,dAttacks reduce cooldown|pCleanse + CC immunity,mMove speed toward enemies
Ornn dForge items,pBonus defenses|sSlow,dCreate pillar|pDisplacement immunity,dBrittle on last hit|mDash,cTerrain collision knocks up|sSlow,dBrittle,cKnockup on return
Pantheon dEmpower at five stacks|dLow HP bonus,dTap refunds cooldown|mLeap,cStun|pDirectional damage block,dShield slam|mLong-range jump,sSpear slow,dArmor penetration
Quinn dMark for bonus damage|cNearsight,dMark|dReveal area,mSpeed on marked hit|mDash + rebound,cKnockback,sSlow|mTravel speed,dArea strike
Renekton dFury empowers spells|hHeal on hit,dArea damage|cStun,dEmpowered shield break|mDash,dRecast on hit,dEmpowered armor shred|dBonus HP,dDamage aura,dFury gain
Riven dEmpowered attacks|mThree dashes,cThird cast knocks up|cArea stun|mDash,pShield self|dBonus AD + reach,dMissing HP finisher
Rumble dHeat empowers spells,dOverheat silences self|dSustained cone damage|pShield self,mMove speed|sStacking slow,dMR shred|sArea slow,dBurn
Sett hLow HP regen,dAlternating punches|mSpeed toward champions,dTwo empowered attacks|pShield self,dCenter true damage|cPull,sSlow,cStun if both sides hit|cSuppress + slam,sArea slow
Shen pShield self after ability|sSlow when moving away after blade hit,dThree empowered attacks|pBlock attacks for nearby allies + self|mDash,cTaunt|pShield ally,mTeleport to ally
Singed mSpeed near champions|dPoison trail|sSlow,cGround|cFling,cRoot into adhesive|pBonus resistances,hRegen,dPoison reduces healing
Sion dRevive briefly,hLife steal in death|sSlow,cCharged knockup + stun|pShield self,dRecast burst|sSlow,dArmor shred|mCharge,pUnstoppable,cKnockup + stun on impact
TahmKench dStack marks|sSlow,hHeal on champion hit,cStun at three stacks|mDive,cKnockup|hGray health regen,pShield self|cSuppress at three stacks,pProtect + shield ally
Teemo mInvisibility while still,dAttack speed on reveal|cBlind|mMove speed|dPoison on hit|sSlow,dPoison trap
Trundle hHeal on nearby deaths|sBrief slow,dSteal AD,dAttack reset|mMove speed,hStronger healing,dAttack speed|cPillar displacement,sArea slow|hDrain health,dSteal resists
Tryndamere dFury grants crit|hHeal self,dLow HP attack damage|sSlow if facing away,dReduce enemy AD|mDash,dCrits reduce cooldown|pCannot die for 5s
Urgot dShotgun legs|sSlow,dMark|dRapid fire,dPrioritize marked targets|mDash,pShield self,cFlip + stun|sSlow,cSuppress + reel below threshold,dExecute,cFear nearby on kill
Vayne mSpeed toward enemies|mRoll,dEmpowered attack|dThird hit true damage|cKnockback,cWall hit stuns|mInvisibility on Q,dBonus AD,dFaster Q
Vladimir dHealth and AP scaling|hHeal self,dEmpowered third cast|pUntargetable,sArea slow,hHeal self|dCharged burst,sSlow at full charge|dAmplify damage,hDelayed heal
Volibear dAttack speed,dChain lightning|mMove speed,cStun|dWound,hHeal on repeat bite|sSlow,pShield self in zone|mLeap,sSlow,dDisable towers
Warwick hHeal at low HP,dBonus magic on hit|hHeal self,mHold to follow|mChase speed,dAttack speed vs low HP|pDamage reduction,cArea fear|mLeap,cSuppress,hHeal self
Yasuo pShield self at full flow,dBonus crit|cThird cast knocks up|pBlock projectiles|mDash through enemy,dStacking damage|mBlink to airborne target,cExtend airborne
Yone dAlternating magic damage,dBonus crit|mThird cast dashes,cThird cast knocks up|pShield self,dMax HP damage|mDash + return,dRepeat stored damage|mBlink,cPull + knockup
Yorick dRaise Mist Walkers|hHeal self,dAttack reset|cDisplace at edge,dTrap in wall|sSlow,dMark for ghouls|dSummon Maiden,dBonus damage on marked target`.split('\n')){
 const i=line.indexOf(' ')
 kitEffects[line.slice(0,i)]=line.slice(i+1).split('|').map(group=>group.split(','))
}
function effectBadges(id,slot){
 const effects=kitEffects[id]['PQWER'.indexOf(slot)]
 return '<div class="fxList">'+effects.map(v=>'<span class="fx fx-'+v[0]+'">'+v.slice(1)+'</span>').join('')+'</div>'
}

// Highlight prose only. Keep skill names, items, buttons and attributes intact.
const fxTerms={
 c:/\b(?:crowd control|cc|stun(?:s|ned|ning)?|silenc(?:e[ds]?|ing)|root(?:s|ed|ing)?|immobiliz(?:e[ds]?|ing|ation)|knock(?:s|ed|ing)?[ -]?(?:up|back|away)|knock(?:s|ed|ing)? (?:you|them|enemies|the target) (?:up|back|away)|airborne|pull(?:s|ed|ing)?(?! (?:the )?(?:wave|lane|aggro))|taunt(?:s|ed|ing)?|fear(?:s|ed|ing)?|flee(?:s|ing)?|suppress(?:es|ed|ing|ion)?|blind(?:s|ed|ing)?|nearsight(?:ed)?|ground(?:s|ed)|disarm(?:s|ed|ing)?|displacement)\b/i,
 s:/\b(?:(?:attack speed|movement speed|move speed) )?slow(?:s|ed|ing)?\b(?![ -](?:push|pushing|pushes|wave|build))/i,
 h:/\b(?:heal(?:s|ed|ing)?|life ?steal|omnivamp|regeneration|regen|regenerates|restores? health)\b/i,
 p:/\b(?:shield(?:s|ed|ing)?(?! (?:bash|vault|slam))|damage reduction|invulnerab(?:le|ility)|unstoppable|untargetable|parry|parries|tenacity|(?:cc|crowd control|displacement) immunity)\b/i,
 m:/\b(?:dash(?:es|ed|ing)?|blink(?:s|ed|ing)?|invisib(?:le|ility)|camouflage|leaps?)\b/i
}
const fxPattern=new RegExp(['p','c','s','h','m'].map(code=>'(?<'+code+'>'+fxTerms[code].source+')').join('|'),'gi')
function highlightEffects(s){
 return s.replace(fxPattern,(word,...args)=>{
  const groups=args.at(-1)
  const type=Object.keys(groups).find(k=>groups[k])
  return '<span class="fx-'+type+' fxText">'+word+'</span>'
 })
}
function colorGuide(html){
 return html.replace(/(<p(?: [^>]*)?>|<div class=trNote>)([^]*?)(<\/p>|<\/div>)/g,(_,start,body,end)=>
  start+body.split(/(<[^>]+>)/).map((part,i)=>i%2?part:highlightEffects(part)).join('')+end)
}
function ownEffects(){
 return `<details class=ownKit><summary>${nameOf(me)} · Ability effects</summary>${opponents[me].skills.map(([name],i)=>{
  const slot='PQWER'[i]
  return `<div class=ownSpell>${pic(me+(i?slot:''))}<div><strong>${i?slot:'Passive'} · ${name}</strong>${effectBadges(me,slot)}</div></div>`
 }).join('')}</details>`
}
