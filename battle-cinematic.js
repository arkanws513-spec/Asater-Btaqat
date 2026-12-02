(function(){
const playerSprites={c02:"hero-blueflame",c26:"hero-blueflame",c06:"hero-lightning",c12:"hero-lightning",c08:"hero-lightning",c19:"hero-sun",c09:"hero-sun",c27:"hero-sun",c13:"hero-sun",c04:"hero-illusion",c22:"hero-illusion",c14:"hero-illusion",c23:"hero-illusion",c03:"hero-illusion",c16:"hero-sun",c24:"hero-sun",c28:"hero-stormbeast"};
const enemySprites={c09:"foe-life",c03:"foe-life",c16:"foe-life",c24:"foe-life",c28:"foe-life",c11:"foe-life",c29:"foe-time",c10:"foe-time",c20:"foe-time",c04:"foe-night",c22:"foe-night",c14:"foe-night",c23:"foe-night",c02:"foe-star",c26:"foe-star",c30:"foe-star",c19:"foe-star",c05:"foe-void",c15:"foe-void",c17:"foe-void",c21:"foe-void",c01:"foe-void"};
const words={normal:["بووووم!","طااااخ!","ذوووش!","طراااخ!"],crit:["انفجااار!","ضربة ساحقة!","باااام!"],block:["دفاع فولاذي!","صدّ الهجوم!"],dodge:["مراااوغة!","أفلت من الضربة!"]};
let timer=null;
function escapeHTML(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function spriteFor(u,game,side){const team=side==="enemy"?game.enemy:game.player;const i=Math.max(0,team.findIndex(x=>x.id===u.id));return "assets/battle/characters/"+((side==="enemy"?enemySprites:playerSprites)[u.id]||(side==="enemy"?"foe-void":"hero-stormbeast"))+".webp";}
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
 el.classList.remove("show","playerStrike","enemyStrike","impact","miss","blocked");void el.offsetWidth;
 document.getElementById("cinematicEnemyTeam").innerHTML=game.enemy.map(x=>portrait(x,true,game,"enemy")).join("");
 document.getElementById("cinematicPlayerTeam").innerHTML=game.player.map(x=>portrait(x,true,game,"player")).join("");
 document.getElementById("cinematicAttacker").innerHTML=portrait(a,false,game,side);
 document.getElementById("cinematicTarget").innerHTML=portrait(t,false,game,side==="player"?"enemy":"player");
 const fx=document.getElementById("cinematicFx");fx.src=effectFor(a,result);fx.alt="تأثير هجوم "+a.name;
 document.getElementById("cinematicTurn").textContent=side==="player"?"هجوم فريقك":"هجوم فريق الخصم";
 document.getElementById("cinematicRound").textContent="الجولة "+game.round;
 const type=result.type||"normal",list=words[type]||words.normal;
 document.getElementById("cinematicWord").textContent=list[Math.floor(Math.random()*list.length)];
 document.getElementById("cinematicDamage").textContent=type==="dodge"?"مراوغة ناجحة!":type==="block"?"تم صد الضربة":"-"+result.damage;
 document.getElementById("cinematicFooter").textContent=result.message||"ضربة قتالية!";
 el.classList.add("show",side==="player"?"playerStrike":"enemyStrike");
 if(type==="dodge")el.classList.add("miss");else if(type==="block")el.classList.add("blocked");else el.classList.add("impact");
 timer=setTimeout(()=>{el.classList.remove("show","playerStrike","enemyStrike","impact","miss","blocked");timer=null;if(typeof done==="function")done();},2300);
};
})();
