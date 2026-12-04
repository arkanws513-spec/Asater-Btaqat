(function(){
const ULTIMATE_NAMES={
c01:"حصن الشروق",c02:"اللهب الأزرق",c03:"نبض الحياة",c04:"انعكاس الظلال",c05:"زلزال الجبل",
c06:"برق النهاية",c07:"قبة الكريستال",c08:"إعصار الصمت",c09:"شمس الشفاء",c10:"وعي الرمال",
c11:"جذور الخلود",c12:"صاعقة الرعد",c13:"مدّ القمر",c14:"كتاب القدر",c15:"بوابة الحصن",
c16:"زهرة الفجر",c17:"نجم الشمال",c18:"مطر السماء",c19:"وهج الشمس",c20:"مقامرة القدر",
c21:"عملاق السحاب",c22:"سراب الليل",c23:"عين الصياد",c24:"نهر الخلود",c25:"شتاء الأبد",
c26:"انفجار النجوم",c27:"جناح الفراشة",c28:"شجرة الحكمة",c29:"ثقب الزمن",c30:"قلب المجرة"
};
const R={
c01:{rank:"نادر",def:14,block:42,dodge:6,special:"درع الفجر: صد إضافي في أول ضربة"},
c02:{rank:"قوي جدًا",def:5,block:8,dodge:4,special:"لهيب أزرق: فرصة ضربة حرجة"},
c03:{rank:"عادي",def:10,block:12,dodge:12,special:"استعادة: يستعيد جزءًا من صحته"},
c04:{rank:"مراوغ",def:8,block:10,dodge:48,special:"مرآة الليل: أول ضربة قد تنعكس"},
c05:{rank:"دفاع أسطوري",def:28,block:62,dodge:3,special:"قلب الجبل: صد هائل"},
c06:{rank:"قوي",def:6,block:8,dodge:30,special:"برق خاطف: ضرر أعلى عند بقاء هدف واحد"},
c07:{rank:"دفاع قوي",def:22,block:48,dodge:5,special:"بلورة الحماية: درع مؤقت"},
c08:{rank:"قوي",def:12,block:15,dodge:18,special:"دوامة: تقلل قوة الخصم"},
c09:{rank:"دعم",def:12,block:14,dodge:16,special:"نور الشفاء: استعادة صحة"},
c10:{rank:"عادي",def:11,block:18,dodge:12,special:"تركيز: يستعيد طاقة"},
c11:{rank:"دفاع قوي",def:24,block:52,dodge:4,special:"جذور: يحمي نفسه"},
c12:{rank:"هجوم أسطوري",def:2,block:5,dodge:14,special:"صاعقة الرعد: هجوم ضخم"},
c13:{rank:"قوي",def:9,block:13,dodge:20,special:"المد القمري: طاقة إضافية"},
c14:{rank:"متقلب",def:7,block:12,dodge:22,special:"كتاب الأسرار: تأثير عشوائي"},
c15:{rank:"دفاع أسطوري",def:30,block:68,dodge:2,special:"حصن البوابة: صد شبه كامل"},
c16:{rank:"شفاء",def:13,block:16,dodge:18,special:"تفتح: استعادة مستمرة"},
c17:{rank:"مراوغ",def:9,block:15,dodge:42,special:"اتجاه: مراوغة عالية"},
c18:{rank:"دعم قوي",def:15,block:20,dodge:13,special:"مطر: إضعاف الخصم"},
c19:{rank:"هجوم قوي",def:5,block:7,dodge:17,special:"وهج الشمس: ضرر إضافي"},
c20:{rank:"حظ",def:10,block:12,dodge:28,special:"مجازفة: فرصة صد أو طاقة"},
c21:{rank:"دفاع قوي",def:26,block:45,dodge:2,special:"عملاق السحاب: ثبات عالٍ"},
c22:{rank:"مراوغ",def:7,block:8,dodge:55,special:"الوهم: يتفادى أول هجوم غالبًا"},
c23:{rank:"هجوم قوي",def:6,block:8,dodge:25,special:"رصد: يضرب نقطة الضعف"},
c24:{rank:"دعم",def:18,block:25,dodge:8,special:"نهر الحياة: شفاء كبير"},
c25:{rank:"دفاع",def:21,block:38,dodge:9,special:"تجميد: يضعف الهجوم التالي"},
c26:{rank:"هجوم أسطوري",def:1,block:3,dodge:9,special:"شعلة النجوم: انفجار هائل"},
c27:{rank:"مراوغ",def:6,block:9,dodge:50,special:"خفة: مراوغة ثم هجوم سريع"},
c28:{rank:"دفاع قوي",def:23,block:50,dodge:5,special:"جذور الحكمة: درع للحظة"},
c29:{rank:"زمني",def:11,block:14,dodge:32,special:"اختلال الزمن: فرصة لإعادة الدور"},
c30:{rank:"هجوم أسطوري",def:12,block:10,dodge:18,special:"ثمن القوة: يزداد الهجوم مع سقوط الحلفاء"}
};
let duel=null;
const escapeHTML=window.escapeGameHTML||((value)=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char])));
function stats(u){
 const base=R[u.id]||(window.TOWER_STATS&&window.TOWER_STATS[u.id])||{rank:"عادي",def:8,block:10,dodge:10,special:"مهارة خاصة"};
 const ps=u.towerPowerMultiplier?{atk:0,def:0,block:0,dodge:0}:((typeof profile!=="undefined"&&profile.freeStats)||{atk:0,def:0,block:0,dodge:0});
 const towerUnit=!!u.towerPowerMultiplier,b=towerUnit?0:(u._towerBonus||0),levelBonus=towerUnit?0:Math.max(0,(Number(u.rpgLevel)||1)-1),towerMultiplier=Math.max(1,Number(u.towerPowerMultiplier)||1);
 return {...base,def:Math.round((Math.min(42,base.def+Number(ps.def||0)+Math.floor(b*.35))+levelBonus)*towerMultiplier),block:Math.min(82,base.block+Number(ps.block||0)),dodge:Math.min(68,base.dodge+Number(ps.dodge||0)),atkBonus:Math.min(18,Number(ps.atk||0)+Math.floor(b*.08))};
}
function openDuel(pi,ei,starter='player'){const p=state.player[pi],e=state.enemy[ei];if(!p||!e||p.hp<=0||e.hp<=0)return;duel={pi,ei,step:starter==='enemy'?1:0,starter,paused:false,timer:null};p.duelUsed=false;e.duelUsed=false;document.getElementById('duelOverlay').classList.add('show');document.getElementById('duelAction').disabled=false;document.getElementById('duelPause').disabled=false;document.getElementById('duelPause').textContent='⏸️ إيقاف';document.getElementById('duelFinish').disabled=false;document.getElementById('duelRetreat').disabled=false;document.getElementById('duelRetreat').textContent='🚪 انسحاب';document.getElementById('duelOverlay').classList.remove('duelPaused','finisherScene','impactShake','impactHeavy');document.getElementById('duelRound').textContent=p.name+' ضد '+e.name;document.getElementById('duelStatus').textContent='اختيار المقاتلين تم — كل ضربة ستأتي بالتناوب.';renderDuel()}
function renderDuel(){const p=state.player[duel.pi],e=state.enemy[duel.ei];const box=u=>{const s=stats(u);return '<div class="rankBadge">'+s.rank+'</div><div class="duelArt '+u.id+'"><img class="duelPortrait" src="assets/cards/'+u.id+'.webp" alt="'+escapeHTML(u.name)+'" loading="eager" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'block\'"><span class="duelIcon" style="display:none">'+u.icon+'</span><i>✦</i></div><div class="duelName">'+escapeHTML(u.name)+'</div><div class="duelRole">'+escapeHTML(u.role)+' · '+escapeHTML(s.special)+'</div><div class="statStrip"><span>⚔️ '+(u.atk+s.atkBonus)+'</span><span>🛡️ '+s.def+'</span><span>⛨ '+s.block+'%</span><span>💨 '+s.dodge+'%</span></div><div class="duelHp">'+Math.max(0,u.hp)+' / '+u.max+' صحة</div><div class="duelHpTrack"><div class="duelHpFill" style="width:'+Math.max(0,u.hp/u.max*100)+'%"></div></div>'};document.getElementById('duelPlayer').innerHTML=box(p);document.getElementById('duelEnemy').innerHTML=box(e)}
function fx(side,dmg,type,element='fire',finisherName=''){const f=document.getElementById('duelFx'),overlay=document.getElementById('duelOverlay'),finisher=element==='finisher';f.dataset.element=element;f.classList.remove('fxActive');overlay.classList.remove('impactShake','impactHeavy','finisherScene');void f.offsetWidth;f.classList.add('fxActive');if(type!=='dodge')overlay.classList.add(type==='crit'||finisher?'impactHeavy':'impactShake');if(finisher)overlay.classList.add('finisherScene');const label=type==='dodge'?'مراوغة!':type==='block'?'صــــد!':type==='crit'?'ضربة حرجة!':finisher?'الضربة القاضية!':'-'+dmg;f.innerHTML='<span class="fxBurst"></span><span class="fxSlash"></span><span class="damagePop '+type+'">'+label+'</span><span class="fxShock"></span>'+(finisher?'<div class="finisherTitle"><span>FINAL STRIKE</span><b>'+escapeHTML(finisherName)+'</b><small>حسم المعركة</small></div>':'');const flash=document.getElementById('duelFlash');flash.classList.remove('on');void flash.offsetWidth;flash.classList.add('on');const a=document.getElementById(side==='player'?'duelPlayer':'duelEnemy'),t=document.getElementById(side==='player'?'duelEnemy':'duelPlayer');a.classList.remove('attacker','attackingPlayer','attackingEnemy');t.classList.remove('hit');void a.offsetWidth;void t.offsetWidth;a.classList.add('attacker',side==='player'?'attackingPlayer':'attackingEnemy');t.classList.add('hit');setTimeout(()=>{f.innerHTML='';overlay.classList.remove('impactShake','impactHeavy','finisherScene')},finisher?1450:760)}
function attack(){if(!duel||duel.paused)return;const p=state.player[duel.pi],e=state.enemy[duel.ei];if(!p||!e){close();return}const pt=duel.step%2===0,a=pt?p:e,t=pt?e:p,as=stats(a),ts=stats(t),skillScale=Math.max(1,Number(a.skillPower)||1),skill=n=>Math.max(1,Math.round(Number(n)*skillScale));let dmg=a.atk+as.atkBonus,type='normal';const element=['c02','c19','c26'].includes(a.id)?'fire':a.id==='c25'?'ice':['c06','c12'].includes(a.id)?'lightning':['c04','c14','c29'].includes(a.id)?'shadow':'fire';if(pt){state.energy=Math.max(0,state.energy-a.cost);profile.plays++;saveProfile();if(a.id==='c12')dmg+=skill(4);if(a.id==='c26')dmg+=skill(6);if(a.id==='c19'&&p.hp<p.max*.55)dmg+=skill(4);if(a.id==='c23'&&t.hp<=Math.min(...alive(state.enemy).map(x=>x.hp)))dmg+=skill(3);if(a.id==='c30')dmg+=Math.max(0,5-alive(state.player).length)*skill(2)}else dmg=Math.max(0,a.atk-(a.atkDebuff||0));const effectiveDodge=Math.max(5,ts.dodge-Math.max(0,a.atk-5)*2);if(Math.random()*100<effectiveDodge){type='dodge';fx(pt?'player':'enemy',0,type,element);document.getElementById('duelStatus').textContent=t.name+' استخدم المراوغة وتفادى الضربة! فرصة المراوغة الفعلية: '+effectiveDodge+'%';duel.step++;nextAttack();return}const armorPen=Math.max(0,(a.atk-7)*3);const effectiveDef=Math.max(0,ts.def-armorPen);let reduced=Math.max(1,Math.round(dmg*(100/(100+effectiveDef))));if(Math.random()*100<ts.block){reduced=Math.max(1,Math.round(reduced*.35));type='block'}if((a.id==='c02'||a.id==='c12'||a.id==='c26')&&Math.random()<.18){reduced*=2;type='crit'}if(t.id==='c04'&&!t.duelUsed){t.duelUsed=true;reduced=Math.max(1,Math.floor(reduced*.5))}if(t.id==='c22'&&!t.duelUsed){t.duelUsed=true;reduced=Math.max(1,Math.floor(reduced*.7))}if(a.id==='c20'&&Math.random()<.2)state.energy=Math.min(5,state.energy+1);if(a.id==='c03'||a.id==='c16')a.hp=Math.min(a.max,a.hp+skill(a.id==='c16'?3:2));if(a.id==='c24')a.hp=Math.min(a.max,a.hp+skill(4));if(a.id==='c28')a.shield=Math.max(a.shield||0,skill(5));if(a.id==='c18')t.atkDebuff=skill(2);if(a.id==='c25')t.atkDebuff=skill(3);if(a.id==='c08')t.atkDebuff=skill(2);if(a.id==='c13')state.energy=Math.min(5,state.energy+1);if(a.id==='c10'&&reduced<a.atk)state.energy=Math.min(5,state.energy+1);if(a.id==='c29'&&Math.random()<Math.min(.75,.18*skillScale))duel.step++;if(t.shield>0){reduced=Math.max(0,reduced-t.shield);t.shield=0}t.hp=Math.max(0,t.hp-reduced);fx(pt?'player':'enemy',reduced,type,t.hp<=0?'finisher':element,t.hp<=0?a.name:'');document.getElementById('duelStatus').textContent=type==='block'?t.name+' صد معظم الهجوم!':a.name+' أصاب '+t.name+' بقوة '+reduced+'.';renderDuel();if(t.hp<=0){if(pt){profile.kills++;state.combo++;saveProfile();msg(a.name+' حسم المواجهة ضد '+t.name+'!')}setTimeout(()=>{close();checkWin();render()},1550);return}duel.step++;nextAttack()}
function nextAttack(){
 document.getElementById('duelAction').disabled=true;
 if(duel&&duel.timer)clearTimeout(duel.timer);
 if(!duel||duel.paused)return;
 duel.timer=setTimeout(()=>{
   if(duel&&!duel.paused){document.getElementById('duelAction').disabled=false;attack()}
 },900);
}
function togglePause(){
 if(!duel)return;
 duel.paused=!duel.paused;
 const btn=document.getElementById('duelPause');
 document.getElementById('duelOverlay').classList.toggle('duelPaused',duel.paused);
 btn.textContent=duel.paused?'▶️ متابعة':'⏸️ إيقاف';
 document.getElementById('duelStatus').textContent=duel.paused?'المعركة متوقفة مؤقتًا. اضغط متابعة لاستكمال القتال.':'استئناف المعركة — الهجمات ستستمر بالتناوب.';
 if(!duel.paused){
   document.getElementById('duelAction').disabled=false;
   nextAttack();
 }
}
function autoResolve(){
 if(!duel)return;
 if(duel.timer)clearTimeout(duel.timer);
 duel.paused=false;
 const p=state.player[duel.pi],e=state.enemy[duel.ei];
 if(!p||!e)return;
 const sim={
   p:{hp:p.hp,max:p.max,atk:p.atk,id:p.id,cost:p.cost,rpgLevel:p.rpgLevel||1,skillPower:p.skillPower||1,duelUsed:false,shield:p.shield||0,atkDebuff:p.atkDebuff||0},
   e:{hp:e.hp,max:e.max,atk:e.atk,id:e.id,cost:e.cost,rpgLevel:e.rpgLevel||1,skillPower:e.skillPower||1,duelUsed:false,shield:e.shield||0,atkDebuff:e.atkDebuff||0},
   energy:state.energy, step:duel.step, turns:0, pdmg:0, edmg:0
 };
 while(sim.p.hp>0&&sim.e.hp>0&&sim.turns<120){
   const pt=sim.step%2===0, a=pt?sim.p:sim.e, t=pt?sim.e:sim.p;
   const as=stats(a),ts=stats(t),skillScale=Math.max(1,Number(a.skillPower)||1),skill=n=>Math.max(1,Math.round(Number(n)*skillScale));
   let dmg=a.atk+as.atkBonus;
   if(pt){
     if(sim.energy>=a.cost)sim.energy-=a.cost; else dmg=Math.max(1,dmg-2);
     if(a.id==='c12')dmg+=skill(4);
     if(a.id==='c26')dmg+=skill(6);
     if(a.id==='c19'&&sim.p.hp<sim.p.max*.55)dmg+=skill(4);
     if(a.id==='c23'&&sim.e.hp<=sim.p.hp)dmg+=skill(3);
     if(a.id==='c30')dmg+=Math.max(0,5-(sim.p.hp>0?1:0))*skill(2);
   }else dmg=Math.max(0,dmg-(a.atkDebuff||0));
   const dodge=Math.max(5,ts.dodge-Math.max(0,a.atk-5)*2);
   if(Math.random()*100>=dodge){
     const armorPen=Math.max(0,(a.atk-7)*3);
     const effectiveDef=Math.max(0,ts.def-armorPen);
     let hit=Math.max(1,Math.round(dmg*(100/(100+effectiveDef))));
     if(Math.random()*100<ts.block)hit=Math.max(1,Math.round(hit*.35));
     if((a.id==='c02'||a.id==='c12'||a.id==='c26')&&Math.random()<.22)hit*=2;
     if(t.id==='c04'&&!t.duelUsed){t.duelUsed=true;hit=Math.max(1,Math.floor(hit*.5))}
     if(t.id==='c22'&&!t.duelUsed){t.duelUsed=true;hit=Math.max(1,Math.floor(hit*.7))}
     if(a.id==='c20'&&Math.random()<.2)sim.energy=Math.min(5,sim.energy+1);
     if(a.id==='c13')sim.energy=Math.min(5,sim.energy+1);
     if(a.id==='c03'||a.id==='c16')a.hp=Math.min(a.max,a.hp+skill(a.id==='c16'?3:2));
     if(a.id==='c24')a.hp=Math.min(a.max,a.hp+skill(4));
     if(a.id==='c28')a.shield=Math.max(a.shield||0,skill(5));
     if(a.id==='c18')t.atkDebuff=skill(2);
     if(a.id==='c25')t.atkDebuff=skill(3);
     if(a.id==='c08')t.atkDebuff=skill(2);
     if(a.id==='c29'&&Math.random()<Math.min(.75,.18*skillScale))sim.step++;
     if(t.shield>0){hit=Math.max(0,hit-t.shield);t.shield=0}
     t.hp=Math.max(0,t.hp-hit);
     if(pt)sim.pdmg+=hit;else sim.edmg+=hit;
   }
   sim.step++;sim.turns++;
 }
 const win=sim.p.hp>0&&sim.e.hp<=0?'player':sim.e.hp>0&&sim.p.hp<=0?'enemy':'draw';
 p.hp=Math.max(0,sim.p.hp);e.hp=Math.max(0,sim.e.hp);
 p.shield=sim.p.shield;e.shield=sim.e.shield;
 p.atkDebuff=0;e.atkDebuff=0;
 document.getElementById('duelAction').disabled=false;
 document.getElementById('duelPause').disabled=true;
 document.getElementById('duelFinish').disabled=true;
 document.getElementById('duelRetreat').textContent='✕ إغلاق النتيجة';
 document.getElementById('duelStatus').innerHTML=win==='player'
   ? '🏆 <b>حسم الذكاء الاصطناعي المواجهة لصالحك!</b><br>ضررك: '+sim.pdmg+' · ضرر الخصم: '+sim.edmg+' · عدد الضربات: '+sim.turns
   : win==='enemy'
   ? '💥 <b>حسم الذكاء الاصطناعي المواجهة لصالح الخصم.</b><br>ضررك: '+sim.pdmg+' · ضرر الخصم: '+sim.edmg+' · عدد الضربات: '+sim.turns
   : '⚖️ <b>المواجهة انتهت بتعادل حسابي.</b><br>ضررك: '+sim.pdmg+' · ضرر الخصم: '+sim.edmg+' · عدد الضربات: '+sim.turns;
 renderDuel();
 if(win==='player')msg(p.name+' حسم المواجهة بالحساب الفوري.');
 else if(win==='enemy')msg(e.name+' حسم المواجهة بالحساب الفوري.');
 else msg('انتهت المواجهة بالحساب الفوري.');
 if(win==='player'){profile.kills++;state.combo++;saveProfile();}
 setTimeout(()=>{ if(duel){ const enemyTurn=duel.starter==='enemy'; close(); checkWin(); if(enemyTurn&&!state.over){state.turn='player';render();} } },1200);
}
function retreat(){
 if(!duel)return;
 if(!confirm('هل تريد الانسحاب من المعركة؟ سيتم إنهاء المواجهة دون احتساب فوز.'))return;
 if(duel.timer)clearTimeout(duel.timer);
 document.getElementById('duelStatus').textContent='تم الانسحاب من المعركة.';
 close();
}

function close(){const wasEnemyTurn=duel&&duel.starter==='enemy';if(duel&&duel.timer)clearTimeout(duel.timer);document.getElementById('duelOverlay').classList.remove('show','duelPaused','finisherScene','impactShake','impactHeavy');document.getElementById('duelFx').innerHTML='';duel=null;state.selected=null;state.target=null;if(wasEnemyTurn&&!state.over){state.player.forEach(u=>{u.atkDebuff=0;u.used=false});state.round++;state.energy=Math.min(5,state.energy+2);state.turn='player';msg('انتهت مواجهة الخصم. حان دورك الآن.');}render()}
function resolveArenaAttack(a,t,side,options={}){
 if(!a||!t||a.hp<=0||t.hp<=0)return null;
 const ps=side==="player",ultimate=!!options.ultimate,as=stats(a),ts=stats(t),allies=ps?state.player:state.enemy,skillScale=Math.max(1,Number(a.skillPower)||1),skill=n=>Math.max(1,Math.round(Number(n)*skillScale));
 if(ps&&state.energy<Math.max(0,Number(a.cost)||0))return null;
 let dmg=ps?a.atk+as.atkBonus:Math.max(0,a.atk-(a.atkDebuff||0)),type="normal";
 const bossSkillReady=!!(a.isBoss&&a.bossSkill&&state.round%2===0&&a.bossSkillRound!==state.round);
 if(bossSkillReady){if(a.bossSkill==="flame")dmg+=skill(6);else if(a.bossSkill==="frost")dmg+=skill(3);else if(a.bossSkill==="storm")dmg+=skill(5);else if(a.bossSkill==="shadow")dmg+=skill(3);else if(a.bossSkill==="guardian")dmg+=skill(3);else if(a.bossSkill==="void")dmg+=skill(8);else if(a.bossSkill==="dragon")dmg+=skill(10);}
 if(ultimate){if((a.ultimateCharge||0)<100||a.ultimateUsed)return null;dmg=Math.round(dmg*(1.7+(skillScale-1)*.15))+skill(4);a.ultimateCharge=0;a.ultimateUsed=true;type="ultimate";}
 else a.ultimateCharge=Math.min(100,(a.ultimateCharge||0)+35);
 const livingAllies=alive(allies),weakest=[...livingAllies].sort((x,y)=>(x.hp/Math.max(1,x.max))-(y.hp/Math.max(1,y.max)))[0]||a;
 if(ps){
  state.energy=Math.max(0,state.energy-a.cost);profile.plays++;saveProfile();
 }
 if(a.id==="c06"&&alive(ps?state.enemy:state.player).length===1)dmg+=skill(2);
 if(a.id==="c12")dmg+=skill(4);
 if(a.id==="c19"&&livingAllies.some(x=>x.hp<x.max*.55))dmg+=skill(4);
 if(a.id==="c23"&&t.hp<=Math.min(...alive(ps?state.enemy:state.player).map(x=>x.hp)))dmg+=skill(3);
 if(a.id==="c26")dmg+=skill(6);
 if(a.id==="c30")dmg+=Math.max(0,5-livingAllies.length)*skill(2);
 if(ultimate){
  if(["c02","c19","c26"].includes(a.id))dmg+=skill(5);
  if(["c06","c12"].includes(a.id))dmg+=skill(4);
  if(a.id==="c25"&&t.id!=="c17")t.atkDebuff=Math.max(t.atkDebuff||0,skill(4));
  if(["c09","c16","c24"].includes(a.id))weakest.hp=Math.min(weakest.max,weakest.hp+skill(8));
  if(["c01","c05","c07","c11","c15","c21","c28"].includes(a.id))a.shield=Math.max(a.shield||0,skill(8));
  if(["c08","c18","c29"].includes(a.id)&&t.id!=="c17")t.atkDebuff=Math.max(t.atkDebuff||0,skill(4));
 }
 const secretRoll=a.id==="c14"?Math.random():null;
 if(secretRoll!==null&&secretRoll<.25)dmg+=skill(3);
 const dodge=Math.max(5,ts.dodge-Math.max(0,a.atk-5)*2);
 if(Math.random()*100<dodge){a.atkDebuff=0;return {damage:0,type:"dodge",killed:false,ultimate,ultimateName:ultimate?ULTIMATE_NAMES[a.id]||"الضربة النهائية":null,message:(ultimate?(ULTIMATE_NAMES[a.id]||"الضربة النهائية")+" أخطأت الهدف! ":"")+a.name+" هاجم "+t.name+" لكن الهدف تفادى الضربة!"};}
 const pen=bossSkillReady&&a.bossSkill==="void"?999:Math.max(0,(a.atk-7)*3),def=Math.max(0,ts.def-pen);
 let hit=Math.max(1,Math.round(dmg*(100/(100+def))));
 if(Math.random()*100<ts.block){hit=Math.max(1,Math.round(hit*.35));type="block";}
 if(["c02","c12","c26"].includes(a.id)&&Math.random()<.18){hit*=2;type="crit";}
 if(t.id==="c01"&&!t.duelUsed){t.duelUsed=true;hit=Math.max(1,Math.floor(hit*.75));}
 if(t.id==="c04"&&!t.duelUsed){t.duelUsed=true;hit=Math.max(1,Math.floor(hit*.5));}
 if(t.id==="c22"&&!t.duelUsed){t.duelUsed=true;hit=Math.max(1,Math.floor(hit*.7));}
 if(t.shield>0){hit=Math.max(0,hit-t.shield);t.shield=0;}
 t.hp=Math.max(0,t.hp-hit);
 let bossSkillMessage="";
 if(bossSkillReady){a.bossSkillRound=state.round;bossSkillMessage=" ✦ مهارة الزعيم: "+(a.bossSkillName||"هجوم خاص")+"!";
  if(a.bossSkill==="flame")t.atkDebuff=Math.max(t.atkDebuff||0,skill(3));
  else if(a.bossSkill==="frost"&&t.id!=="c17")t.skip=Math.max(t.skip||0,skill(1));
  else if(a.bossSkill==="shadow")a.hp=Math.min(a.max,a.hp+skill(10));
  else if(a.bossSkill==="guardian")a.shield=Math.max(a.shield||0,skill(12));
  else if(a.bossSkill==="storm"){const victims=(ps?state.enemy:state.player).filter(x=>x.hp>0&&x!==t).sort((x,y)=>x.hp-y.hp).slice(0,2);victims.forEach(x=>x.hp=Math.max(0,x.hp-skill(4)));}
  else if(a.bossSkill==="dragon"){(ps?state.enemy:state.player).filter(x=>x.hp>0&&x!==t).forEach(x=>x.hp=Math.max(0,x.hp-skill(5)));a.hp=Math.min(a.max,a.hp+skill(5));}
 }
 if(a.id==="c03")a.hp=Math.min(a.max,a.hp+skill(2));
 if(a.id==="c16")a.hp=Math.min(a.max,a.hp+skill(4));
 if(a.id==="c07")a.shield=Math.max(a.shield||0,skill(4));
 if(a.id==="c09")weakest.hp=Math.min(weakest.max,weakest.hp+skill(5));
 if(a.id==="c11"&&weakest.hp>0)weakest.shield=Math.max(weakest.shield||0,skill(3));
 if(a.id==="c15"&&a.hp<=a.max*.4)a.shield=Math.max(a.shield||0,skill(6));
 if(a.id==="c24")weakest.hp=Math.min(weakest.max,weakest.hp+skill(7));
 if(a.id==="c28")weakest.shield=Math.max(weakest.shield||0,skill(5));
 if(a.id==="c08"&&t.id!=="c17")t.skip=Math.max(t.skip||0,skill(1));
 if(a.id==="c18"&&t.id!=="c17")t.atkDebuff=Math.max(t.atkDebuff||0,skill(2));
 if(a.id==="c25"&&t.id!=="c17")t.atkDebuff=Math.max(t.atkDebuff||0,skill(3));
 if(a.id==="c29"&&t.id!=="c17"&&Math.random()<Math.min(.75,.18*skillScale))t.skip=Math.max(t.skip||0,skill(1));
 if(a.id==="c14"){
  if(secretRoll<.5)a.hp=Math.min(a.max,a.hp+skill(3));
  else if(secretRoll<.75)a.shield=Math.max(a.shield||0,skill(4));
  else t.atkDebuff=Math.max(t.atkDebuff||0,skill(2));
 }
 if(ps&&a.id==="c13")state.energy=Math.min(5,state.energy+1);
 if(ps&&a.id==="c20"&&Math.random()<.2)state.energy=Math.min(5,state.energy+1);
 if(ps&&a.id==="c27"&&a.energySkillRound!==state.round){state.energy=Math.min(5,state.energy+1);a.energySkillRound=state.round;}
 if(ps&&a.id==="c10"&&t.hp>0)state.energy=Math.min(5,state.energy+1);
 a.atkDebuff=0;
 const killed=t.hp<=0;
 return {damage:hit,type,killed,ultimate,ultimateName:ultimate?ULTIMATE_NAMES[a.id]||"الضربة النهائية":null,bossSkill:bossSkillReady,bossSkillName:bossSkillReady?a.bossSkillName:null,message:(a.isBoss?"👑 "+a.bossTitle+" — ":"")+(ultimate?"⚡ "+(ULTIMATE_NAMES[a.id]||"الضربة النهائية")+": ":"")+(type==="block"?t.name+" صدّ جزءًا من الضربة!":a.name+" هاجم "+t.name+" وألحق "+hit+" ضرر.")+(killed?" سقطت البطاقة!":"")+bossSkillMessage};
}
window.resolveArenaAttack=resolveArenaAttack;
window.getEffectiveCardStats=stats;
window.getCardUltimateName=id=>ULTIMATE_NAMES[id]||"الضربة النهائية";
window.getCardBattleProfile=function(id){const b=R[id]||(window.TOWER_STATS&&window.TOWER_STATS[id]);return b?{...b,ultimateName:ULTIMATE_NAMES[id]||"الضربة النهائية"}:null;};window.openDuel=openDuel;document.getElementById('duelAction').onclick=attack;document.getElementById('duelPause').onclick=togglePause;document.getElementById('duelFinish').onclick=autoResolve;document.getElementById('duelRetreat').onclick=retreat;
})();
