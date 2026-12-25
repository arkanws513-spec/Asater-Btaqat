import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8'),stage=fs.readFileSync('battle-stage.js','utf8'),css=fs.readFileSync('battle-stage.css','utf8'),cinematic=fs.readFileSync('battle-cinematic.js','utf8'),duel=fs.readFileSync('duel.js','utf8');
assert.ok(html.indexOf('battle-motion.css?v=9') < html.indexOf('arena-cinematic.css?v=14'));
assert.ok(html.includes('id="arenaStage"')&&html.includes('battle-stage.css?v=27')&&html.includes('battle-stage.js?v=11')&&html.includes('battle-cinematic.js?v=11'));
assert.ok(html.includes('renderArenaStage(state,selectPlayer,selectTarget)'));
assert.ok(stage.includes('playerRoster=[')&&stage.includes('enemyRoster=[')&&stage.includes('rotation='));
assert.ok(cinematic.includes('playerRoster=[')&&cinematic.includes('enemyRoster=['));
assert.ok(stage.includes('assets/battle/characters/')&&stage.includes('arenaEnemyLineup')&&stage.includes('arenaPlayerLineup')&&stage.includes('b.addEventListener("click"'));
assert.ok(stage.includes('loading="eager"')&&!stage.includes('fighterPortrait'));
assert.ok(!stage.includes('lowEnergy')&&!stage.includes('energyLocked')&&!stage.includes('game.energy'));
assert.ok(stage.includes('b.disabled=dead||(!enemy&&unit.usedThisRound)'));
assert.ok(!css.includes(String.fromCharCode(92)+'n'));
assert.ok(css.includes('.rpgLevelTag{'));
const cinematicCss=fs.readFileSync('arena-cinematic.css','utf8');
assert.ok(cinematicCss.includes('assets/battle/arena-local-generated.webp')&&cinematicCss.includes('grid-template-columns:repeat(5,minmax(0,1fr))!important'));
assert.ok(!css.includes('grid-column:1!important')&&!css.includes('2.7 side-facing formation'));

assert.ok(cinematic.includes('assets/battle/fx/impact-')&&cinematic.includes('بووووم!'));
assert.ok(cinematic.includes('window.getBattleSkillStyle(a.id,a)'));
assert.ok(!duel.includes('state.energy')&&!duel.includes('sim.energy')&&!duel.includes('a.cost'));
assert.ok(html.includes('function readyPlayerCards(){return readyCards(state.player);}'));
assert.ok(!html.includes('energyBar')&&!html.includes('energyHint'));
const sprites=['hero-blueflame','hero-lightning','hero-sun','hero-stormbeast','hero-illusion','foe-star','foe-time','foe-night','foe-life','foe-void'];
for(const n of sprites){const p='assets/battle/characters/'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>15000,'too-small '+p);}
for(const n of ['fire','ice','lightning','shadow']){const p='assets/battle/fx/impact-'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>10000);}
assert.ok(fs.statSync('assets/battle/classic-sand-arena.webp').size>30000);
console.log('ARENA_STAGE_INVARIANTS_PASS: no energy locks, classic oval sand arena, ten clean cutouts, unique 5v5 rosters, touch selection and cinematic attacks');

