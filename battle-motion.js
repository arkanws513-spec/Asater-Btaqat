(function(){
  const original=window.showBattleCinematic;
  function clearSkillClasses(el){for(const name of [...el.classList])if(name.startsWith("skill-"))el.classList.remove(name);}
  const skillMap={
    c02:"flame",c26:"flame",c06:"lightning",c12:"lightning",c08:"lightning",
    c19:"radiant",c09:"radiant",c27:"radiant",c13:"radiant",c07:"radiant",
    c04:"illusion",c22:"illusion",c14:"illusion",c23:"illusion",c03:"illusion",
    c16:"radiant",c24:"radiant",c28:"beast",c18:"life",c30:"beast",c05:"void",c15:"void",c17:"void",
    c21:"void",c01:"void",c25:"ice",c29:"time",c10:"time",c20:"time",c11:"life"
  };
  window.getBattleSkillStyle=(id,unit)=>unit&&unit.bossSkillStyle||skillMap[id]||"flame";
  function animateArenaApproach(a,t,result,side,launch){
    const root=document.getElementById("battleScreen");
    const attackerSide=document.getElementById(side==="enemy"?"arenaEnemyLineup":"arenaPlayerLineup");
    const targetSide=document.getElementById(side==="enemy"?"arenaPlayerLineup":"arenaEnemyLineup");
    const attacker=attackerSide&&[...attackerSide.querySelectorAll(".arenaFighter")].find(el=>el.dataset.unitId===a.id);
    const target=targetSide&&[...targetSide.querySelectorAll(".arenaFighter")].find(el=>el.dataset.unitId===t.id);
    if(!root||!attacker||!target||window.matchMedia("(prefers-reduced-motion: reduce)").matches){launch();return;}
    const from=attacker.getBoundingClientRect(),to=target.getBoundingClientRect();
    const stage=document.getElementById("arenaStage");
    const skill=window.getBattleSkillStyle(a.id,a);
    const ax=from.left+from.width/2,ay=from.top+from.height*.72;
    const tx=to.left+to.width/2,ty=to.top+to.height*.72;
    const dx=tx-ax,dy=ty-ay,distance=Math.hypot(dx,dy)||1;
    const stop=Math.min(76,distance*.2),scale=(distance-stop)/distance;
    attacker.style.setProperty("--dash-x",Math.round(dx*scale)+"px");
    attacker.style.setProperty("--dash-y",Math.round(dy*scale)+"px");
    attacker.classList.add("arenaDashToTarget");
    attacker.setAttribute("aria-hidden","true");
    const impactTimer=setTimeout(()=>{
      target.classList.add("arenaReceivingHit");
      if(stage){
        const bounds=stage.getBoundingClientRect(),fx=document.createElement("span");
        fx.className="arenaImpactFx";fx.dataset.skill=skill;fx.dataset.result=result.type||"normal";
        fx.style.left=(to.left+bounds.left*-1+to.width*.5)+"px";
        fx.style.top=(to.top+bounds.top*-1+to.height*.38)+"px";
        fx.innerHTML='<i></i><i></i><i></i><i></i><i></i><i></i><b>'+(result.type==="dodge"?"مراوغة":result.type==="block"?"صدّ":"−"+result.damage)+'</b>';
        stage.appendChild(fx);
        if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
          stage.animate([{transform:"translate3d(0,0,0)"},{transform:"translate3d(-5px,1px,0)"},{transform:"translate3d(4px,-1px,0)"},{transform:"translate3d(-2px,0,0)"},{transform:"none"}],{duration:250,easing:"ease-out"});
        }
        setTimeout(()=>fx.remove(),900);
      }
    },310);
    setTimeout(()=>{
      clearTimeout(impactTimer);
      attacker.classList.remove("arenaDashToTarget");
      attacker.style.removeProperty("--dash-x");
      attacker.style.removeProperty("--dash-y");
      attacker.removeAttribute("aria-hidden");
      target.classList.remove("arenaReceivingHit");
      launch();
    },720);
  }
  window.showBattleCinematic=function(a,t,result,side,game,done){
    const launch=()=>{
      document.getElementById("battleScreen")?.classList.remove("attackFlight");
      if(typeof window.render==="function")window.render();
      const oldBanner=document.getElementById("battleOutcomeBanner");if(oldBanner)oldBanner.remove();
      if(typeof original!=="function"){if(done)done();return;}
      original(a,t,result,side,game,()=>{if(typeof done==="function")done();});
      const el=document.getElementById("battleCinematic");
      if(!el)return;
      clearSkillClasses(el);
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
    document.getElementById("battleScreen")?.classList.add("attackFlight");
    animateArenaApproach(a,t,result,side,launch);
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
    el.classList.remove("playerStrike","enemyStrike","impact","miss","blocked");
    clearSkillClasses(el);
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
