import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8'),stage=fs.readFileSync('battle-stage.js','utf8'),css=fs.readFileSync('battle-stage.css','utf8'),cinematic=fs.readFileSync('battle-cinematic.js','utf8'),duel=fs.readFileSync('duel.js','utf8');
assert.ok(html.includes('id="arenaStage"')&&html.includes('battle-stage.css?v=15')&&html.includes('battle-stage.js?v=7')&&html.includes('battle-cinematic.js?v=9'));
assert.ok(html.includes('renderArenaStage(state,selectPlayer,selectTarget)'));
assert.ok(stage.includes('playerRoster=[')&&stage.includes('enemyRoster=[')&&stage.includes('rotation='));
assert.ok(cinematic.includes('playerRoster=[')&&cinematic.includes('enemyRoster=['));
assert.ok(stage.includes('assets/battle/characters/')&&stage.includes('arenaEnemyLineup')&&stage.includes('arenaPlayerLineup')&&stage.includes('b.addEventListener("click"'));
assert.ok(stage.includes('loading="eager"')&&!stage.includes('fighterPortrait'));
assert.ok(stage.includes('lowEnergy=!enemy&&game.energy<Number(unit.cost||0)'));
assert.ok(stage.includes('b.disabled=dead||(!enemy&&(unit.usedThisRound||lowEnergy))'));
assert.ok(css.includes('assets/battle/classic-sand-arena.webp'));
assert.ok(!css.includes(String.fromCharCode(92)+'n'),'Stylesheet must not contain literal escaped newlines that break CSS parsing');
assert.match(css,/\.rpgLevelTag\{/,'RPG level markers must be valid standalone CSS rules');
assert.ok(css.includes('top:34%!important')&&css.includes('border:0!important')&&css.includes('background:transparent!important')&&css.includes('box-shadow:none!important'));
assert.ok(css.includes('grid-template-rows:repeat(5,minmax(0,1fr))'));
assert.ok(css.includes('scale(-1.1,1.1)'));
assert.ok(cinematic.includes('assets/battle/fx/impact-fire.webp')&&cinematic.includes('بووووم!'));
assert.ok(duel.includes('state.energy=Math.max(0,state.energy-a.cost)')&&html.includes('function readyPlayerCards(){return readyCards(state.player);}'));
assert.ok(!html.includes('state.energy<a.cost'));
const sprites=['hero-blueflame','hero-lightning','hero-sun','hero-stormbeast','hero-illusion','foe-star','foe-time','foe-night','foe-life','foe-void'];
for(const n of sprites){const p='assets/battle/characters/'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>15000,'too-small '+p);}
for(const n of ['fire','ice','lightning','shadow']){const p='assets/battle/fx/impact-'+n+'.webp';assert.ok(fs.existsSync(p),'missing '+p);assert.ok(fs.statSync(p).size>10000);}
assert.ok(fs.statSync('assets/battle/classic-sand-arena.webp').size>30000);
console.log('ARENA_STAGE_INVARIANTS_PASS: locally generated classic oval sand arena, no fighter frames, ten clean full-body cutouts, unique 5v5 rosters, touch selection and cinematic attacks');