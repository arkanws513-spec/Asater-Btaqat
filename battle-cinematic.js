(function(){
const words={normal:["بووووم!","طااااخ!","دَوِيّ!"],crit:["انفجااار!","طرااااخ!","ضربة قاضية!"],block:["طِننن!","صــــد!","كراااش!"],dodge:["وووش!","ذوووو!","فوووت!"]};
let timer=null;
function portrait(u,small=false){return '<div class="'+(small?'stageMini':'stageFighter')+'"><img src="assets/cards/'+u.id+'.webp" alt="'+u.name+'" onerror="this.style.display=\'none\'"><span>'+u.name+'</span><i>'+Math.max(0,u.hp)+'/'+(u.max||u.hp)+'</i></div>'}
function effectFor(a,result){if(result.killed)return 'battle-impact-shadow.webp';if(['c02','c19','c26'].includes(a.id))return 'battle-impact-fire.webp';if(a.id==='c25')return 'battle-impact-ice.webp';if(['c06','c12'].includes(a.id))return 'battle-impact-lightning.webp';if(['c04','c14','c29'].includes(a.id))return 'battle-impact-shadow.webp';return 'battle-impact-fire.webp'}
function ensure(){
 let el=document.getElementById('battleCinematic');if(el)return el;
 el=document.createElement('div');el.id='battleCinematic';el.className='battleCinematic';
 el.innerHTML='<div class="cinematicFrame"><div class="cinematicHeader"><b id="cinematicTurn">ساحة المواجهة</b><span id="cinematicRound"></span></div><div class="cinematicCircle"><div class="cinematicHalf enemyHalf"></div><div class="cinematicHalf playerHalf"></div><div class="cinematicDivider"></div><div class="cinematicPedestal"></div><div class="cinematicTeams"><div class="cinematicSide enemySide" id="cinematicEnemyTeam"></div><div class="cinematicSide playerSide" id="cinematicPlayerTeam"></div></div><img class="cinematicFx" id="cinematicFx" alt=""><div class="cinematicAction"><div class="cinematicAttacker" id="cinematicAttacker"></div><div class="cinematicImpact" id="cinematicImpact">✦</div><div class="cinematicTarget" id="cinematicTarget"></div></div><div class="cinematicWord" id="cinematicWord"></div><div class="cinematicDamage" id="cinematicDamage"></div></div><div class="cinematicFooter" id="cinematicFooter">استعد للهجوم</div></div>';
 document.body.appendChild(el);return el;
}
window.showBattleCinematic=function(a,t,result,side,game,done){
 const el=ensure();if(timer)clearTimeout(timer);
 el.classList.remove('show','playerStrike','enemyStrike','impact','miss','blocked');void el.offsetWidth;
 document.getElementById('cinematicEnemyTeam').innerHTML=game.enemy.map(x=>portrait(x,true)).join('');
 document.getElementById('cinematicPlayerTeam').innerHTML=game.player.map(x=>portrait(x,true)).join('');
 document.getElementById('cinematicAttacker').innerHTML=portrait(a);
 document.getElementById('cinematicTarget').innerHTML=portrait(t);
 const fx=document.getElementById('cinematicFx');fx.src='assets/world/'+effectFor(a,result);fx.alt='مؤثر هجوم '+a.name;
 document.getElementById('cinematicTurn').textContent=side==='player'?'هجوم فريقك':'هجوم الخصم';
 document.getElementById('cinematicRound').textContent='الجولة '+game.round;
 const type=result.type||'normal',list=words[type]||words.normal;
 document.getElementById('cinematicWord').textContent=list[Math.floor(Math.random()*list.length)];
 document.getElementById('cinematicDamage').textContent=type==='dodge'?'مراوغة!':type==='block'?'تم صد الضربة':'-'+result.damage;
 document.getElementById('cinematicFooter').textContent=result.message||'ضربة مباشرة!';
 el.classList.add('show',side==='player'?'playerStrike':'enemyStrike');
 if(type==='dodge')el.classList.add('miss');else if(type==='block')el.classList.add('blocked');else el.classList.add('impact');
 timer=setTimeout(()=>{el.classList.remove('show','playerStrike','enemyStrike','impact','miss','blocked');timer=null;if(typeof done==='function')done()},2300);
};
})();