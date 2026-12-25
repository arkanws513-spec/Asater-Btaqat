(function(){
const SKY_MILESTONES=[5,10,15,20,30,40,50];
const TOWER_BOSSES={
5:{name:"حارس بوابة الفجر",cardId:"t05",skill:"guardian",skillName:"حصن النور",style:"radiant",hp:1.75,atk:2,sprite:"foe-star"},
10:{name:"ملك الجمر",cardId:"t07",skill:"flame",skillName:"جحيم التاج",style:"flame",hp:1.8,atk:3,sprite:"foe-night"},
15:{name:"سيدة الصقيع",cardId:"t03",skill:"frost",skillName:"شتاء الصمت",style:"ice",hp:1.9,atk:3,sprite:"foe-time"},
20:{name:"إمبراطور العاصفة",cardId:"t04",skill:"storm",skillName:"مطرقة الرعد",style:"lightning",hp:2,atk:4,sprite:"foe-star"},
30:{name:"سيد الظلال",cardId:"t06",skill:"shadow",skillName:"ابتلاع الظل",style:"illusion",hp:2.1,atk:4,sprite:"foe-void"},
40:{name:"تنين الهاوية",cardId:"t13",skill:"void",skillName:"نَفَس الهاوية",style:"void",hp:2.2,atk:5,sprite:"foe-void"},
50:{name:"إمبراطور التنانين",cardId:"t15",skill:"dragon",skillName:"الانفجار الكوني",style:"beast",hp:2.6,atk:7,sprite:"foe-void"}
};
window.TOWER_BOSSES=TOWER_BOSSES;
const REALM_NAMES=["قلعة الفجر","مملكة الجمر","مملكة الصقيع","الغابة المسحورة","عرش العاصفة","حجاب الظلال","الأعماق الغامضة","الرمال الغارقة","الحرم السماوي","قمة إمبراطور التنانين"];
const TOWER_CARDS=[
{id:"t01",name:"نصل الفجر",icon:"🗡️",role:"هجوم",desc:"هجوم شديد وسرعة عالية.",atk:10,hp:25,max:25},
{id:"t02",name:"درع العرش",icon:"👑",role:"دفاع",desc:"دفاع وصد مرتفعان.",atk:4,hp:42,max:42},
{id:"t03",name:"طيف القمر",icon:"🌘",role:"مراوغة",desc:"مراوغ بشكل استثنائي.",atk:7,hp:22,max:22},
{id:"t04",name:"سهم العاصفة",icon:"🏹",role:"هجوم",desc:"يضرب بقوة مع دقة عالية.",atk:9,hp:24,max:24},
{id:"t05",name:"حارس السماء",icon:"🛡️",role:"دفاع",desc:"يتحمل الضربات الثقيلة.",atk:3,hp:45,max:45},
{id:"t06",name:"روح السراب",icon:"🦋",role:"مراوغة",desc:"يصعب إصابته.",atk:6,hp:23,max:23},
{id:"t07",name:"ملك البرق",icon:"⚡",role:"هجوم",desc:"ضربة انفجارية.",atk:11,hp:20,max:20},
{id:"t08",name:"حصن النجوم",icon:"🏰",role:"دفاع",desc:"أعلى دفاع في بطاقات البرج.",atk:2,hp:48,max:48},
{id:"t09",name:"عين الليل",icon:"🌌",role:"دقة",desc:"توازن بين الهجوم والمراوغة.",atk:8,hp:27,max:27},
{id:"t10",name:"فارس الشهاب",icon:"☄️",role:"هجوم",desc:"هجوم قوي جدًا.",atk:12,hp:19,max:19},
{id:"t11",name:"حارس البوابة العليا",icon:"🚧",role:"دفاع",desc:"صد مرتفع للغاية.",atk:3,hp:46,max:46},
{id:"t12",name:"راقص الريح",icon:"🌬️",role:"مراوغة",desc:"مراوغة أسطورية.",atk:7,hp:21,max:21},
{id:"t13",name:"قاهر العمالقة",icon:"🐉",role:"هجوم",desc:"هجوم هائل مقابل دفاع أقل.",atk:13,hp:18,max:18},
{id:"t14",name:"حارس الأفق",icon:"🌠",role:"دفاع",desc:"توازن دفاعي نادر.",atk:5,hp:40,max:40},
{id:"t15",name:"إمبراطور البرج",icon:"🔱",role:"أسطوري",desc:"بطاقة نادرة من الطابق الأخير.",atk:14,hp:30,max:30}
];
const TOWER_STATS={
t01:{rank:"امتياز البرج",def:8,block:18,dodge:24,special:"نصل الفجر"},
t02:{rank:"امتياز البرج",def:34,block:72,dodge:2,special:"درع العرش"},
t03:{rank:"امتياز البرج",def:8,block:10,dodge:72,special:"طيف القمر"},
t04:{rank:"امتياز البرج",def:10,block:12,dodge:30,special:"سهم العاصفة"},
t05:{rank:"امتياز البرج",def:38,block:66,dodge:3,special:"حارس السماء"},
t06:{rank:"امتياز البرج",def:7,block:9,dodge:78,special:"روح السراب"},
t07:{rank:"امتياز البرج",def:3,block:5,dodge:18,special:"ملك البرق"},
t08:{rank:"امتياز البرج",def:42,block:80,dodge:1,special:"حصن النجوم"},
t09:{rank:"امتياز البرج",def:12,block:18,dodge:36,special:"عين الليل"},
t10:{rank:"امتياز البرج",def:2,block:4,dodge:20,special:"فارس الشهاب"},
t11:{rank:"امتياز البرج",def:40,block:76,dodge:2,special:"حارس البوابة العليا"},
t12:{rank:"امتياز البرج",def:8,block:8,dodge:82,special:"راقص الريح"},
t13:{rank:"امتياز البرج",def:1,block:3,dodge:14,special:"قاهر العمالقة"},
t14:{rank:"امتياز البرج",def:30,block:52,dodge:10,special:"حارس الأفق"},
t15:{rank:"امتياز البرج",def:20,block:28,dodge:26,special:"إمبراطور البرج"}
};
window.TOWER_STATS=TOWER_STATS;window.TOWER_CARDS=TOWER_CARDS;
function ensure(){
 profile.towerFloor=Math.max(1,Math.min(50,Number(profile.towerFloor||1)));
 profile.towerPoints=Math.max(0,Number(profile.towerPoints||0));
 profile.towerOwned=Array.isArray(profile.towerOwned)?[...new Set(profile.towerOwned.filter(id=>TOWER_CARDS.some(c=>c.id===id)))]:[];
 profile.freeStats=profile.freeStats&&typeof profile.freeStats==='object'?profile.freeStats:{atk:0,def:0,block:0,dodge:0};
 ['atk','def','block','dodge'].forEach(k=>{profile.freeStats[k]=Math.max(0,Number(profile.freeStats[k]||0));});
 profile.pvpWins=Number(profile.pvpWins||0);profile.pvpLosses=Number(profile.pvpLosses||0);
 const validIds=new Set([...cardPool.map(c=>c.id),...profile.towerOwned]);
 profile.deckIds=[...new Set((Array.isArray(profile.deckIds)?profile.deckIds:[]).filter(id=>validIds.has(id)))].slice(0,4);
 profile.deckLocked=!!profile.deckLocked&&profile.deckIds.length===4;
}
function hasFixedDeck(){ensure();return profile.deckLocked&&profile.deckIds.length===4}
function cardById(id){return TOWER_CARDS.find(c=>c.id===id)||cardPool.find(c=>c.id===id)}
function towerCard(id){const c=cardById(id);return c?freshCard(c):null}
function renderTower(){
 ensure();const f=profile.towerFloor,owned=profile.towerOwned;
 const realmIndex=Math.min(9,Math.floor((f-1)/5)),realmName=REALM_NAMES[realmIndex];
 const towerScreen=document.getElementById("towerScreen");if(towerScreen)towerScreen.dataset.realm=String(realmIndex+1).padStart(2,"0");
 const deck=(profile.deckIds||[]).filter(id=>cardById(id)).slice(0,4);
 profile.deckIds=deck;
 const current=profile.deckIds.map(id=>cardById(id)).filter(Boolean);
 const floorInRealm=((f-1)%5)+1,progress=((f-1)/50)*100,boss=TOWER_BOSSES[f];
 const realms=REALM_NAMES.map((name,i)=>{
  const status=i<realmIndex?"cleared":i===realmIndex?"current":"locked";
  const floorStart=i*5+1,floorEnd=floorStart+4;
  const marker=status==="cleared"?"✓":status==="current"?"✦":"🔒";
  return '<article class="towerRealmNode '+status+'" data-realm="'+String(i+1).padStart(2,"0")+'"><div class="realmNodeTop"><span>'+marker+'</span><small>العالم '+String(i+1).padStart(2,"0")+'</small></div><b>'+name+'</b><small>الطوابق '+floorStart+'–'+floorEnd+'</small><div class="realmNodeTrack"><i style="width:'+(status==="cleared"?100:status==="current"?(floorInRealm/5)*100:0)+'%"></i></div></article>';
 }).join("");
 const rewards=SKY_MILESTONES.map(n=>'<span class="towerRewardMark '+(f>n?"claimed":f===n?"ready":"")+'">'+(f>n?"✓":"✦")+' الطابق '+n+'</span>').join("");
 document.getElementById('towerContent').innerHTML=
 '<div class="towerHero"><div class="towerHeroKicker">THE CELESTIAL ASCENSION · 50 FLOORS</div><h2>برج السماء — '+realmName+'</h2><p>عشرة عوالم، خمسون طابقًا، وخصوم تزداد قوتهم كلما صعدت. اصعد من ممالك الفجر حتى عرش إمبراطور التنانين.</p>'+
 '<div class="towerStats"><div class="towerStat"><span>تقدم الرحلة</span><b>'+f+'/50</b></div><div class="towerStat"><span>النقاط الحرة</span><b>'+profile.towerPoints+'</b></div><div class="towerStat"><span>بطاقات الامتياز</span><b>'+owned.length+'/15</b></div></div><div class="towerOverallTrack"><i style="width:'+progress+'%"></i></div></div>'+
 '<section class="towerCurrentMission"><div class="missionEyebrow">CURRENT CHALLENGE · '+realmName+'</div><div class="missionMain"><div><small>مهمتك التالية</small><h3>الطابق '+f+' <span>/ 50</span></h3><p>المرحلة '+floorInRealm+' من 5 · قوة الخصم التقديرية '+Math.round(100*towerPowerMultiplier(f))+'%'+(boss?' · مواجهة زعيم':'')+'</p></div><button class="towerBtn towerEnterBtn" onclick="startTower()">ابدأ الصعود <span>⚔</span></button></div><div class="missionReward">✦ مكافأة الفوز: نقطتان حرتان'+(SKY_MILESTONES.includes(f)?" + اختيار بطاقة امتياز":"")+'</div></section>'+
 '<section class="towerQuickActions"><button onclick="openDeckBuilder()">🃏 التشكيلة</button><button onclick="openStatsUpgrade()">✦ تطوير الصفات</button><button onclick="openOwnedCards()">🏆 بطاقاتي</button></section>'+'<section class="towerMapSection"><div class="towerSectionTitle"><div><small>THE TEN REALMS</small><h3>خريطة الصعود</h3></div><span>العالم '+(realmIndex+1)+' من 10</span></div><div class="towerRealmMap">'+realms+'</div></section>'+
 '<section class="towerRewardsSection"><div class="towerSectionTitle"><div><small>RELIC REWARDS</small><h3>محطات المكافآت</h3></div><span>'+owned.length+' بطاقة مكتسبة</span></div><div class="towerRewardRail">'+rewards+'</div></section>'+
 '<section class="towerManagement"><div class="towerSectionTitle"><div><small>HERO PREPARATION</small><h3>استعد للصعود</h3></div></div>'+
 '<div class="towerFloor"><div><b>🃏 تشكيلتك الحالية</b><span>'+(window.escapeGameHTML?window.escapeGameHTML(profile.mainHero?.name||'بطلي'):String(profile.mainHero?.name||'بطلي'))+' · '+(current.length?current.map(c=>c.name).join(' · '):'لم تثبّت بطاقات الدعم بعد')+'</span></div><button class="towerBtn" onclick="openDeckBuilder()">'+(hasFixedDeck()?'عرض التشكيلة':'اختيار التشكيلة')+'</button></div>'+
 '<div class="towerFloor"><div><b>📈 تطوير صفاتك</b><span>نقاطك تضاف إلى بطاقات فريقك</span></div><button class="towerBtn" onclick="openStatsUpgrade()">تطوير</button></div>'+
 '<div class="towerFloor"><div><b>🏆 بطاقات الامتياز</b><span>'+owned.length+' / 15 بطاقة مكتسبة</span></div><button class="towerBtn" onclick="openOwnedCards()">عرض</button></div></section>';
}
function openDeckBuilder(){
 ensure();
 const pool=[...cardPool,...TOWER_CARDS].filter((c,i,a)=>a.findIndex(x=>x.id===c.id)===i);
 const current=[...new Set(profile.deckIds||[])].slice(0,4);profile.deckIds=current;
 const heroProgress=rpgProgressInfo("main-hero");
 const locked=hasFixedDeck();
 const lockNote=locked?'<div class="quest deckFixedNotice"><b>🔒 التشكيلة مثبتة</b><span>هذه البطاقات الأربع ترافق بطلك في كل معركة. ستضاف لاحقًا أنظمة تطوير البطاقات والمهارات والمعدات والكنوز والأحجار دون تغيير تشكيلتك.</span></div>':'<div class="quest"><b>اختيارك الأول سيبقى ثابتًا.</b><span>اختر أربع بطاقات دعم لبطلك الرئيسي، ثم ثبّت التشكيلة. سترافقك في كل أنماط اللعب.</span></div>';
 openPanel('🃏 بطلك الرئيسي + 4 بطاقات دعم',lockNote+'<div class="quest"><b>بطلك الرئيسي ثابت ولا يمكن استبداله.</b><span>المستوى '+heroProgress.level+' · الصحة '+heroProgress.health+' · الهجوم '+(5+heroProgress.attackBonus)+' · الدفاع '+(8+heroProgress.defenseBonus)+' · قوة المهارة '+Math.round(heroProgress.skillPower*100)+'% · الخبرة '+heroProgress.next+' / '+heroProgress.needed+'</span><div class="questBar"><i style="width:'+(heroProgress.next/heroProgress.needed*100)+'%"></i></div></div><div class="quest"><label for="mainHeroName">اسم البطل الرئيسي</label><input id="mainHeroName" maxlength="24" value="'+escapeGameHTML(profile.mainHero?.name||'بطلي')+'"><button class="towerBtn" onclick="saveMainHeroName()">حفظ الاسم</button></div><div class="deckFixedSlots"><span>بطلك الرئيسي</span>'+Array.from({length:4},(_,i)=>'<span class="'+(current[i]?'filled':'empty')+'">'+(current[i]?escapeGameHTML(cardById(current[i])?.name||'بطاقة الدعم'):'اختيار '+(i+1))+'</span>').join('')+'</div><div class="towerCards">'+pool.map(c=>{
   const on=current.includes(c.id);
   const special=TOWER_CARDS.some(x=>x.id===c.id);
   return '<button type="button" class="towerCard '+c.id+' pickChoice '+(on?'selected ':'')+(locked?'fixed ':'')+'" '+(locked?'disabled':'onclick="toggleDeckCard(\''+c.id+'\')"')+' aria-pressed="'+on+'"><div class="tcIcon"><img class="towerPortrait" src="assets/cards/'+c.id+'.webp" alt="'+c.name+'" loading="lazy" onerror="this.hidden=true"><span style="display:none">'+c.icon+'</span></div><b>'+c.name+'</b><small>'+(special?'🏯 امتياز':'أساسية')+' · ⚔️ '+c.atk+(on?' · ✓ مثبتة':'')+'</small></button>';
 }).join('')+'</div>'+(!locked?'<button class="towerBtn deckConfirm" style="margin-top:10px" onclick="saveDeckBuilder()">🔒 تثبيت التشكيلة المختارة</button>':'<button class="towerBtn" style="margin-top:10px" onclick="closePanel()">تم</button>'));
}
function saveMainHeroName(){const input=document.getElementById("mainHeroName"),name=String(input?.value||"").replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,24);if(!name){msg("اكتب اسمًا للبطل الرئيسي.");return;}profile.mainHero={...profile.mainHero,name};saveProfile();openDeckBuilder();msg("تم حفظ اسم البطل الرئيسي.");}
function toggleDeckCard(id){
 ensure();
 if(profile.deckLocked){msg('تشكيلتك مثبتة وستبقى مع بطلك في كل المعارك.');return}
 const current=profile.deckIds||[];
 if(current.includes(id)){profile.deckIds=current.filter(x=>x!==id);openDeckBuilder();return}
 if(!profile.towerOwned.includes(id)&&TOWER_CARDS.some(x=>x.id===id)){msg('هذه بطاقة امتياز لم تحصل عليها بعد.');return}
 if(current.length>=4){msg('اكتملت الأبطال الأربعة — أزل بطاقة أولًا.');return}
 profile.deckIds=[...current,id];openDeckBuilder();
}
function saveDeckBuilder(){
 ensure();
 if(profile.deckLocked){closePanel();return}
 if((profile.deckIds||[]).length!==4){msg('اختر أربعة أبطال بجانب بطلك الرئيسي.');return}
 profile.deckLocked=true;
 saveProfile();renderTower();closePanel();
 const start=document.getElementById('startGame');
 if(start)start.textContent='⚔️ ابدأ المباراة — تشكيلتك جاهزة';
 const hint=document.getElementById('collectionCount');
 if(hint)hint.textContent='تشكيلتك جاهزة · البطل الرئيسي + 4 أبطال';
}
function openStatsUpgrade(){
 ensure();openPanel('تطوير صفاتك الشخصية','<div class="quest"><b>النقاط الحرة: '+profile.towerPoints+'</b><span>كل نقطة = +1 في الصفة التي تختارها، وتنتقل تلقائيًا إلى كل بطاقة في المعركة.</span></div><div class="freePointGrid">'+
 [['atk','⚔️ القوة'],['def','🛡️ الدفاع'],['block','⛨ الصد'],['dodge','💨 المراوغة']].map(x=>'<button class="pointBtn" onclick="spendTowerPoint(\''+x[0]+'\')"><b>'+x[1]+'</b><span>المستوى الحالي: '+profile.freeStats[x[0]]+'</span></button>').join('')+'</div>');
}
function spendTowerPoint(k){ensure();if(profile.towerPoints<1){msg('لا توجد نقاط حرة.');return}profile.towerPoints--;profile.freeStats[k]++;saveProfile();openStatsUpgrade();renderTower();}
function openOwnedCards(){
 ensure();openPanel('بطاقات امتياز البرج',ownedHtml());
}
function ownedHtml(){
 if(!profile.towerOwned.length)return '<div class="small">لم تحصل على بطاقة من البرج بعد.</div>';
 return '<div class="towerCards">'+profile.towerOwned.map(id=>{const c=cardById(id);return '<div class="towerCard '+c.id+'"><div class="tcIcon"><img class="towerPortrait" src="assets/cards/'+c.id+'.webp" alt="'+c.name+'" loading="lazy" onerror="this.hidden=true"><span style="display:none">'+c.icon+'</span></div><b>'+c.name+'</b><small>'+c.role+' · ⚔️ '+c.atk+'</small></div>'}).join('')+'</div><div class="small" style="margin-top:10px">يمكنك استبدال بطاقتين من تشكيلتك الأساسية ببطاقتين من هذه المجموعة.</div>';
}
function chooseTowerReward(){
 const available=TOWER_CARDS.filter(c=>!profile.towerOwned.includes(c.id));
 const choices=shuffle(available).slice(0,15);
 openPanel('🎴 اختر بطاقة واحدة','<div class="quest"><b>اختيار عشوائي من 15 بطاقة مقلوبة</b><span>اختر بطاقة واحدة فقط. هذه البطاقة تصبح ملكك ولن تظهر عشوائيًا في المعارك.</span></div><div class="towerCards">'+choices.map((c,i)=>'<button class="towerCard back pickChoice" onclick="claimTowerCard(\''+c.id+'\')"><div class="tcIcon">❔</div><b>بطاقة '+(i+1)+'</b><small>مخفية</small></button>').join('')+'</div>');
}
function claimTowerCard(id){
 ensure();
 if(!TOWER_CARDS.some(c=>c.id===id)||profile.towerOwned.includes(id)){openPanel('ℹ️ البطاقة غير متاحة','<div class="small">هذه البطاقة حصلت عليها بالفعل أو لم تعد متاحة للاختيار.</div>');return;}
 profile.towerOwned.push(id);saveProfile();const c=cardById(id);
 openPanel('🏆 تم الحصول على بطاقة','<div class="towerCard '+c.id+'" style="max-width:160px;margin:auto"><div class="tcIcon"><img class="towerPortrait" src="assets/cards/'+c.id+'.webp" alt="'+c.name+'" onerror="this.hidden=true"><span style="display:none">'+c.icon+'</span></div><b>'+c.name+'</b><small>'+c.role+' · ⚔️ '+c.atk+'</small></div><p class="small">أصبحت هذه البطاقة ملكك ويمكنك استخدامها بدل أي بطاقة من تشكيلتك الأساسية.</p>');
 renderTower();
}
function startTower(){
 ensure();if(!hasFixedDeck()){openDeckBuilder();msg('اختر أربع بطاقات دعم وثبّت تشكيلتك قبل دخول البرج.');return}const floor=profile.towerFloor;
 const boss=TOWER_BOSSES[floor]||null;
 state={player:getBattleDeck(),enemy:buildTowerEnemy(floor),energy:3,round:1,combo:0,selected:null,target:null,over:false,turn:'player',usedIds:[],bossName:boss?.name||null,boss};
 battleNumber=1;matchPlayerWins=0;matchEnemyWins=0;matchOver=false;battleEnding=false;
 state.mode='tower';state.towerFloor=floor;state.player.forEach(u=>{u.evolutionLevel=cardProgressInfo(u.id).level;});
 showScreen('battleScreen');render();msg(boss?'⚔️ زعيم الطابق '+floor+': '+boss.name+' — احذر مهارته الخاصة: '+boss.skillName:'برج السماء — '+REALM_NAMES[Math.min(9,Math.floor((floor-1)/5))]+' — الطابق '+floor+'. خصم هذا الطابق أقوى من السابق.');
}
function getBattleDeck(){
 ensure();
 if(!hasFixedDeck()){return []}
 const validIds=new Set([...cardPool.map(x=>x.id),...profile.towerOwned]);
 const saved=(Array.isArray(profile.deckIds)?profile.deckIds:[]).filter(id=>validIds.has(id));
 const ids=[...new Set(saved)].slice(0,4);
 if(ids.length!==4){profile.deckLocked=false;profile.deckIds=ids;return []}
 profile.deckIds=ids;
 return [freshMainHero(),...ids.map(id=>cardById(id)).filter(Boolean).map(freshRpgUnit)];
}
function towerPowerMultiplier(f){
 const floor=Math.max(1,Math.min(50,Math.floor(Number(f)||1)));
 return 1+(floor-1)*0.08;
}
function buildTowerEnemy(f){
 const boss=TOWER_BOSSES[f]||null;
 const base=boss?[cardById(boss.cardId),...shuffle(TOWER_CARDS.filter(x=>x.id!==boss.cardId)).slice(0,4)]:shuffle(cardPool).slice(0,5);
 const powerMultiplier=towerPowerMultiplier(f);
 return base.map((x,index)=>{const c=freshCard(x),isBoss=!!boss&&index===0,bossHealthBonus=isBoss?Math.max(0,boss.hp-1):0;c.max=Math.round(x.max*(powerMultiplier+bossHealthBonus));c.hp=c.max;c.atk=Math.round(x.atk*powerMultiplier+(isBoss?boss.atk:0));c.rpgLevel=f;c.skillPower=powerMultiplier;c.towerPowerMultiplier=powerMultiplier;c._towerBonus=0;if(isBoss){c.isBoss=true;c.bossTitle=boss.name;c.bossSkill=boss.skill;c.bossSkillName=boss.skillName;c.bossSkillStyle=boss.style;c.bossSprite=boss.sprite;c.bossSkillRound=0;}return c});
}
function nextTowerFloor(){
 const won=state&&alive(state.player).length>0&&alive(state.enemy).length===0;
 if(!won)return;
 if(profile.towerFloor<50){profile.towerFloor++;profile.towerPoints+=2;saveProfile();if(SKY_MILESTONES.includes(profile.towerFloor-1)){}}
 if(SKY_MILESTONES.includes(profile.towerFloor-1))chooseTowerReward();
 else {renderTower();showScreen('towerScreen');}
}
function enterTower(){ensure();renderTower();if(window.playTowerIntro){window.playTowerIntro();return;}showScreen('towerScreen')}
function enterPvp(){showScreen('pvpScreen');renderPvp()}
const BOT_FIRST_NAMES=["رعد","ليث","سيف","آسر","يزن","فارس","قيس","شاهين","نادر","مالك","جاسر","برق","آدم","كاسر","سادن","هاشم","نور","عاصف","تميم","زيد"];
const BOT_EPITHETS=["الأسطوري","حارس الظلال","قاهر التنانين","سيد البرق","فارس الفجر","عين الصقر","ملك الرماد","سيف القمر","حامي العرش","صائد النجوم"];
function makeRandomArenaBotHero(){const first=BOT_FIRST_NAMES[Math.floor(Math.random()*BOT_FIRST_NAMES.length)],epithet=BOT_EPITHETS[Math.floor(Math.random()*BOT_EPITHETS.length)];return freshBotMainHero(first+" "+epithet,1);}
const BOT_STYLES=[
 {id:"aggressive",name:"هجومي",icon:"⚔️"},
 {id:"tactical",name:"تكتيكي",icon:"🧠"},
 {id:"defensive",name:"دفاعي",icon:"🛡️"},
 {id:"balanced",name:"متوازن",icon:"⚖️"},
 {id:"chaotic",name:"مفاجآت",icon:"🎭"}
];
const VIRTUAL_PLAYERS=Array.from({length:200},(_,i)=>{
 const n=i+1,style=BOT_STYLES[i%BOT_STYLES.length];
 const deckIds=Array.from({length:4},(_,j)=>cardPool[(i*7+j*11)%cardPool.length].id);
 const level=1+((i*13+Math.floor(i/7)*3)%50);
 return {id:"ai-"+String(n).padStart(3,"0"),number:n,name:BOT_FIRST_NAMES[Math.floor(i/10)]+" "+BOT_EPITHETS[i%10],level,rating:650+((i*97)%1850),style:style.id,styleName:style.name,styleIcon:style.icon,wins:Math.floor(level*1.7+(i%9)),deckIds};
});
let virtualBotPage=1;
function renderPvp(){
 document.getElementById('pvpContent').innerHTML=
 '<div class="pvpBox"><h2>🤖 تحدي 200 لاعب افتراضي</h2><p>اختر خصمًا يتحكم به الذكاء الاصطناعي داخل اللعبة. لكل لاعب مستوى وتقييم وأسلوب لعب وتشكيلة مختلفة. هؤلاء خصوم افتراضيون وليسوا لاعبين حقيقيين.</p><div class="virtualBotSummary"><b>200</b><span>خصم جاهز للتحدي</span><b>5</b><span>أساليب لعب</span></div><div id="virtualBotList"></div></div>'+
 '<div class="pvpBox realPvpBox"><h2>🌐 قتال ضد لاعب حقيقي</h2><p>ميزة المطابقة موجودة كبنية أولية، لكن مزامنة الأدوار والهجمات بين الجهازين لم تكتمل بعد. نُبقيها مغلقة مؤقتًا حتى لا نعرض معركة محلية على أنها مواجهة مباشرة.</p><div class="pvpStatus" id="pvpStatus">🚧 قيد التطوير — القتال المتزامن غير متاح حاليًا.</div><button class="pvpBtn" type="button" disabled>المعارك المباشرة قيد التطوير</button></div>';
 renderVirtualBots(1);
}
function renderVirtualBots(page){
 virtualBotPage=Math.max(1,Math.min(20,Number(page)||1));
 const list=document.getElementById("virtualBotList");if(!list)return;
 const start=(virtualBotPage-1)*10,rows=VIRTUAL_PLAYERS.slice(start,start+10);
 list.innerHTML='<div class="virtualBotRows">'+rows.map(bot=>
 '<div class="virtualBotRow"><div class="virtualBotAvatar">'+bot.styleIcon+'</div><div class="virtualBotInfo"><b>'+bot.name+'</b><span>المستوى '+virtualBotLevel(bot)+' · تقييم '+bot.rating+' · '+bot.styleName+'</span></div><button class="challengeBotBtn" onclick="challengeVirtualBot(\''+bot.id+'\')">تحدَّ</button></div>'
 ).join('')+'</div><div class="virtualBotPages"><button class="pvpBtn secondary" '+(virtualBotPage===1?'disabled':'')+' onclick="renderVirtualBots('+Math.max(1,virtualBotPage-1)+')">‹ السابق</button><span>صفحة '+virtualBotPage+' من 20</span><button class="pvpBtn secondary" '+(virtualBotPage===20?'disabled':'')+' onclick="renderVirtualBots('+Math.min(20,virtualBotPage+1)+')">التالي ›</button></div>';
}
function playerTeamLevel(){const team=getBattleDeck();return team.length?team.reduce((sum,unit)=>sum+(Number(unit.rpgLevel)||1),0)/team.length:1;}
function virtualBotLevel(bot){const average=playerTeamLevel(),min=Math.max(1,Math.ceil(average-1)),max=Math.max(min,Math.floor(average+1)),span=max-min+1;return min+((Math.max(1,Number(bot.number)||1)-1)%span);}
function makeVirtualBattleDecks(bot){
 const player=getBattleDeck(),level=Math.max(1,Number(bot.level)||1);
 const enemy=[freshBotMainHero(bot.name,level),...bot.deckIds.slice(0,4).map(id=>freshBotRpgUnit(cardPool.find(c=>c.id===id)||cardPool[0],level))];
 return {player,enemy};
}
function challengeVirtualBot(id){
 if(!hasFixedDeck()){openDeckBuilder();msg('ثبّت تشكيلتك قبل تحدي الخصوم.');return}
 const source=VIRTUAL_PLAYERS.find(x=>x.id===id);if(!source)return;const bot={...source,level:virtualBotLevel(source)};
 state={player:[],enemy:[],energy:3,round:1,combo:0,selected:null,target:null,over:false,turn:"player",usedIds:[],mode:"bot",bot};
 matchPlayerWins=0;matchEnemyWins=0;battleNumber=0;matchOver=false;battleEnding=false;
 showScreen("battleScreen");startMatch("bot");
 msg("بدأت مواجهة "+bot.name+" — المستوى "+bot.level+" · "+bot.styleName+".");
}
function botCombatStats(unit){
 const p=window.getCardBattleProfile?window.getCardBattleProfile(unit.id):null;
 return p||{def:8,block:10,dodge:10};
}
function botSupportValue(unit){
 const id=unit.id;
 if(["c03","c09","c16","c24"].includes(id))return 5;
 if(["c18","c25","c08"].includes(id))return 4;
 if(["c10","c13","c20","c29"].includes(id))return 3;
 if(["c07","c28"].includes(id))return 2;
 return 0;
}
function botSkillUtility(unit,allies,targets,memory){
 const id=unit.id,aliveAllies=(allies||[]).filter(x=>x&&x.hp>0);
 if(!aliveAllies.length)return 0;
 const weakest=aliveAllies.slice().sort((a,b)=>(a.hp/Math.max(1,a.max))-(b.hp/Math.max(1,b.max)))[0];
 const missing=ally=>Math.max(0,ally.max-ally.hp);
 const focusReceived=memory&&memory.focusReceived||{};
 const focusedWounded=aliveAllies.slice().sort((a,b)=>((a.hp/Math.max(1,a.max))-(focusReceived[a.id]||0)*.08)-((b.hp/Math.max(1,b.max))-(focusReceived[b.id]||0)*.08))[0]||weakest;
 const unsupplied=aliveAllies.filter(x=>(x.shield||0)<3);
 if(id==="c03")return Math.min(2,missing(unit))*1.5;
 if(id==="c16")return Math.min(4,missing(unit))*1.5;
 if(id==="c09")return Math.min(5,missing(focusedWounded))*1.65+Math.min(4,focusReceived[focusedWounded.id]||0)*.8;
 if(id==="c24")return Math.min(7,missing(focusedWounded))*1.7+Math.min(5,focusReceived[focusedWounded.id]||0);
 if(id==="c07")return Math.max(0,4-(unit.shield||0))*1.1;
 if(id==="c11"||id==="c28")return unsupplied.length?Math.min(id==="c11"?3:5,Math.max(0,focusedWounded.max-focusedWounded.hp))*0.55+2+Math.min(4,focusReceived[focusedWounded.id]||0)*.7:0;
 if(id==="c15")return unit.hp<=unit.max*.4?Math.max(0,6-(unit.shield||0))*1.2:0;
 if(id==="c08")return (targets||[]).some(x=>x.hp>0&&x.id!=="c17"&&!x.skip)?8:0;
 if(id==="c18"||id==="c25")return (targets||[]).some(x=>x.hp>0&&x.id!=="c17"&&!(x.atkDebuff>=(id==="c18"?2:3)))?6:0;
 if(id==="c29")return (targets||[]).some(x=>x.hp>0&&x.id!=="c17"&&!x.skip)?2:0;
 if(id==="c14")return 3;
 return 0;
}
function estimateBotDamage(attacker,target,targets,allies=[]){
 const livingTargets=(targets||[]).filter(x=>x&&x.hp>0);
 const livingAllies=(allies||[]).filter(x=>x&&x.hp>0);
 let raw=Math.max(0,Number(attacker.atk||0)-Number(attacker.atkDebuff||0));
 const ultimateReady=Number(attacker.ultimateCharge||0)>=100&&!attacker.ultimateUsed;
 if(ultimateReady)raw=Math.round(raw*1.7)+4;
 if(attacker.id==="c06"&&livingTargets.length===1)raw+=2;
 if(attacker.id==="c12")raw+=4;
 if(attacker.id==="c19"&&livingAllies.some(x=>x.hp<x.max*.55))raw+=4;
 if(attacker.id==="c23"&&livingTargets.length&&target.hp<=Math.min(...livingTargets.map(x=>x.hp)))raw+=3;
 if(attacker.id==="c26")raw+=6;
 if(attacker.id==="c30")raw+=Math.max(0,5-livingAllies.length)*2;
 if(ultimateReady&&["c02","c19","c26"].includes(attacker.id))raw+=5;
 if(ultimateReady&&["c06","c12"].includes(attacker.id))raw+=4;
 const defense=botCombatStats(target),armorPen=Math.max(0,(Number(attacker.atk||0)-7)*3);
 const effectiveDef=Math.max(0,Number(defense.def||0)-armorPen);
 let hit=Math.max(1,Math.round(raw*(100/(100+effectiveDef))));
 const dodge=Math.max(5,Number(defense.dodge||10)-Math.max(0,Number(attacker.atk||0)-5)*2);
 const block=Math.max(0,Math.min(95,Number(defense.block||0)));
 hit*=1-dodge/100;
 hit*=1-block*.0065;
 if(["c02","c12","c26"].includes(attacker.id))hit*=1.22;
 if(target.id==="c01"&&!target.duelUsed)hit*=.75;
 if(target.id==="c04"&&!target.duelUsed)hit*=.5;
 if(target.id==="c22"&&!target.duelUsed)hit*=.7;
 hit=Math.max(0,hit-Math.max(0,Number(target.shield||0)));
 return hit;
}
function observeBotBattle(state){
 if(!state||!state.bot)return null;
 const memory=state.botMemory||(state.botMemory={playerAttackers:{},focusReceived:{},observations:0,lastObserved:""});
 const attack=state.lastAttack;
 if(attack&&attack.side==="player"){
  const signature=[state.matchBattleNumber||0,state.round,attack.attacker,attack.target,attack.damage,attack.type].join(":");
  if(memory.lastObserved!==signature){
   memory.playerAttackers[attack.attacker]=(memory.playerAttackers[attack.attacker]||0)+1;
   memory.focusReceived[attack.target]=(memory.focusReceived[attack.target]||0)+1;
   memory.observations++;
   memory.lastObserved=signature;
  }
 }
 return memory;
}
function chooseVirtualBotAction(foes,attackers,bot,battleState){
 const style=bot?.style||"balanced";
 const ready=(Array.isArray(foes)?foes:[]).filter(x=>x&&x.hp>0);
 const living=(Array.isArray(attackers)?attackers:[]).filter(x=>x&&x.hp>0);
 const botTeam=(battleState&&Array.isArray(battleState.enemy)?battleState.enemy:ready).filter(x=>x&&x.hp>0);
 const memory=observeBotBattle(battleState)||{};
 if(!ready.length||!living.length)return {enemy:null,target:null};
 const weights={
  aggressive:{damage:2.05,kill:72,threat:.24,weak:18,support:2,survival:2},
  tactical:{damage:1.65,kill:96,threat:.72,weak:10,support:5,survival:2},
  defensive:{damage:1.25,kill:62,threat:1.05,weak:8,support:3,survival:5},
  balanced:{damage:1.7,kill:76,threat:.52,weak:12,support:3,survival:3},
  chaotic:{damage:1.35,kill:50,threat:.25,weak:8,support:1.5,survival:2}
 }[style]||{damage:1.7,kill:76,threat:.52,weak:12,support:3,survival:3};
 let best=null;
 for(const enemy of ready){
  for(const target of living){
   const damage=estimateBotDamage(enemy,target,living,botTeam);
   const hp=Math.max(1,Number(target.hp||1)),max=Math.max(hp,Number(target.max||hp));
   const kill=damage>=hp?1:0;
   const threat=Math.max(0,Number(target.atk||0))+botSupportValue(target)*1.5;
   const weak=1-hp/max;
   const survival=Math.max(0,Number(enemy.hp||0)/Math.max(1,Number(enemy.max||enemy.hp||1)));
   const attackerSkill=botSkillUtility(enemy,botTeam,living,memory);
   const playerFocus=memory.playerAttackers&&memory.playerAttackers[target.id]||0;
   const targetFocus=memory.focusReceived&&memory.focusReceived[target.id]||0;
   const support=botSupportValue(target);
   const adaptiveFocus=kill?0:Math.min(120,playerFocus*60)+Math.min(8,targetFocus*1.5);
   const repeatPenalty=memory.lastBotTarget===target.id?2:0;
   // Distinct doctrine bonuses keep the five virtual opponents from feeling interchangeable.
   let doctrine=0;
   if(style==="aggressive")doctrine=weak*30+kill*18+Math.max(0,Number(enemy.atk||0))*.35-support*4;
   else if(style==="tactical")doctrine=kill*34+support*5+threat*.35+attackerSkill*.25;
   else if(style==="defensive")doctrine=threat*1.8+(hp/max<.45?18:0)+survival*8;
   else if(style==="balanced")doctrine=kill*18+threat*.4+support*2+attackerSkill*.15;
   let score=damage*weights.damage+kill*weights.kill+threat*weights.threat+weak*weights.weak+support*weights.support+survival*weights.survival+attackerSkill+adaptiveFocus-repeatPenalty+doctrine;
   if(style==="chaotic")score+=Math.random()*18;
   if(!best||score>best.score)best={enemy,target,score};
  }
 }
 if(best&&memory)memory.lastBotTarget=best.target.id;
 return best?{enemy:best.enemy,target:best.target}:{enemy:ready[0],target:living[0]};

}
window.makeVirtualBattleDecks=makeVirtualBattleDecks;
window.chooseVirtualBotAction=chooseVirtualBotAction;
window.botSkillUtility=botSkillUtility;
window.observeBotBattle=observeBotBattle;
window.renderVirtualBots=renderVirtualBots;
window.challengeVirtualBot=challengeVirtualBot;
async function startPvpQueue(){
 if(!hasFixedDeck()){openDeckBuilder();return}
 const el=document.getElementById('pvpStatus');if(!cloudUser){el.textContent='سجّل الدخول بحساب Google أولًا حتى يمكن مطابقتك مع لاعب حقيقي.';return}
 el.textContent='جاري البحث عن خصم...';
 const me=cloudUser.id;
 const {data:matches,error:lookupError}=await supabaseClient.rpc('card_legends_claim_waiting_match',{p_guest_deck:getBattleDeck().map(x=>x.id)});
 if(lookupError){el.textContent='تعذر البحث عن خصم. تحقق من اتصالك ثم حاول مرة أخرى.';console.error(lookupError);return}
 const wait=Array.isArray(matches)?matches[0]:matches;
 if(wait){el.textContent='تم العثور على خصم! جهّز تشكيلتك.';launchPvp(wait.id,'guest',wait);return;}
 const {data,error}=await supabaseClient.from('card_legends_pvp').insert({host_id:me,status:'waiting',host_deck:getBattleDeck().map(x=>x.id)}).select().single();
 if(error){el.textContent='تعذر بدء البحث. تأكد من تسجيل الدخول ثم حاول مرة أخرى.';console.error(error);return}
 el.textContent='أنت في قائمة الانتظار...';
 const ch=supabaseClient.channel('pvp-'+data.id).on('postgres_changes',{event:'UPDATE',schema:'public',table:'card_legends_pvp',filter:'id=eq.'+data.id},payload=>{
   if(payload.new.status==='matched'&&payload.new.guest_id===me){launchPvp(data.id,'host',payload.new)}
 }).subscribe();
 window._pvpChannel=ch;
}
function launchPvp(id,side,row){
 if(window._pvpChannel)supabaseClient.removeChannel(window._pvpChannel);
 const enemyIds=side==='host'?(row.guest_deck||[]):(row.host_deck||[]);
 const enemy=enemyIds.map(id=>{if(id==='main-hero')return freshBotMainHero('بطل الخصم',1);const base=cardPool.find(c=>c.id===id)||TOWER_CARDS.find(c=>c.id===id);return base?freshBotRpgUnit(base,1):null;}).filter(Boolean);
 state={player:getBattleDeck(),enemy:enemy.length?enemy:shuffle(cardPool).slice(0,5).map(freshCard),energy:3,round:1,combo:0,selected:null,target:null,over:false,turn:'player',usedIds:[],mode:'pvp'};
 showScreen('battleScreen');render();msg('تمت مطابقتك مع لاعب حقيقي. تبدأ المواجهة الآن.');
}
window.openDeckBuilder=openDeckBuilder;window.toggleDeckCard=toggleDeckCard;window.saveDeckBuilder=saveDeckBuilder;window.saveMainHeroName=saveMainHeroName;window.enterTower=enterTower;window.enterPvp=enterPvp;window.startTower=startTower;window.spendTowerPoint=spendTowerPoint;window.openStatsUpgrade=openStatsUpgrade;window.openOwnedCards=openOwnedCards;window.claimTowerCard=claimTowerCard;window.nextTowerFloor=nextTowerFloor;
window.startPvpQueue=startPvpQueue;window.renderPvp=renderPvp;window.chooseTowerReward=chooseTowerReward;window.renderTower=renderTower;window.renderVirtualBots=renderVirtualBots;window.challengeVirtualBot=challengeVirtualBot;window.makeRandomArenaBotHero=makeRandomArenaBotHero;window.getBattleDeck=getBattleDeck;
document.getElementById('openTower').onclick=enterTower;
document.getElementById('openPvp').onclick=enterPvp;
ensure();
})();
