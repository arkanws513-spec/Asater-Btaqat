(function(){
  const original=window.showBattleCinematic;
  const skillMap={
    c02:"flame",c26:"flame",c06:"lightning",c12:"lightning",c08:"lightning",
    c19:"radiant",c09:"radiant",c27:"radiant",c13:"radiant",c07:"radiant",
    c04:"illusion",c22:"illusion",c14:"illusion",c23:"illusion",c03:"illusion",
    c16:"radiant",c24:"radiant",c28:"beast",c18:"life",c30:"beast",c05:"void",c15:"void",c17:"void",
    c21:"void",c01:"void",c25:"ice",c29:"time",c10:"time",c20:"time",c11:"life"
  };
  window.getBattleSkillStyle=(id,unit)=>unit&&unit.bossSkillStyle||skillMap[id]||"flame";
  window.showBattleCinematic=function(a,t,result,side,game,done){
    const oldBanner=document.getElementById("battleOutcomeBanner");if(oldBanner)oldBanner.remove();
    if(typeof original!=="function"){if(done)done();return;}
    original(a,t,result,side,game,()=>{
      if(typeof done==="function")done();
    });
    const el=document.getElementById("battleCinematic");
    if(!el)return;
    el.classList.remove("skill-flame","skill-lightning","skill-radiant","skill-illusion","skill-beast","skill-void","skill-time","skill-life","skill-ice");
    el.classList.toggle("bossEncounter",!!game.bossName);
    const skill=window.getBattleSkillStyle(a.id,a);
    el.classList.add("skill-"+skill);
    el.dataset.skill=skill;
    el.dataset.attacker=side;
    const action=document.querySelector(".cinematicAction");
    if(action)action.classList.toggle("enemyApproach",side==="enemy");
    const attacker=document.getElementById("cinematicAttacker");
    const target=document.getElementById("cinematicTarget");
    if(attacker)attacker.dataset.skill=skill;
    if(target)target.dataset.hit=result.type==="dodge"?"dodge":result.type==="block"?"block":"hit";
    const circle=el.querySelector(".cinematicCircle");
    if(circle){circle.classList.remove("motionReset");void circle.offsetWidth;circle.classList.add("motionReset");}
  };
  window.showBattleOutcome=function(win,game,done){
    const el=document.getElementById("battleCinematic");
    if(!el){if(done)done();return;}
    const circle=el.querySelector(".cinematicCircle");
    let banner=document.getElementById("battleOutcomeBanner");
    if(!banner){banner=document.createElement("div");banner.id="battleOutcomeBanner";banner.className="battleOutcomeBanner";circle.appendChild(banner);}
    const title=win?"النصر حليفك!":"سقط فريقك!";
    const sub=win?"لقد حسم أبطالك المواجهة":"الخصم انتصر في هذه الجولة";
    banner.innerHTML='<div class="outcomeEmblem">'+(win?"♛":"⚔")+'</div><strong>'+title+'</strong><span>'+sub+'</span>';
    el.classList.remove("playerStrike","enemyStrike","impact","miss","blocked","skill-flame","skill-lightning","skill-radiant","skill-illusion","skill-beast","skill-void","skill-time","skill-life");
    el.classList.add("show","battleOutcome",win?"outcomeWin":"outcomeLoss");
    const teams=document.querySelector(".cinematicTeams");
    if(teams)teams.classList.add("outcomeTeams");
    const action=document.querySelector(".cinematicAction");
    if(action)action.style.opacity="0";
    const timer=setTimeout(()=>{
      el.classList.remove("show","battleOutcome","outcomeWin","outcomeLoss");
      if(teams)teams.classList.remove("outcomeTeams");
      if(action)action.style.opacity="";
      if(done)done();
    },2100);
    banner.dataset.timer=String(timer);
  };
})();
