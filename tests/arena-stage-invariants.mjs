import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8'),stage=fs.readFileSync('battle-stage.js','utf8'),css=fs.readFileSync('battle-stage.css','utf8'),cinematic=fs.readFileSync('battle-cinematic.js','utf8'),duel=fs.readFileSync('duel.js','utf8');
assert.ok(html.includes('id="arenaStage"')&&html.includes('battle-stage.css?v=4')&&html.includes('battle-stage.js?v=2')&&html.includes('battle-cinematic.js?v=5'));
assert.ok(html.includes('renderArenaStage(state,selectPlayer,selectTarget)'));
assert.ok(stage.includes('assets/battle/characters/')&&stage.includes('arenaEnemyLineup')&&stage.includes('arenaPlayerLineup')&&stage.includes('b.addEventListener("click"'));
assert.ok(css.includes('assets/battle/arena-showdown.webp')&&css.includes('#arenaEnemyLineup{left:0}')&&css.includes('#arenaPlayerLineup{right:0}')&&css.includes('direction:ltr'));
assert.ok(cinematic.includes('assets/battle/fx/impact-fire.webp')&&cinematic.includes('بووووم!'));
assert.ok(duel.includes('state.energy=Math.max(0,state.energy-a.cost)')&&html.includes('function readyPlayerCards(){return readyCards(state.player);}'));
assert.ok(!html.includes('state.energy<a.cost'));
const sprites=['hero-blueflame','hero-lightning','hero-sun','hero-stormbeast','hero-illusion','foe-star','foe-time','foe-night','foe-life','foe-void'];
for(const n of sprites){const p='assets/battle/characters/'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>15000,'too-small '+p);}
for(const n of ['fire','ice','lightning','shadow']){const p='assets/battle/fx/impact-'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>10000);}
assert.ok(fs.statSync('assets/battle/arena-showdown.webp').size>30000);
console.log('ARENA_STAGE_INVARIANTS_PASS: generated arena, ten fighter cutouts, four effects, opposing teams, touch selection, non-blocking basic attacks');
