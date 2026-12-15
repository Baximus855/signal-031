const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. Gameplay logic checks
const st0 = levels.getStage(0);
assert.strictEqual(levels.hasClearLos(st0, 2.5, 9.5, 6.5, 9.5), true, 'Open row 9 should have clear LOS');

const s = sim.createState();
sim.step(s, { tap: true });
assert.strictEqual(s.stage.pulse, null, 'Tap blocked without wrench');

s.stage.player.x = s.stage.wrench.x + 0.5;
s.stage.player.y = s.stage.wrench.y + 0.5;
sim.step(s, { action: true });
assert.strictEqual(s.stage.player.hasWrench, true, 'Should pick up wrench');

s.stage.guards[0].x = 7.5; s.stage.guards[0].y = 7.5;
sim.step(s, { tap: true });
assert.strictEqual(s.stage.guards[0].mode, 'investigate', 'Wrench tap near rail should pull guard');

s.stage.player.x = s.stage.weaponCache.x + 0.5;
s.stage.player.y = s.stage.weaponCache.y + 0.5;
sim.step(s, { action: true });
assert.strictEqual(s.stage.player.hasWeapon, true, 'Should scavenge sidearm');
const heat0 = s.suspicion;
sim.step(s, { fire: true });
assert.ok(s.suspicion > heat0, 'Firing weapon should increase suspicion');

s.stage.player.x = s.stage.dossiers[0].x + 0.5;
s.stage.player.y = s.stage.dossiers[0].y + 0.5;
sim.step(s, { action: true });
assert.strictEqual(s.stage.player.intelCount, 1, 'Should recover ONYX dossier');

s.stage.player.x = s.stage.terminal.x + 0.5;
s.stage.player.y = s.stage.terminal.y + 0.5;
sim.step(s, { action: true });
assert.strictEqual(s.needleTriggered, true, 'Terminal engages Needle-Point.wav');
assert.strictEqual(s.won, true, 'Terminal wins stealth slice');

// 2. Built part5.html structure & browser VM execution check (no require!)
const html = fs.readFileSync(path.join(__dirname, '..', 'part5.html'), 'utf8');
assert.strictEqual((html.match(/<head>/g) || []).length, 1, 'Single <head>');
assert.strictEqual((html.match(/<\/head>/g) || []).length, 1, 'Single </head>');
assert.strictEqual((html.match(/<body>/g) || []).length, 1, 'Single <body>');
assert.strictEqual((html.match(/<\/body>/g) || []).length, 1, 'Single </body>');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.strictEqual(scripts.length, 7, 'Expected 7 embedded scripts');

let drawCalls = 0;
function makeMockGl() {
  return {
    VERTEX_SHADER: 1, FRAGMENT_SHADER: 2, COMPILE_STATUS: 3, LINK_STATUS: 4,
    ARRAY_BUFFER: 5, STATIC_DRAW: 6, TEXTURE_2D: 7, RGBA: 8, UNSIGNED_BYTE: 9,
    TEXTURE_MIN_FILTER: 10, TEXTURE_MAG_FILTER: 11, NEAREST: 12,
    TEXTURE_WRAP_S: 13, TEXTURE_WRAP_T: 14, REPEAT: 15,
    DEPTH_TEST: 16, LEQUAL: 17, CULL_FACE: 18, BLEND: 19,
    SRC_ALPHA: 20, ONE_MINUS_SRC_ALPHA: 21, COLOR_BUFFER_BIT: 22, DEPTH_BUFFER_BIT: 23,
    FLOAT: 24, TEXTURE0: 25, TRIANGLES: 26,
    createShader: () => ({}), shaderSource: () => {}, compileShader: () => {},
    getShaderParameter: () => true, createProgram: () => ({}),
    attachShader: () => {}, linkProgram: () => {}, getProgramParameter: () => true,
    useProgram: () => {}, getAttribLocation: () => 0, getUniformLocation: () => ({}),
    createBuffer: () => ({}), bindBuffer: () => {}, bufferData: () => {},
    createTexture: () => ({}), bindTexture: () => {}, texImage2D: () => {},
    texParameteri: (t, p, v) => { assert.ok(typeof p === 'number' && typeof v === 'number', 'Valid GL enum'); },
    enable: () => {}, disable: () => {}, depthFunc: () => {}, blendFunc: () => {},
    clearColor: () => {}, viewport: () => {}, clear: () => {}, depthMask: () => {},
    enableVertexAttribArray: () => {}, vertexAttribPointer: () => {},
    uniformMatrix4fv: () => {}, uniform1f: () => {}, uniform3f: () => {},
    uniform1i: () => {}, activeTexture: () => {},
    drawArrays: () => { drawCalls++; }
  };
}
const mock2d = { fillRect: () => {}, beginPath: () => {}, moveTo: () => {}, arc: () => {}, closePath: () => {}, fill: () => {} };
const els = {};
for (const id of ['gl','radar','modeTag','mute','hand','restart','susDot','susVal','susLabel','gearBar','radarWrap','caption','controls','stick','knob','act','tap','fire','crouch','title','start','end','endKicker','endTitle','endText','again']) {
  const classes = new Set(id === 'end' ? ['hidden'] : []);
  const listeners = {};
  els[id] = {
    id, width: 360, height: 640, textContent: '', className: '', style: {},
    classList: { add: c => classes.add(c), remove: c => classes.delete(c), has: c => classes.has(c) },
    setAttribute: () => {},
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    click: () => { (listeners.click || []).forEach(fn => fn({})); },
    getContext: (kind) => kind === '2d' ? mock2d : (kind === 'webgl' ? makeMockGl() : null)
  };
}
const ctx = vm.createContext({
  console, Math, Float32Array, Uint8Array, Number, Boolean, String, Array, Object,
  innerWidth: 412, innerHeight: 915,
  performance: { now: () => 1000 },
  addEventListener: () => {},
  requestAnimationFrame: () => {},
  document: { getElementById: (id) => els[id] || null }
});
ctx.window = ctx; ctx.globalThis = ctx;
for (const code of scripts) vm.runInContext(code, ctx);
assert.strictEqual(ctx.S031.main.getRenderer().mode, 'GL1', 'Browser should boot in WebGL1 mode');
assert.ok(drawCalls > 40, 'WebGL1 should draw 3D scene on load');
els.start.click();
assert.strictEqual(els.title.classList.has('hidden'), true, 'Start button should hide title overlay');
ctx.S031.main.frame(1050);
console.log('ALL TESTS PASSED — GL1 drawCalls:', drawCalls);
