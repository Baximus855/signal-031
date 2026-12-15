const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. Verify all 4 stages have rectangular grids
assert.strictEqual(levels.STAGE_GRIDS.length, 4, 'Must have 4 stages');
for (let i = 0; i < 4; i++) {
  const st = levels.getStage(i);
  assert.strictEqual(st.h, 14, 'Stage height');
  assert.strictEqual(st.w, 22, 'Stage width');
}

// 2. Auto-pickup on run-over (without pressing action!)
const s = sim.createState(0);
s.stage.player.x = s.stage.wrench.x + 0.5;
s.stage.player.y = s.stage.wrench.y + 0.5;
sim.step(s, { right: true });
assert.strictEqual(s.stage.player.hasWrench, true, 'Wrench must auto-pickup on run-over');

// 3. Hedge resistance vs open floor speed during ALERT
const sDrag = sim.createState(0);
sDrag.stage.player.x = 2.1; sDrag.stage.player.y = 10.5; // inside hedge (2,10)
sim.step(sDrag, { right: true });
const hedgeDelta = sDrag.stage.player.x - 2.1;
sDrag.alertPhase = 'ALERT'; sDrag.alertTimer = 10;
sDrag.stage.player.x = 5.1; sDrag.stage.player.y = 11.5; // open concrete
sim.step(sDrag, { right: true });
const openAlertDelta = sDrag.stage.player.x - 5.1;
assert.ok(openAlertDelta > hedgeDelta * 1.6, 'Open floor must stay fast during ALERT while hedges apply drag');

// 4. Guards shoot bullets and damage player HP on sight
const sShot = sim.createState(0);
sShot.stage.guards[0].x = 8.5; sShot.stage.guards[0].y = 9.5; sShot.stage.guards[0].face = 0; sShot.stage.guards[0].fireCd = 0;
sShot.stage.player.x = 10.5; sShot.stage.player.y = 9.5;
for (let i = 0; i < 15; i++) sim.step(sShot, {});
assert.strictEqual(sShot.alertPhase, 'ALERT', 'Guard seeing player triggers ALERT');
assert.ok(sShot.stage.player.hp < 100, 'Guard gunfire must damage player LIFE');

// 5. Dropped magazine is consumed after reading (no infinite loop)
const sMag = sim.createState(0);
sMag.stage.player.x = 7.5; sMag.stage.player.y = 9.5; sMag.stage.player.face = 0;
sim.step(sMag, { action: true });
assert.strictEqual(sMag.stage.droppedMags.length, 1);
sMag.stage.guards[0].x = sMag.stage.droppedMags[0].x; sMag.stage.guards[0].y = sMag.stage.droppedMags[0].y;
sMag.stage.player.x = 1.5; sMag.stage.player.y = 1.5;
sim.step(sMag, {});
assert.strictEqual(sMag.stage.guards[0].mode, 'reading');
for (let i = 0; i < 160; i++) sim.step(sMag, {});
assert.strictEqual(sMag.stage.droppedMags.length, 0, 'Magazine must be consumed after guard reads it');
assert.strictEqual(sMag.stage.guards[0].mode, 'patrol', 'Guard resumes patrol');

// 6. Stage progression & Stage 4 hub gate
s.stage.player.x = s.stage.exit.x + 0.5; s.stage.player.y = s.stage.exit.y + 0.5;
sim.step(s, {});
assert.strictEqual(s.stageIndex, 1, 'Stage 1 exit advances to Stage 2');

const s4 = sim.createState(3);
s4.stage.player.x = s4.stage.terminal.x + 0.5; s4.stage.player.y = s4.stage.terminal.y + 0.5;
sim.step(s4, { action: true });
assert.strictEqual(s4.won, false, 'Stage 4 terminal must stay locked before Neural Hub link');
s4.stage.player.x = s4.stage.neuralHub.x + 0.5; s4.stage.player.y = s4.stage.neuralHub.y + 0.5;
sim.step(s4, { action: true });
assert.strictEqual(s4.stage.neuralHub.linked, true);
s4.stage.player.x = s4.stage.terminal.x + 0.5; s4.stage.player.y = s4.stage.terminal.y + 0.5;
sim.step(s4, { action: true });
assert.strictEqual(s4.needleTriggered, true);
assert.strictEqual(s4.won, true);

// 7. Browser VM execution check on built part5.html (no require)
const html = fs.readFileSync(path.join(__dirname, '..', 'part5.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.strictEqual(scripts.length, 7);
let drawCalls = 0;
const mockGl = {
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
  texParameteri: () => {}, enable: () => {}, disable: () => {}, depthFunc: () => {},
  blendFunc: () => {}, clearColor: () => {}, viewport: () => {}, clear: () => {},
  depthMask: () => {}, enableVertexAttribArray: () => {}, vertexAttribPointer: () => {},
  uniformMatrix4fv: () => {}, uniform1f: () => {}, uniform3f: () => {},
  uniform1i: () => {}, activeTexture: () => {}, drawArrays: () => { drawCalls++; }
};
const mock2d = { fillRect: () => {}, beginPath: () => {}, moveTo: () => {}, arc: () => {}, closePath: () => {}, fill: () => {}, fillText: () => {} };
const els = {};
for (const id of ['gl','radar','stageTag','modeTag','mute','hand','restart','hpFill','hpVal','alertBadge','gearBar','radarWrap','caption','controls','stick','knob','act','tap','fire','crouch','title','start','end','endKicker','endTitle','endText','again','damageFlash','braveNote']) {
  const classes = new Set(id === 'end' ? ['hidden'] : []);
  const listeners = {};
  els[id] = {
    id, width: 360, height: 640, textContent: '', className: '', style: {},
    classList: { add: c => classes.add(c), remove: c => classes.delete(c), has: c => classes.has(c) },
    setAttribute: () => {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    click: () => { (listeners.click || []).forEach(fn => fn({})); },
    getContext: (k) => k === '2d' ? mock2d : (k === 'webgl' ? mockGl : null)
  };
}
const ctx = vm.createContext({
  console, Math, Float32Array, Uint8Array, Number, Boolean, String, Array, Object,
  innerWidth: 412, innerHeight: 915, performance: { now: () => 1000 },
  addEventListener: () => {}, requestAnimationFrame: () => {},
  document: { getElementById: (id) => els[id] || null }
});
ctx.window = ctx; ctx.globalThis = ctx;
for (const code of scripts) vm.runInContext(code, ctx);
assert.strictEqual(ctx.S031.main.getRenderer().mode, 'GL1');
assert.ok(drawCalls > 100, '3D scene must draw');
els.start.click();
assert.strictEqual(els.title.classList.has('hidden'), true);
console.log('ALL TESTS PASSED - 4 Stages, Auto-Pickup, Gunfire, Hedges, GL1 drawCalls:', drawCalls);
