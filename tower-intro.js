(function(){
"use strict";
const root=document.getElementById("towerCinematicIntro");
if(!root)return;
const frames=[...root.querySelectorAll(".towerIntroFrame")];
const finalPanel=root.querySelector(".towerIntroFinal");
const skip=root.querySelector(".towerIntroSkip");
const enter=root.querySelector("#towerIntroEnter");
const durations=[2600,2500,2350,2150,1950,1500,1250,1050];
let timer=null,runToken=0,finished=false;
function reveal(){
 runToken++;if(timer)clearTimeout(timer);
 finished=true;window._towerIntroPlayed=true;root.setAttribute("aria-hidden","true");
 root.classList.remove("show","final");
 finalPanel.classList.remove("visible");
 frames.forEach((frame,i)=>frame.classList.toggle("active",i===0));
 if(typeof window.showScreen==="function")window.showScreen("towerScreen");
 window.scrollTo(0,0);
}
function showFinal(){
 root.classList.add("final");
 finalPanel.classList.add("visible");
 skip.textContent="دخول البرج";
}
function advance(index,token){
 if(token!==runToken||finished)return;
 if(index>=frames.length){showFinal();return;}
 frames.forEach((frame,i)=>frame.classList.toggle("active",i===index));
 timer=setTimeout(()=>advance(index+1,token),durations[index]||1100);
}
function play(){
 if(window._towerIntroPlayed){reveal();return;}
 finished=false;root.classList.remove("final");finalPanel.classList.remove("visible");
 root.setAttribute("aria-hidden","false");root.classList.add("show");skip.textContent="تخطي العرض »";
 const token=++runToken;advance(0,token);
}
skip.addEventListener("click",reveal);
enter.addEventListener("click",reveal);
window.playTowerIntro=play;
window.finishTowerIntro=reveal;
})();