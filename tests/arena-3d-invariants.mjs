import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const root=process.cwd();
const stage=fs.readFileSync(path.join(root,"battle-stage.js"),"utf8");
const css=fs.readFileSync(path.join(root,"battle-stage.css"),"utf8");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const renderer=fs.readFileSync(path.join(root,"battle-3d.js"),"utf8");
test("true 3D arena renderer is wired with a local Three.js runtime",()=>{
  assert.match(html,/assets\/vendor\/three\.min\.js/);
  assert.match(html,/battle-3d\.js\?v=/);
  assert.ok(fs.existsSync(path.join(root,"assets/vendor/three.min.js")));
  assert.match(renderer,/new THREE\.WebGLRenderer/);
  assert.match(renderer,/new THREE\.OrthographicCamera/);
});
test("ten selectable fighters receive individual 3D mesh rigs and elemental palettes",()=>{
  assert.match(renderer,/function makeFighter/);
  assert.match(renderer,/MeshStandardMaterial/);
  assert.match(renderer,/hero-blueflame/);
  assert.match(renderer,/foe-void/);
  assert.match(renderer,/arenaFighter/);
  assert.match(stage,/arena3dRefresh/);
});
test("3D canvas preserves labels, hit targets, reduced-risk fallback and mobile scaling",()=>{
  assert.match(css,/arena3dCanvas/);
  assert.match(css,/arena3dReady/);
  assert.match(renderer,/webgl-unavailable/);
  assert.match(renderer,/setPixelRatio\(Math\.min\(window\.devicePixelRatio\|\|1,1\.5\)\)/);
  assert.match(css,/pointer-events:none/);
  assert.match(css,/fighterName/);
  assert.match(css,/fighterHealth/);
});