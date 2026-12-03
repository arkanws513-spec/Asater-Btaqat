(function(){
const playerRoster=["hero-blueflame","hero-lightning","hero-sun","hero-stormbeast","hero-illusion"];
const enemyRoster=["foe-star","foe-time","foe-night","foe-life","foe-void"];
const words={normal:["بووووم!","طااااخ!","ذوووش!","طراااخ!"],crit:["انفجااار!","ضربة ساحقة!","باااام!"],block:["دفاع فولاذي!","صدّ الهجوم!"],dodge:["مراااوغة!","أفلت من الضربة!"]};
let timer=null;
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function spriteFor(u,game,side){
 const team=side==="enemy"?game.enemy:game.player;
 const roster=side==="enemy"?enemyRoster:playerRoster;
 const i=Math.max(0,team.findIndex(x=>x.id===u.id));
 const rotation=(parseInt(String(team[0]?.id||"c01").replace(/\D/g,""),10)||0)%roster.length;
 return "assets/battle/characters/"+roster[(i+rotation)%roster.length]+".webp?v=2";
}
function portrait(u,small,game,side){
 const cls=small?"stageMini":"stageFighter";
 return '<div class="'+cls+'"><img class="stageHero" src="'+spriteFor(u,game,side)+'" alt="" onerror="this.hidden=true"><img class="stageCardFace" src="assets/cards/'+escapeHTML(u.id)+'.webp" alt="" onerror="this.hidden=true"><span>'+escapeHTML(u.name)+'</span><i>'+Math.max(0,u.hp)+'/'+(u.max||u.hp)+'</i></div>';
}
function effectFor(a,result){if(result.killed)return "assets/battle/fx/impact-shadow.webp";if(["c02","c19","c26"].includes(a.id))return "assets/battle/fx/impact-fire.webp";if(a.id==="c25")return "assets/battle/fx/impact-ice.webp";if(["c06","c12"].includes(a.id))return "assets/battle/fx/impact-lightning.webp";if(["c04","c14","c29"].includes(a.id))return "assets/battle/fx/impact-shadow.webp";return "assets/battle/fx/impact-fire.webp";}
function ensure(){
 let el=document.getElementById("battleCinematic");if(el)return el;
 el=document.createElement("div");el.id="battleCinematic";el.className="battleCinematic";
 el.innerHTML='<div class="cinematicFrame"><div class="cinematicHeader"><b id="cinematicTurn">مشهد الهجوم</b><span id="cinematicRound"></span></div><div class="cinematicCircle"><div class="cinematicHalf enemyHalf"></div><div class="cinematicHalf playerHalf"></div><div class="cinematicDivider"></div><div class="cinematicPedestal"></div><div class="cinematicTeams"><div class="cinematicSide enemySide" id="cinematicEnemyTeam"></div><div class="cinematicSide playerSide" id="cinematicPlayerTeam"></div></div><img class="cinematicFx" id="cinematicFx" alt=""><div class="cinematicAction"><div class="cinematicAttacker" id="cinematicAttacker"></div><div class="cinematicImpact" id="cinematicImpact">بوووم!</div><div class="cinematicTarget" id="cinematicTarget"></div></div><div class="cinematicWord" id="cinematicWord"></div><div class="cinematicDamage" id="cinematicDamage"></div></div><div class="cinematicFooter" id="cinematicFooter">هجوم سينمائي</div></div>';
 document.body.appendChild(el);return el;
}
window.showBattleCinematic=function(a,t,result,side,game,done){
 const el=ensure();if(timer)clearTimeout(timer);
 el.classList.remove("show","playerStrike","enemyStrike","impact","miss","blocked","ultimateScene");void el.offsetWidth;
 document.getElementById("cinematicEnemyTeam").innerHTML=game.enemy.map(x=>portrait(x,true,game,"enemy")).join("");
 document.getElementById("cinematicPlayerTeam").innerHTML=game.player.map(x=>portrait(x,true,game,"player")).join("");
 document.getElementById("cinematicAttacker").innerHTML=portrait(a,false,game,side);
 document.getElementById("cinematicTarget").innerHTML=portrait(t,false,game,side==="player"?"enemy":"player");
 const fx=document.getElementById("cinematicFx");fx.src=effectFor(a,result);fx.alt="تأثير هجوم "+a.name;
 document.getElementById("cinematicTurn").textContent=a.isBoss?"هجوم الزعيم: "+a.bossTitle:side==="player"?"هجوم فريقك":"هجوم فريق الخصم";
 document.getElementById("cinematicRound").textContent="الجولة "+game.round;
 const type=result.type||"normal",list=words[type]||words.normal;
 document.getElementById("cinematicWord").textContent=list[Math.floor(Math.random()*list.length)];
 document.getElementById("cinematicDamage").textContent=type==="dodge"?"مراوغة ناجحة!":type==="block"?"تم صد الضربة":"-"+result.damage;
 document.getElementById("cinematicFooter").textContent=result.message||"ضربة قتالية!";
 el.classList.add("show",side==="player"?"playerStrike":"enemyStrike");
 if(result.ultimate)el.classList.add("ultimateScene");
 if(type==="dodge")el.classList.add("miss");else if(type==="block")el.classList.add("blocked");else el.classList.add("impact");
 timer=setTimeout(()=>{el.classList.remove("show","playerStrike","enemyStrike","impact","miss","blocked","ultimateScene");timer=null;if(typeof done==="function")done();},result.ultimate?3200:2300);
};
})();