import {readFileSync} from "node:fs";
import assert from "node:assert/strict";
import {runInNewContext} from "node:vm";
const html=readFileSync("index.html","utf8");
const start=html.indexOf("const ENEMY_DECK_HISTORY_KEY="),end=html.indexOf("function startMatch(",start);
assert.ok(start>=0&&end>start,"Balanced enemy lineup generator must exist");
const helper=html.slice(start,end),roles=["دفاع","دعم","تحكم","هجوم","مراوغة","قوة"];
const cards=Array.from({length:30},(_,i)=>({id:"c"+String(i+1).padStart(2,"0"),hp:20+i,max:20+i,atk:4+(i%8),cost:1+(i%3),role:roles[i%roles.length]}));
const storage=new Map();let shuffleCount=0;
const context={cardPool:cards,localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},shuffle:items=>{const shift=shuffleCount++%items.length;return [...items.slice(shift),...items.slice(0,shift)]},freshCard:card=>({...card,hp:card.max,shield:0,skip:0,used:false}),freshBotMainHero:(name,level)=>({id:"main-hero",name,hp:10+2*(level-1),max:10+2*(level-1),rpgLevel:level,atk:5+(level-1)}),freshBotRpgUnit:(card,level)=>({...card,hp:10+2*(level-1),max:10+2*(level-1),rpgLevel:level,atk:card.atk+(level-1)}),window:{makeRandomArenaBotHero:()=>({id:"main-hero",name:"خصم تجريبي",hp:10,max:10})}};
runInNewContext(helper+"\nthis.build=buildFreshEnemyDeck;this.key=enemyDeckKey;",context);
const playerDeck=[{id:"main-hero",atk:5,role:"البطل الرئيسي",rpgLevel:1},...cards.slice(0,4).map(c=>({...c,rpgLevel:1}))],playerIds=new Set(playerDeck.slice(1).map(card=>card.id));
const first=context.build(playerIds,playerDeck),second=context.build(playerIds,playerDeck);
for(const deck of [first,second]){assert.equal(deck.length,5);assert.equal(deck[0].id,"main-hero");const level=deck[0].rpgLevel;assert.ok(level===1||level===2,"opponent must be at average team level or one level above/below");assert.ok(deck.every(unit=>unit.rpgLevel===level));assert.ok(deck.every(unit=>unit.max===10+2*(level-1)));const cardsOnly=deck.slice(1);assert.equal(cardsOnly.length,4);assert.equal(new Set(cardsOnly.map(card=>card.id)).size,4);assert.ok(cardsOnly.every(card=>!playerIds.has(card.id)));assert.ok(cardsOnly.some(card=>/دفاع|ثبات|حماية|تحصين|عملاق/.test(card.role)));assert.ok(cardsOnly.some(card=>/دعم|شفاء|حكمة/.test(card.role)));assert.ok(cardsOnly.some(card=>Number(card.atk)>=8));}
assert.notEqual(context.key(first.slice(1)),context.key(second.slice(1)),"Normal opponents must rotate their four-card lineups");
const mixedDeck=playerDeck.map((unit,i)=>({...unit,rpgLevel:i<2?1:2})),mixed=context.build(playerIds,mixedDeck);assert.ok(mixed.every(unit=>unit.rpgLevel===1||unit.rpgLevel===2),"fractional average levels must never produce an opponent more than one level away");
assert.match(html,/function enemyDeckBalanceScore\(/);assert.match(html,/buildFreshEnemyDeck\(playerIds,playerDeck\)/);assert.match(html,/teamLevel=.*playerDeck\.reduce/);assert.match(html,/freshBotMainHero/);assert.match(html,/freshBotRpgUnit/);
assert.match(readFileSync("modes.js","utf8"),/playerTeamLevel\(\)/);
console.log("Enemy lineup invariants passed: every normal CPU team has five heroes at average team level ±1, balanced unique cards and rotation.");
