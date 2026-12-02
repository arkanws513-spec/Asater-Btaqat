(function(){
  const playerSprites={
    c02:"hero-blueflame",c26:"hero-blueflame",
    c06:"hero-lightning",c12:"hero-lightning",c08:"hero-lightning",
    c19:"hero-sun",c09:"hero-sun",c27:"hero-sun",c13:"hero-sun",
    c04:"hero-illusion",c22:"hero-illusion",c14:"hero-illusion",c23:"hero-illusion",
    c03:"hero-illusion",c16:"hero-sun",c24:"hero-sun",c28:"hero-stormbeast"
  };
  const enemySprites={
    c09:"foe-life",c03:"foe-life",c16:"foe-life",c24:"foe-life",c28:"foe-life",c11:"foe-life",
    c29:"foe-time",c10:"foe-time",c20:"foe-time",
    c04:"foe-night",c22:"foe-night",c14:"foe-night",c23:"foe-night",
    c02:"foe-star",c26:"foe-star",c30:"foe-star",c19:"foe-star",
    c05:"foe-void",c15:"foe-void",c17:"foe-void",c21:"foe-void",c01:"foe-void"
  };
  const $=id=>document.getElementById(id);
  function fighter(unit,index,side,game,onPlayer,onEnemy){
    const enemy=side==="enemy",sprite=(enemy?enemySprites:playerSprites)[unit.id]||(enemy?"foe-void":"hero-stormbeast");
    const dead=unit.hp<=0,selected=!enemy&&game.selected===index,target=enemy&&game.target===index;
    const pct=Math.max(0,Math.min(100,unit.hp/unit.max*100));
    const b=document.createElement("button");
    b.type="button";
    b.className="arenaFighter "+(enemy?"enemyFighter ":"playerFighter ")+(dead?"fallen ":"")+(selected?"chosen ":"")+(target?"targeted ":"")+(unit.usedThisRound&&!enemy?"spent ":"");
    b.disabled=dead||(!enemy&&unit.usedThisRound);
    b.setAttribute("aria-label",(enemy?"Opponent: ":"Your fighter: ")+unit.name+" "+Math.max(0,unit.hp)+" health");
    b.innerHTML='<span class="fighterPortrait"><img src="assets/cards/'+unit.id+'.webp" alt="" loading="lazy"></span><span class="fighterBody"><img src="assets/battle/characters/'+sprite+'.webp" alt="" loading="lazy"><i class="fighterGlow"></i></span><span class="fighterMeta"><b class="fighterName"></b><i class="fighterHealth"><i></i></i><small class="fighterHp"></small></span>';
    b.querySelector(".fighterName").textContent=unit.name;
    b.querySelector(".fighterHealth i").style.width=pct+"%";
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
    if(score)score.textContent="الجولة "+game.round+"  •  "+game.player.filter(x=>x.hp>0).length+" ضد "+game.enemy.filter(x=>x.hp>0).length;
    if(turn)turn.textContent=game.turn==="player"?"دورك":"دور الخصم";
    stage.classList.toggle("targetMode",game.selected!==null&&game.turn==="player");
    stage.classList.toggle("enemyTurn",game.turn==="enemy");
  };
})();