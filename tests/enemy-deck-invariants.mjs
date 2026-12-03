import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { runInNewContext } from "node:vm";
const html=readFileSync("index.html","utf8");
const helper=html.match(/const ENEMY_DECK_HISTORY_KEY=[\s\S]*?return chosen\.map\(freshCard\);\r?\n}/);
assert.ok(helper,"The balanced enemy-deck generator must exist");
const roles=["دفاع","دعم","تحكم","هجوم","مراوغة","قوة"];
const cards=Array.from({length:30},(_,i)=>({id:"c"+String(i+1).padStart(2,"0"),hp:20+i,max:20+i,atk:4+(i%8),cost:1+(i%3),role:roles[i%roles.length]}));
const storage=new Map();let shuffleCount=0;
const context={
 cardPool:cards,
 localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
 shuffle:items=>{const shift=shuffleCount++%items.length;return [...items.slice(shift),...items.slice(0,shift)]},
 freshCard:card=>({...card,hp:card.max,shield:0,skip:0,used:false})
};
runInNewContext(helper[0],context);
const playerDeck=cards.slice(0,5),playerIds=new Set(playerDeck.map(card=>card.id));
const first=context.buildFreshEnemyDeck(playerIds,playerDeck);
const second=context.buildFreshEnemyDeck(playerIds,playerDeck);
for(const deck of [first,second]){
 assert.equal(deck.length,5);
 assert.equal(new Set(deck.map(card=>card.id)).size,5);
 assert.ok(deck.every(card=>!playerIds.has(card.id)));
 assert.ok(deck.some(card=>/دفاع|ثبات|حماية|تحصين|عملاق/.test(card.role)),"Enemy formation should include a defensive answer");
 assert.ok(deck.some(card=>/دعم|شفاء|حكمة/.test(card.role)),"Enemy formation should include support diversity");
 assert.ok(deck.some(card=>Number(card.atk)>=8),"Enemy formation should retain a burst threat");
}
assert.notEqual(context.enemyDeckKey(first),context.enemyDeckKey(second),"A new normal encounter must not repeat the previous opponent lineup");
assert.match(html,/function enemyDeckBalanceScore\(/,"Enemy formation scoring must reward role diversity and counters");
assert.match(html,/buildFreshEnemyDeck\(playerIds,playerDeck\)/,"Enemy selection must account for the player's formation");
assert.match(html,/function startMatch\(mode="normal"\)/);
assert.match(html,/startMatch\("normal"\)/);
assert.match(readFileSync("modes.js","utf8"),/startMatch\("bot"\)/);
console.log("Enemy deck balance invariants passed: role diversity, counter picks, unique cards and recent-lineup rotation.");
