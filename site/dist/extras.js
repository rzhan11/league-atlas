// Riot Data Dragon 16.24.1. Compact summaries in passive, Q, W, E, R order.
// c control, s slow, h sustain, p protection, m mobility, d damage/utility.
const extraEffects={}
for (const line of `Ahri hHeal on stacks or takedown|dMagic out,dTrue damage on return|mMove speed,dHoming flames|cCharm|mRepeated dashes,dTakedown recasts
Akali mSpeed toward ring,dEmpowered attack|sTip slow,dCone damage|mInvisibility,mMove speed|mBackflip,mRecast dash to mark|mTwo dashes,dMissing HP finisher
Akshan dThird hit bonus,pShield self vs champions|dBoomerang,mSpeed on champion hit|mCamouflage,pRevive slain allies on revenge|mGrapple swing,dTakedown reset|dMissing HP damage,dBlockable bullets
Alistar hHeal self + allies|cArea knockup|mDash,cKnockback|dArea damage,cStun on attack at full stacks|pCleanse,pDamage reduction
Amumu dCurse adds true damage|cStun,mDash to target|dMax HP aura|pPhysical damage reduction,dArea burst|cArea stun,dCurse
Anivia pRevive if egg survives|sSlow,cStun on detonation|cDisplace,dIce wall|dDouble damage vs chilled|sArea slow,dGrowing storm
Annie cStun at full stacks|dMana refund on kill|dCone burst|pShield self or ally,mMove speed|dSummon Tibbers,dArea burn
Aphelios dFive rotating weapons|dWeapon dependent,cRoot on Gravitum slow|dSwap weapons|dNext weapon preview|dArea burst,dMain weapon effect
Ashe sAttacks slow movement,dBonus damage vs frosted|dAttack speed,dFlurry|sCone slow|dReveal area|cStun on impact,sArea slow
AurelionSol dStardust upgrades|dChanneled beam,dBurst per second|mFlight,dTakedown cooldown refund|cPull,dExecute in center|cStun,cEmpowered knockup,sShockwave slow
Aurora hSpirit healing,dThird hit damage|dTwo passes,dMissing HP return|mLeap,mInvisibility|sSlow,mBackward hop|sArea slow,mTeleport across zone
Azir dTemporary turret|sSlow,dReposition soldiers|dSummon soldier|mDash to soldier,pShield self|cKnockback,dSoldier wall
Bard dMeep attacks,sSlow after chimes|sSlow,cStun vs wall or second unit|hHeal ally or self,mMove speed|mPortal for either team|pArea stasis for both teams
Belveth dStacking attack speed|mDirectional dashes|cKnockup,sSlow|pDamage reduction,hLife steal|dTransform,dBonus HP + range
Blitzcrank pLow HP shield|cPull + stun|mMove speed,dAttack speed,sSelf slow afterward|cKnockup,dAttack reset|cSilence,dShield break
Brand dBurn,dThree stacks explode|cStun if ablaze|dArea burst,dBonus vs ablaze|dSpreading fire|dBouncing fireball,sSlow if ablaze
Braum cStun at four stacks|sSlow,dApply mark|mLeap to ally,pResists for both|pIntercept projectiles,pDamage reduction|cKnockup,sSlow zone
Briar dBleed,hSelf healing|mLeap,cStun,dResist shred|dFrenzy,hBite heals|pDamage reduction,hHeal self,sSlow,cCharged knockback + wall stun|mLeap to marked enemy,cFear nearby enemies
Caitlyn dEmpowered headshot|dPiercing shot|cRoot,dReveal + headshot|sSlow,mRecoil dash,dHeadshot|dTargeted shot,dChampion can block
Cassiopeia mStronger speed bonuses|dPoison,mSpeed on champion hit|sSlow,cGround,dPoison|hHeal vs poisoned,dBonus vs poisoned|cStun if facing her,sSlow otherwise
Corki dBonus true damage|dArea burst,dReveal|mDash,dFire trail|dArmor + MR shred|dRockets,dStronger third shot
Diana dAttack speed,dThird hit cleave|dMark,dCurved strike|pShield self,dOrbiting orbs|mDash,dReset on mark|cPull,sSlow,dDelayed burst
Draven dBonus gold on kill|dEmpowered attack,dCatch to repeat|mMove speed,dAttack speed|cKnock aside,sSlow|dReturning blades,dExecute based on stacks
Ekko dThird hit burst,mMove speed|sSlow,dReturning disk|sSlow zone,cStun on entry,pShield self|mDash + blink,dEmpowered attack|mRewind,hHeal self,pUntargetable
Elise dSpiderlings,hSpider attacks heal|dHuman · current HP,mSpider · lunge|dExplosive spider,dSpider · attack speed|cHuman · stun,pSpider · untargetable|dChange form,mSpider · move speed
Evelynn mCamouflage after 6,hOut of combat regen|dMark + repeat spikes|sEarly trigger slows,cFull charge charms|mEmpowered dash,dMax HP damage|mBlink back,pUntargetable,dLow HP bonus
Ezreal dStacking attack speed|dOn-hit shot,dCooldown reduction on hit|dMark for detonation|mBlink,dHoming bolt|dGlobal piercing wave
Fiddlesticks dEffigy vision|cFear from fog or active,dCurrent HP damage|hArea drain,dMissing HP final tick|sSlow,cCenter silence|mDelayed blink,dDamage aura
Fizz pFlat damage reduction,mIgnore unit collision|mDash,dOn-hit damage|dBleed,dEmpowered attack|pUntargetable,mHop,sSlow on landing|sSlow,cKnockup + knockback
Galio dArea attack|dTornado,dMax HP damage|pMagic shield self,pDamage reduction,cTaunt|mDash,cKnockup|pMagic shield allies,mLeap to ally,cArea knockup
Graves dShotgun pellets,cKnockback vs monsters|dDelayed blast,dFaster near wall|sSlow,cNearsight|mDash,pStacking armor,dReload one shell|mRecoil,dCone explosion
Hecarim dMove speed grants AD|dArea cleave,dStacks on hit|pBonus resists,hHeal from nearby damage|mSpeed burst,cKnockback|mCharge,cArea fear
Heimerdinger mSpeed near turrets|dPlace turret|dRocket volley|sSlow,cCenter stun|dUpgrade next spell
Hwei dTwo spells trigger burst|dFire burst or artillery,sLava fissure slow|mSpeed path,pArea shield for allies,dEmpowered hits|cFear or root or pull|sRamping slow,dDelayed area burst
Ivern dFree jungle camps|cRoot,mAllies can dash in|dCreate brush,dBonus on-hit damage|pShield self or ally,sSlow on explosion|dSummon Daisy,cKnockup on third strike
Janna mSpeed for approaching allies|cKnockup|sSlow,mPassive move speed|pShield ally or self,dBonus AD|cKnockback,hArea heal
JarvanIV dCurrent HP attack|dArmor shred,cKnockup with flag,mDash with flag|pShield self,sArea slow|dAlly attack speed,dPlace flag|mLeap,dTerrain trap
Jhin dFourth shot finisher,mCrit speed|dBounces,dKills boost damage|cRoot if marked|sTrap slow,dDelayed explosion|sSlow,dFour shots,dFinal shot crit
Jinx mTakedown speed,dAttack speed|dMinigun speed,dRocket splash|sSlow,dReveal|cTrap root|dGlobal rocket,dMissing HP damage
Kaisa dPlasma stacks,dEvolving spells|dMissile volley,dIsolation bonus|dApply plasma,dReveal|mMove speed,dAttack speed,mEvolved invisibility|mDash near plasma,pShield self
Kalista mHop after attacks|dPierce,dTransfer spears on kill|dPatrol vision,dBonded ally damage|sSlow,dStack burst,dReset on kill|pRescue bonded ally,cAlly knockup on impact
Karma dDamage reduces R cooldown|sSlow,dEmpowered explosion|cRoot if tether holds,hEmpowered heal|pShield ally or self,mSpeed boost|dEmpower next ability
Karthus dCast after death|dDouble damage if isolated|sSlow,dMR shred|dDamage aura,dMana on kill|dGlobal channel
Kassadin pMagic damage reduction,mIgnore unit collision|pMagic shield self,cInterrupt channel|dAttack reset,dRestore mana|sCone slow|mBlink,dStacking damage
Katarina dDagger spin,dTakedown cooldown refund|dBouncing dagger|mMove speed,dDrop dagger|mBlink,dDagger refund|dChanneled area damage,dReduce healing
Kayn dForm choice,hDarkin healing|mDash,dTwo hits|sSlow,cDarkin knockup|mCross walls,hHeal self|pUntargetable,hDarkin heal
Khazix sUnseen attack slows,dBonus damage|dIsolation bonus|hClose heal,sEvolved slow|mLeap,dEvolved takedown reset|mInvisibility,mMove speed
Kindred dMarks extend range|mDash,dAttack speed|hCharged attack heals,dWolf zone|sSlow,dThird hit finisher|pPrevents death for both teams,hArea heal
Kled pMount absorbs damage,hRemount|cTether pull,sSlow,mDismounted recoil|dFour fast attacks,dFourth hit bonus|mDash,mRecast on hit|pShield self,mAlly speed trail,cKnockback
KogMaw dExplode after death|dArmor + MR shred,dAttack speed|dExtra range,dMax HP damage|sSlow trail|dArtillery,dLow HP bonus
Leblanc mLow HP invisibility,dClone|dMark for detonation|mDash + return|cRoot if tether holds|dRepeat last ability
LeeSin dAttack speed,dRestore energy|dReveal,mRecast dash|mDash to ally,pShield self + champion ally,hLife steal on recast|dReveal,sRecast slow|cKnockback,cKnockup on collision
Leona dAlly-triggered marks|cStun,dAttack reset|pResistances,dDelayed burst|cRoot,mDash to last champion|sArea slow,cCenter stun
Lillia dMax HP burn,hChampion heal|mStacking speed,dOuter true damage|mShort hop,dCenter bonus|sSlow,dReveal|cDrowsy → sleep,dWake-up damage
Lissandra sThrall slow,dDelayed explosion|sSlow,dShard spread|cArea root|mBlink on recast|cEnemy stun,pSelf invulnerability,hSelf heal,sArea slow
Locke dMissing HP on-hit|dApply marks,dAttack to consume|dAttack speed,mMove speed,hDelayed heal|mBlink + dash|dExecute,dPower on takedown
Lucian dDouble shot after spells,dAlly-triggered bonus damage|dPiercing beam|dMark,mSpeed on marked hit|mDash|dChanneled volley
Lulu dPix bonus bolts|sSlow|cPolymorph enemy,mAlly speed,dAlly attack speed|pShield ally or self,dReveal enemy|dBonus HP,cKnockup,sSlow aura
Lux dMark,dAttack to detonate|cRoot up to two targets|pShield self + allies,pReturn shield|sSlow zone,dDetonate,dVision|dLong-range beam,dTrigger mark
Malzahar pSpell protection,pDamage reduction|cSilence|dSummon Voidlings|dDamage over time,dSpread on kill|cSuppress,dMax HP zone
Maokai hHeal on attack|cClose knockback,sSlow|mDash,pUntargetable,cRoot|sSlow,dBrush bonus|cArea root
MasterYi dDouble strike|pUntargetable,mReposition|hHeal self,pDamage reduction|dTrue damage on hit|pSlow immunity,mMove speed,dAttack speed
Mel dBonus projectiles,dStack execute|dVolley,dChampion hit refund|pBlock projectiles,pShield self + allies,mSpeed boost|cCenter root,sOuter slow|dGlobal mark burst
Milio dAlly burn on hit|cKnockback,sLanding slow|hArea heal,dAlly range|pShield ally or self,mMove speed|hArea heal,pCleanse allies
MissFortune dBonus vs new target|dBounce,dCrit if first hit kills|mMove speed,dAttack speed|sSlow zone,dReveal|dChanneled cone
Morgana hSpell healing|cRoot|dDamage zone,dMissing HP scaling|pMagic shield self or ally,pCC immunity while shield holds|sTether slow,cStun if tether holds
Naafiri dPackmates|dBleed,dSecond hit burst|pUntargetable,mMove speed,dEmpower pack|mDash,hHeal packmates|mDash,dTakedown recast,pShield self on recast
Nami mSpeed for allies|cBubble suspension + stun|hHeal ally or self,dBouncing damage|sSlow on hit,dEmpower ally or self|cKnockup,sSlow
Nautilus cRoot on attack|cPull,mAnchor dash|pShield self,dArea attacks|sArea slow|cKnockup,cTarget stun
Neeko dDisguise|dRepeat blooms on hit|mInvisibility,dClone,dThird hit bonus|cRoot,dStronger through units|cKnockup + stun
Nidalee mBrush speed,dHunt mark|dSpear scales with range,dCougar finisher|dTrap reveal,mCougar leap|hHeal ally or self,dAttack speed,dCougar swipe|dSwap forms
Nilah dShared XP,hBoost healing,pBoost shielding|dRange + cleave,dArmor penetration|pDodge attacks,mMove speed,pShare dodge with allies|mDash through unit|cPull,hHeal self + allies
Nocturne hHeal on area attack|mSpeed trail,dBonus AD|pSpell shield,dAttack speed|cFear if tether holds|cNearsight,mLong dash
Nunu dAlly attack speed,mMove speed|hHeal self,dTrue damage vs monsters|mRolling charge,cKnockup|sSlow,cRoot after delay|pShield self,sRamping slow,dCharged burst
Orianna dStacking attack damage|dMove ball|sEnemy slow,mAlly speed|pShield ally or self,pBonus resists|cArea pull
Poppy pBuckler shield|sSlow,dDelayed second hit|mMove speed,cStop dashes,cGround,sSlow on interruption|mDash,cPush,cWall stun|cTap knockup,cCharged knockback
Pyke hGray health recovery|sSlow,cPull when charged|mCamouflage,mMove speed|mDash,cDelayed stun|dExecute,dShare gold,dRecast on kill
Qiyana dBonus after element swap|cRiver root,mBrush invisibility,dRock finisher|mDash,dChoose element|mDash through enemy|cKnockback,cStun near terrain
Rakan pShield self|hHeal self + nearby allies on hit|mDash,cKnockup|mDash to ally,pShield ally,dTwo casts|mMove speed,cCharm
Rammus dArmor-based on-hit|mRolling speed,cKnockback,sSlow|pBonus resists,dReflect attacks|cTaunt,dAttack speed|mLeap,sSlow,cKnockup with Q
RekSai hRegen while burrowed|dArea attacks,dBurrowed reveal|mBurrow speed,cUnburrow knockup|dFury bite,mTunnel|pUntargetable,mLeap to mark
Rell dSteal armor + MR|dBreak shields,cStun|cKnockup,pShield self on dismount,mRemount speed,sSelf slow dismounted|mSpeed for self + ally,dEmpowered attack|cPull + drag
Renata dAlly-triggered marks|cRoot,cThrow,cStun on champion collision|dAlly attack speed,pDelay death,hRevive on takedown|pShield self + allies,sSlow|cBerserk
Rengar mLeap from brush,dTakedown stacks|dAttack reset,dAttack speed|hHeal recent damage,pEmpowered cleanse|sSlow,cEmpowered root|mCamouflage,dReveal,mLeap
Ryze dMana scaling|dRune discharge speed|sSlow,cRoot if marked|dApply Flux,dSpread marks|mTeleport allies
Samira dStyle stacks,cExtend airborne|dShot or melee slash|pBlock projectiles|mDash,dTakedown reset|dArea barrage,hLife steal
Sejuani pBonus defenses,pSlow immunity|mDash,cKnockup|sSlow,dApply Frost|cStun at full stacks|cStun,sSlow zone
Senna dStack range + damage|hHeal self + allies,sSlow|cDelayed area root|mGroup camouflage,mMove speed|pShield allies,dGlobal beam
Seraphine dEvery third spell repeats,dEmpowered attack|dMissing HP scaling|pShield self + allies,mMove speed,hHeal if already shielded|sSlow,cRoot if slowed,cStun if immobilized|cCharm,dExtends through champions
Shaco dBackstab bonus|mBlink,mInvisibility|cFear,dTrap|sSlow,dLow HP bonus|pBrief untargetability,dClone,cBoxes fear on death
Shyvana pStacking defenses|dArea strike,dRecast|pShield self,mMove speed,hDragon hit heals|sSlow,dDragon fire trail|mLeap,cFear,dDragon form
Sivir mSpeed on champion hit|dReturning blade|dBouncing attacks,dAttack speed|pSpell shield,hHeal on block|mTeam speed,dAttack cooldown refunds
Skarner dMax HP burn|dThree attacks,sSlow on third hit or throw|pShield self,sArea slow|mCharge through terrain,cCarry,cWall stun|cSuppress + drag
Smolder dStacks evolve Q|dEvolving splash,dLate execute|sSlow,dChampion explosion|mFlight over walls,dVolley|sCenter slow,hHeal self if hit
Sona dEmpowered chord,sE chord slow,dW chord reduces damage|dAlly attack bonus|hHeal self + ally,pShield allies|mTeam speed|cArea stun
Soraka mSpeed toward low HP allies|sSlow,hHeal self on champion hit|hHeal ally|cSilence zone,cDelayed root|hGlobal team heal
Swain hHeal from fragments,dPermanent HP|dClose-range burst|sSlow,dReveal|cRoot,cRecast pull|hArea drain,sRecast slow
Sylas dArea attack after spells|sSlow,dDelayed explosion|mDash,hHeal vs champion|mDash,cPull self to enemy,cKnockup|dSteal enemy ultimate
Syndra dUpgrade abilities|dCreate sphere|sSlow,dThrow unit or sphere|cKnockback,cStun with sphere,sUpgraded slow|dSphere barrage,dUpgraded execute
Taliyah mSpeed near walls|dRock volley,sWorked ground slow|cDisplace|sSlow zone,cStun on dash or displacement|mRide wall,dCreate terrain
Talon dBleed at three stacks|mRanged leap,hHeal on kill|sReturn slow|mVault terrain|mInvisibility,mMove speed,dReturning blades
Taric dEmpowered attacks,dCooldown refund|hArea heal|pShield self + ally,pArmor link|cLine stun|pDelayed team invulnerability
Thresh dSoul stacks|cHook + pull,mRecast dash|pShield self + ally,mAlly escape|cDisplace,sSlow|sWall slow
Tristana dRange with level|dAttack speed|mJump,sLanding slow,dReset on takedown or full bomb|dStacking bomb|cKnockback
TwistedFate dBonus gold|dPiercing cards|cGold stun,sRed slow,dBlue mana|dFourth attack bonus|dReveal champions,mTeleport
Twitch dStacking poison|mCamouflage,dAttack speed|sSlow zone,dPoison stacks|dPoison burst|dExtra range,dPiercing shots
Udyr dAwaken next stance|dAttack speed,dAwakened lightning|pShield self,hHeal on hit|mMove speed,cStun,pAwakened CC immunity|sArea slow,dAwakened storm
Varus dBonus AD + AP on kill|dCharged shot|dBlight stacks,dEmpower Q|sArea slow,dReduce healing|cSpreading root
Veigar dPermanent AP stacks|dStack AP on kill|dDelayed area burst|cCage edge stuns|dMissing HP finisher
Velkoz dThree stacks true damage|sSlow,dSplit missile|dTwo hits|cKnockup,cClose knockback|sSlow,dTrue damage vs researched
Vex cFear when ready,dPunish dashes|dPiercing missile|pShield self,dArea burst|sSlow,dApply Gloom|mDash to mark,dTakedown reset
Vi pShield self on spell hit|mCharged dash,cKnockback|dThird hit armor shred,dAttack speed|dAttack reset,dCone damage|mDash,cKnockup,cKnock others aside
Viego dPossess fallen enemy,hHeal on possession|dCurrent HP damage,hHeal on marked hit|mDash,cStun|mCamouflage,dAttack speed|mBlink,sSlow,cKnock others away
Viktor dAbility upgrades|pShield self,dEmpowered attack|sSlow,cDelayed stun|dLaser,dUpgraded aftershock|cInterrupt channel,dMoving storm
Xayah dPiercing feather attacks|dTwo feathers|dAttack speed,mSpeed on hit|cRoot at three feathers,dRecall feathers|pUntargetable,dFeather fan
Xerath dMana on attack|dCharged beam|sSlow,dCenter bonus|cStun|dLong-range barrage
XinZhao hHeal every third hit|cThird hit knockup,dCooldown refund|sSlow,dChallenge mark|mDash,sSlow,dAttack speed|cKnock others away,pBlock damage from outside
Yunara dMagic damage on crit|dAttack speed,dSplash attacks|sSlow,dEmpowered laser|mMove speed,mEmpowered dash|dUpgrade basic abilities
Yuumi hHeal self + attached ally|sSlow,dGuided when attached|mAttach,pUntargetable while attached,hBest friend on-hit heal|pShield self or host,mMove speed,dAttack speed|hHeal allies,dRepeated waves
Zaahen dStacking attack damage,pRevive at full stacks|hHeal self,cKnockup on recast|cPull|mDash,dArea slash|hHeal from damage,dArea strike
Zac hHeal from blobs,pRevive if blobs survive|sSlow,cSlam two targets together|dMax HP damage|mLong leap,cKnockup|cKnockback,sSlow
Zed dLow HP bonus|dPiercing shuriken|mSwap with shadow|sShadow slash slows,dArea slash|pBrief untargetability,mReturn blink,dDelayed burst
Zeri dCharged magic attack|dSeven-round burst|sSlow,dLaser through wall|mDash over terrain,dPiercing shots|mStacking speed,dChain lightning
Ziggs dEmpowered attack|dBouncing bomb|mSelf launch,cKnockback,dTurret execute|sSlow,dMines|dLong-range blast,dCenter bonus
Zilean dGrant ally XP|cDouble bomb stun,dDelayed burst|dReduce Q + E cooldowns|sEnemy slow,mAlly speed|pRevive self or ally
Zoe dEmpowered attack|dRedirect missile,dDistance scaling|mMove speed,dCopy spell|cDrowsy → sleep,dWake-up damage|mBlink + forced return
Zyra dSpawn seeds|dGrow ranged plants|dPlace seeds|cRoot,sMelee plant slow|cDelayed knockup,dEmpower plants`.split('\n')){
 const i=line.indexOf(' ')
 extraEffects[line.slice(0,i)]=line.slice(i+1).split('|').map(group=>group.split(','))
}
