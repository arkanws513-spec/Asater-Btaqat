(function(){
"use strict";
const KEY="asater_audio_v1";
const saved=(()=>{try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}})();
let ctx=null,musicBus=null,sfxBus=null,musicTimer=null,musicStep=0,musicOn=!!saved.musicOn;
let musicVolume=Number.isFinite(saved.musicVolume)?Math.max(0,Math.min(1,saved.musicVolume)):.18;
let sfxVolume=Number.isFinite(saved.sfxVolume)?Math.max(0,Math.min(1,saved.sfxVolume)):.55;
const progression=[[110,164.81,220],[98,146.83,196],[82.41,123.47,164.81],[98,146.83,196]];
function persist(){try{localStorage.setItem(KEY,JSON.stringify({musicOn,musicVolume,sfxVolume}))}catch{}}
function audio(){if(ctx)return ctx;const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();musicBus=ctx.createGain();sfxBus=ctx.createGain();musicBus.gain.value=musicVolume;sfxBus.gain.value=sfxVolume;musicBus.connect(ctx.destination);sfxBus.connect(ctx.destination);return ctx}
function tone(freq,start,duration,volume,bus,wave="sine"){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(freq,start);g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+.035);g.gain.exponentialRampToValueAtTime(.0001,start+duration);o.connect(g);g.connect(bus);o.start(start);o.stop(start+duration+.03)}
function musicTick(){if(musicTimer){clearTimeout(musicTimer);musicTimer=null}if(!musicOn||!ctx||ctx.state!=="running"||document.hidden)return;const chord=progression[Math.floor(musicStep/4)%progression.length],note=chord[musicStep%3];const now=ctx.currentTime+.04;tone(note,now,1.05,.22,musicBus,"triangle");if(musicStep%4===0){tone(chord[0]*2,now,.72,.08,musicBus,"sine");tone(chord[2]*1.5,now+.12,.6,.045,musicBus,"sine")}musicStep++;musicTimer=setTimeout(()=>{musicTimer=null;musicTick()},620)}
function startMusic(){const c=audio();if(!c)return false;musicOn=true;if(musicTimer)clearTimeout(musicTimer);c.resume().then(()=>{if(!musicOn)return;musicBus.gain.setTargetAtTime(musicVolume,c.currentTime,.12);musicTick()}).catch(()=>{});persist();syncUI();return true}
function stopMusic(){musicOn=false;if(musicTimer)clearTimeout(musicTimer);musicTimer=null;if(ctx&&musicBus)musicBus.gain.setTargetAtTime(0,ctx.currentTime,.18);persist();syncUI()}
function syncUI(){const b=document.getElementById("audioMusicToggle");if(b)b.textContent=musicOn?"♫ إيقاف الموسيقى":"♫ تشغيل الموسيقى";const m=document.getElementById("musicVolume"),s=document.getElementById("sfxVolume");if(m)m.value=Math.round(musicVolume*100);if(s)s.value=Math.round(sfxVolume*100)}
window.playBattleSound=function(kind="attack"){const c=audio();if(!c||sfxVolume<=0)return;c.resume();const n=c.currentTime+.015;if(kind==="ultimate"){tone(82,n,.65,.42,sfxBus,"sawtooth");tone(164,n+.12,.85,.32,sfxBus,"triangle");tone(329,n+.2,.55,.2,sfxBus,"sine");return}if(kind==="dodge"){tone(660,n,.16,.16,sfxBus,"sine");tone(880,n+.08,.2,.12,sfxBus,"triangle");return}if(kind==="block"){tone(145,n,.24,.26,sfxBus,"square");tone(390,n+.025,.16,.1,sfxBus,"sine");return}if(kind==="crit"){tone(120,n,.38,.3,sfxBus,"sawtooth");tone(540,n+.04,.3,.2,sfxBus,"triangle");return}tone(210,n,.2,.2,sfxBus,"triangle");tone(95,n+.03,.28,.22,sfxBus,"sawtooth")};
document.getElementById("audioMusicToggle")?.addEventListener("click",()=>musicOn?stopMusic():startMusic());
document.getElementById("musicVolume")?.addEventListener("input",e=>{musicVolume=Math.max(0,Math.min(1,Number(e.target.value)/100));if(ctx&&musicBus)musicBus.gain.setTargetAtTime(musicOn?musicVolume:0,ctx.currentTime,.08);persist()});
document.getElementById("sfxVolume")?.addEventListener("input",e=>{sfxVolume=Math.max(0,Math.min(1,Number(e.target.value)/100));if(ctx&&sfxBus)sfxBus.gain.setTargetAtTime(sfxVolume,ctx.currentTime,.08);persist()});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&musicTimer){clearTimeout(musicTimer);musicTimer=null}else if(!document.hidden&&musicOn&&ctx&&ctx.state==="running")musicTick()});
document.addEventListener("pointerdown",()=>{const c=audio();if(c&&c.state==="suspended")c.resume().then(()=>{if(musicOn)musicTick()}).catch(()=>{})},{once:true,passive:true});
syncUI();
})();