(function(){
  const playerRoster=["hero-blueflame","hero-lightning","hero-sun","hero-stormbeast","hero-illusion"];
  const enemyRoster=["foe-star","foe-time","foe-night","foe-life","foe-void"];
  const $=id=>document.getElementById(id);
  function spriteFor(unit,index,team,roster){
    if(unit.isBoss&&unit.bossSprite)return unit.bossSprite;
    const first=team[0]?.id||"c01";
    const rotation=(parseInt(String(first).replace(/\D/g,""),10)||0)%roster.length;
    return roster[(index+rotation)%roster.length];
  }
  function fighter(unit,index,side,game,onPlayer,onEnemy){
    const enemy=side==="enemy",team=enemy?game.enemy:game.player;
    const sprite=spriteFor(unit,index,team,enemy?enemyRoster:playerRoster);
    const dead=unit.hp<=0,selected=!enemy&&game.selected===index,target=enemy&&game.target===index;
    const pct=Math.max(0,Math.min(100,unit.hp/unit.max*100));
    const b=document.createElement("button");
    b.type="button";
    b.dataset.unitId=unit.id;b.dataset.sprite=sprite;
    const evolution=Math.max(1,Math.min(5,Number(unit.evolutionLevel)||1));
    b.className="arenaFighter "+(enemy?"enemyFighter ":"playerFighter ")+(unit.isBoss?"bossFighter ":"")+(enemy?"":"evo-level-"+evolution+" ")+(dead?"fallen ":"")+(selected?"chosen ":"")+(target?"targeted ":"")+(unit.usedThisRound&&!enemy?"spent ":"");
    b.disabled=dead||(!enemy&&unit.usedThisRound);
    b.setAttribute("aria-label",(enemy?"Opponent: ":"Your fighter: ")+unit.name+" "+Math.max(0,unit.hp)+" health");
    b.innerHTML='<span class="fighterLevel" aria-label="Level '+(Number(unit.rpgLevel)||1)+'">'+(Number(unit.rpgLevel)||1)+'</span><span class="fighterBody"><img src="assets/battle/characters/'+sprite+'.webp?v=2" alt="" loading="eager" decoding="async"><i class="fighterGlow"></i></span><span class="fighterMeta"><b class="fighterName"></b><i class="fighterHealth"><i></i></i><small class="fighterHp"></small>'+(unit.isBoss?'<small class="fighterBossBadge">👑 زعيم</small>':'')+(evolution>1?'<small class="fighterEvolution" hidden>✦ المستوى '+evolution+'</small>':'')+'</span>';
    b.querySelector(".fighterName").textContent=unit.name;
    const health=b.querySelector(".fighterHealth");
    health.setAttribute("role","progressbar");
    health.setAttribute("aria-label","صحة "+unit.name);
    health.setAttribute("aria-valuemin","0");
    health.setAttribute("aria-valuemax","100");
    health.setAttribute("aria-valuenow",String(Math.round(pct)));
    health.setAttribute("aria-valuetext",Math.max(0,unit.hp)+" من "+unit.max);
    health.querySelector("i").style.width=pct+"%";
    b.classList.toggle("criticalHealth",!dead&&pct<=25);
    b.querySelector(".fighterHp").textContent=Math.max(0,unit.hp)+" / "+unit.max;
    b.addEventListener("click",()=>enemy?onEnemy(index):onPlayer(index));
    return b;
  }
  window.renderArenaStage=function(game,onPlayer,onEnemy){
    const stage=$("arenaStage");if(!stage||!game)return;
    const enemy=$("arenaEnemyLineup"),player=$("arenaPlayerLineup");
    if(!enemy||!player)return;
    enemy.replaceChildren();player.replaceChildren();
    game.enemy.forEach((u,i)=>enemy.appendChild(fighter(u,i,"enemy",game,onPlayer,onEnemy)));
    game.player.forEach((u,i)=>player.appendChild(fighter(u,i,"player",game,onPlayer,onEnemy)));
    const prompt=$("arenaStagePrompt"),score=$("arenaStageScore"),turn=$("arenaStageTurn");
    if(prompt){
      if(game.over)prompt.textContent="انتهت المواجهة";
      else if(game.turn!=="player")prompt.textContent="دور الخصم — يستعد للهجوم";
      else if(game.selected===null)prompt.textContent="اختر بطلاً من فريقك ليبدأ الهجوم";
      else prompt.textContent="اختر بطلاً من الفريق المقابل لتوجيه الضربة";
    }
    if(score)score.textContent=(game.bossName?"👑 "+game.bossName+"  •  ":"")+"الجولة "+game.round+"  •  "+game.player.filter(x=>x.hp>0).length+" ضد "+game.enemy.filter(x=>x.hp>0).length;
    if(turn)turn.textContent=game.turn==="player"?"دورك":"دور الخصم";
    stage.classList.toggle("targetMode",game.selected!==null&&game.turn==="player");
    stage.classList.toggle("enemyTurn",game.turn==="enemy");
  };
})();