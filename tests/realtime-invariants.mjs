import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const js = fs.readFileSync("realtime.js", "utf8");
const html = fs.readFileSync("realtime.html", "utf8");
const css = fs.readFileSync("realtime.css", "utf8");

const resize = js.match(/function resize\(\)\{([\s\S]*?)\}\r?\nwindow\.addEventListener\('resize'/);
assert.ok(resize, "responsive canvas resize handler must exist");
assert.match(resize[1], /oldW=W,oldH=H/, "resize must retain the previous canvas dimensions");
assert.match(resize[1], /const sx=W\/oldW,sy=H\/oldH/, "resize must calculate independent horizontal and vertical scale factors");
assert.match(resize[1], /actor\.x\*=sx;actor\.y\*=sy/, "heroes must preserve their relative positions after rotation");
assert.match(resize[1], /item\.x\*=sx;item\.y\*=sy/, "units and combat effects must remain aligned after rotation");
assert.match(resize[1], /turrets\[3\]\.x=W\*\.82;turrets\[3\]\.y=H\*\.3/, "all turrets must be repositioned for the new canvas size");

assert.doesNotMatch(js, /world\.spawn/, "remove the old friendly-spawn timer that never created a unit");
assert.match(js, /const movementKeys=new Set\(\['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'\]\)/, "desktop keyboard controls must support arrows and WASD");
assert.match(js, /moveLength>1\?1\/moveLength:1/, "diagonal keyboard movement must be normalized");
assert.match(js, /window\.addEventListener\('blur',\(\)=>keys\.clear\(\)\)/, "held movement keys must clear when the game loses focus");
assert.ok(js.indexOf("const stickEl=$('stick'),knob=$('knob'),keys=new Set()") < js.lastIndexOf("requestAnimationFrame(frame)"), "input state must be initialized before the game loop starts");

assert.match(html, /<a class="back" href="index\.html"/, "the real-time game must provide a working return link");
assert.match(html, /realtime\.css\?v=2/, "the revised stylesheet must bypass stale browser caches");
assert.match(html, /realtime\.js\?v=2/, "the revised game script must bypass stale browser caches");
assert.match(html, /id="hint" role="status" aria-live="polite"/, "game instructions and status updates must be announced accessibly");
assert.match(html, /الأسهم أو WASD/, "mobile and desktop movement instructions must be visible");
assert.match(css, /\.game\{[^}]*min-height:100dvh/, "the game shell must fit short mobile viewports");
assert.doesNotMatch(css, /min-height:600px/, "a fixed 600px minimum must not force overflow on short phones");

// Run the real game loop with a minimal browser surface to verify rotation and keyboard movement.
let canvasWidth = 360, canvasHeight = 640;
const listeners = new Map();
const context2d = new Proxy({}, {
  get(target, key) {
    if (!(key in target)) target[key] = () => {};
    return target[key];
  },
  set(target, key, value) { target[key] = value; return true; }
});
class FakeElement {
  constructor(id) {
    this.id = id;
    this.style = {};
    this.dataset = {};
    this.textContent = "";
    this.disabled = false;
    this.listeners = {};
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.buttons = [];
    Object.defineProperty(this, "innerHTML", {
      get: () => this._html || "",
      set: value => {
        this._html = value;
        this.buttons = [...String(value).matchAll(/data-card="([^"]+)"/g)].map(match => {
          const button = new FakeElement("card-" + match[1]);
          button.dataset.card = match[1];
          return button;
        });
      }
    });
  }
  addEventListener(name, callback) { this.listeners[name] = callback; }
  querySelectorAll() { return this.buttons; }
  getBoundingClientRect() {
    return this.id === "arena"
      ? { width: canvasWidth, height: canvasHeight, left: 0, top: 0 }
      : { width: 116, height: 126, left: 0, top: 0 };
  }
  setPointerCapture() {}
  getContext() { return context2d; }
}
const ids = ["arena","cards","hint","energyText","energyBar","homeHp","homeBar","enemyHp","enemyBar","timer","skillBtn","pauseBtn","stick","knob","resultIcon","resultTitle","resultText","result"];
const elements = Object.fromEntries(ids.map(id => [id, new FakeElement(id)]));
const canvas = elements.arena;
const windowObject = {
  devicePixelRatio: 2,
  addEventListener(name, callback) {
    const list = listeners.get(name) || [];
    list.push(callback);
    listeners.set(name, list);
  }
};
const documentObject = {
  getElementById(id) { return elements[id] || (elements[id] = new FakeElement(id)); },
  querySelectorAll(selector) { return selector === ".card[data-card]" ? elements.cards.buttons : []; }
};
const source = js.replace(/\}\)\(\);\s*$/, "window.__audit={resize,update,world,hero,botHero,turrets,keys,summon};})();");
assert.notEqual(source, js, "test harness must expose internal game state without changing production code");
vm.runInNewContext(source, {
  document: documentObject,
  window: windowObject,
  requestAnimationFrame() {},
  Math,
  console
});
const game = windowObject.__audit;
assert.equal(game.hero.x, 180, "initial hero position should use the initial canvas width");
game.summon("guard");
assert.equal(game.world.units.length, 1, "the player should be able to summon a unit");
const oldUnitX = game.world.units[0].x;
canvasWidth = 640;
canvasHeight = 360;
listeners.get("resize")[0]();
assert.ok(Math.abs(game.hero.x - 320) < 0.001, "hero must stay centered after portrait-to-landscape rotation");
assert.ok(Math.abs(game.hero.y - 295.2) < 0.1, "hero vertical position must scale with the new canvas height");
assert.ok(Math.abs(game.botHero.y - 72) < 0.001, "enemy hero must scale with the new canvas height");
assert.ok(Math.abs(game.world.units[0].x - oldUnitX * (640 / 360)) < 0.001, "summoned units must retain their relative positions");
assert.ok(Math.abs(game.turrets[0].x - 115.2) < 0.001 && Math.abs(game.turrets[0].y - 252) < 0.001, "friendly turrets must be repositioned");
assert.ok(Math.abs(game.turrets[3].x - 524.8) < 0.001 && Math.abs(game.turrets[3].y - 108) < 0.001, "enemy turrets must be repositioned");

const startX = game.hero.x;
game.keys.add("d");
game.update(0.1);
assert.ok(game.hero.x > startX, "D key must move the hero to the right");
game.keys.clear();
const diagonalStart = { x: game.hero.x, y: game.hero.y };
game.keys.add("d");
game.keys.add("s");
game.update(0.1);
const diagonalDistance = Math.hypot(game.hero.x - diagonalStart.x, game.hero.y - diagonalStart.y);
assert.ok(Math.abs(diagonalDistance - 17.5) < 0.01, "diagonal movement must not be faster than straight movement");

console.log("REALTIME_GAME_AUDIT_PASS: live rotation, hero/unit/turret scaling, keyboard movement, diagonal speed, mobile viewport, accessibility and navigation");
