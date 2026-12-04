import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../arena-cinematic.css', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const stage = fs.readFileSync(new URL('../battle-stage.js', import.meta.url), 'utf8');

test('cinematic arena stylesheet is loaded after the base battle stage', () => {
  assert.ok(html.includes('battle-stage.css?v=25'));
  assert.ok(html.includes('arena-cinematic.css?v=10'));
  assert.ok(html.indexOf('battle-stage.css?v=25') < html.indexOf('arena-cinematic.css?v=10'));
});
test('both complete teams remain visible in opposing horizontal five-member ranks', () => {
  assert.ok(css.includes('#battleScreen #arenaEnemyLineup{top:13%'));
  assert.ok(css.includes('#battleScreen #arenaPlayerLineup{top:auto!important;bottom:13%'));
  assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))'));
  assert.ok(stage.includes('game.enemy.forEach'));
  assert.ok(stage.includes('game.player.forEach'));
});
test('arena uses a direct overhead camera with the complete background visible', () => {
  const overhead = css.slice(css.lastIndexOf('/* True overhead'));
  assert.ok(overhead.includes('transform:none!important'));
  assert.ok(overhead.includes('assets/battle/arena-local-generated.webp'));
  assert.ok(overhead.includes('border:0!important;border-radius:0!important'));
  assert.ok(overhead.includes('#battleScreen .arenaStage:after{display:none!important}'));
  assert.ok(!/perspective\([^)]*\)|rotateX\(/.test(overhead));
});
test('teams face each other while retaining the original interactive character artwork', () => {
  assert.ok(css.includes('#battleScreen #arenaEnemyLineup .fighterBody>img{transform:scaleX(-1)!important}'));
  assert.ok(css.includes('#battleScreen #arenaPlayerLineup .fighterBody>img{transform:none!important}'));
  assert.ok(stage.includes("characters/'+sprite+'.webp?v=2"));
  assert.ok(stage.includes('b.addEventListener("click"'));
  assert.doesNotMatch(css, /assets\/cards\/|procedural|canvas/);
});
test('reduced-motion preference remains supported', () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
});
