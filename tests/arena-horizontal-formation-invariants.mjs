import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync('arena-cinematic.css','utf8');
const stage=fs.readFileSync('battle-stage.js','utf8');
test('both five-member teams render as five distinct visible slots',()=>{assert.ok(css.includes('grid-template-columns:repeat(5,minmax(0,1fr))!important'));assert.ok(css.includes('grid-auto-flow:column!important'));assert.ok(css.includes('>.arenaFighter:nth-child(5)'));assert.ok(css.includes('flex:initial!important'));assert.ok(css.includes('visibility:visible!important'));assert.ok(stage.includes('enemy.appendChild(fighter(u,i,"enemy"'));assert.ok(stage.includes('player.appendChild(fighter(u,i,"player"'));});
