import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const css = fs.readFileSync(new URL('../arena-cinematic.css', import.meta.url), 'utf8');
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('cinematic arena stylesheet is loaded after the base battle stage', () => {
  assert.match(html, /battle-stage\.css\?v=25[\s\S]*arena-cinematic\.css\?v=1/);
});
test('both complete teams remain visible in opposing mobile lineups', () => {
  assert.match(css, /#arenaEnemyLineup[\s\S]*#arenaPlayerLineup/);
  assert.match(css, /grid-template-rows:repeat\(5,minmax\(0,1fr\)\)/);
  assert.match(css, /width:49\.5%/);
});
test('the arena uses a subtle perspective camera and a cinematic foreshortened floor', () => {
  assert.match(css, /perspective\(1400px\) rotateX\(1\.35deg\)/);
  assert.match(css, /clip-path:polygon\(13% 0,87% 0,100% 100%,0 100%\)/);
  assert.match(css, /repeating-radial-gradient/);
});
test('teams face each other without replacing character artwork', () => {
  assert.match(css, /#arenaEnemyLineup \.fighterBody>img\{transform:scaleX\(-1\)!important\}/);
  assert.match(css, /#arenaPlayerLineup \.fighterBody>img\{transform:none!important\}/);
  assert.doesNotMatch(css, /assets\/cards\/|procedural|canvas/);
});
test('reduced-motion preference remains supported', () => {
  assert.match(css, /prefers-reduced-motion:reduce/);
});
