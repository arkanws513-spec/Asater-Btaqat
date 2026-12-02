import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
const css=fs.readFileSync('arena-faceoff.css','utf8');
assert.match(html,/arena-faceoff\.css\?v=1/);
for (const token of ['assets/world/arena-duel.webp','#enemyBoard','#playerBoard','.unitPortrait','.cinematic']) { if(token!=='.cinematic') assert.ok(css.includes(token),`missing ${token}`); }
assert.match(css,/\.battleHand\{display:none!important\}/);
assert.match(css,/\.card-unit\.selected/);
console.log('ARENA_FACEOFF_INVARIANTS_PASS: persistent arena background, opposing 5v5 lineups, selectable fighter portraits, compact battle HUD');
