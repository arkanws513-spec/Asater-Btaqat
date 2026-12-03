import { readFileSync } from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const html = readFileSync("index.html", "utf8");
const modes = readFileSync("modes.js", "utf8");
const duel = readFileSync("duel.js", "utf8");
const helper = html.match(/function escapeGameHTML\(value\)\{[^\n]+\}/);
assert.ok(helper, "shared HTML escaping helper must exist");
const escapeHTML = vm.runInNewContext("(" + helper[0].replace(/^function escapeGameHTML/, "function") + ")");
assert.equal(
  escapeHTML(`<img src=x onerror="alert(1)">'&`),
  "&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&#39;&amp;"
);
const unitStart = html.indexOf("function unitHtml(");
const handStart = html.indexOf("function handCardHtml(", unitStart);
const renderStart = html.indexOf("function render()", handStart);
assert.ok(unitStart >= 0 && handStart > unitStart && renderStart > handStart);
assert.match(html.slice(unitStart, handStart), /escapeGameHTML\(u\.name\)/);
assert.match(html.slice(handStart, renderStart), /escapeGameHTML\(u\.name\)/);
assert.match(modes, /escapeGameHTML\(profile\.mainHero\?\.name\|\|'بطلي'\)/);
assert.match(modes, /replace\(\/\[\\u0000-\\u001f\\u007f\]\/g,""\)/);
assert.match(duel, /escapeHTML\(u\.name\)/);
assert.match(duel, /escapeHTML\(finisherName\)/);
console.log("USER_CONTENT_SECURITY_PASS: player-controlled hero names are normalized and HTML-escaped across arena, hand, tower and duel views");
