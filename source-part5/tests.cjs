const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. Verify all 4 stages
assert.strictEqual(levels.STAGE_GRIDS.length, 4);
for (let i = 0; i < 4; i++) {
  const st = levels.getStage(i);
  assert.strictEqual(st.h, 14);
  assert.strictEqual(st.w, 22);
}

// 2. Auto-pickup on run-over
const s = sim.createState(0);
s.stage.player.x = s.stage.wrench.x + 0.5;
s.stage.player.y = s.stage.wrench.y + 0.5;
sim.step(s, { right: true });
assert.strictEqual(s.stage.player.hasWrench, true);

// 3. Guard damage increased (+40% -> 28 per shot) & full squad BFS convergence around walls
assert.strictEqual(sim.GUARD_DAMAGE, 28, 'Guard damage should be 28 (+40%)');
const sSquad = sim.createState(0);
// Guard 0 spots player in row 9; Guard 1 is far away on row 3 behind walls
sSquad.stage.guards[0].x = 8.5; sSquad.stage.guards[0].y = 9.5; sSquad.stage.guards[0].face = 0; sSquad.stage.guards[0].fireCd = 0;
sSquad.stage.player.x = 10.5; sSquad.stage.player.y = 9.5;
const g1StartDist = Math.hypot(sSquad.stage.guards[1].x - 10.5, sSquad.stage.guards[1].y - 9.5);
for (let i = 0; i < 60; i++) sim.step(sSquad, {});
assert.strictEqual(sSquad.alertPhase, 'ALERT');
assert.strictEqual(sSquad.stage.guards[1].mode, 'alert', 'Remote guard must mobilize on alarm');
assert.strictEqual(sSquad.stage.guards[2].mode, 'alert', 'Flank guard must mobilize on alarm');
const g1EndDist = Math.hypot(sSquad.stage.guards[1].x - 10.5, sSquad.stage.guards[1].y - 9.5);
assert.ok(g1EndDist < g1StartDist - 1.5, 'Remote guard must BFS-navigate around walls to converge');
assert.ok(sSquad.stage.player.hp <= 72, 'Single shot must deal 28+ damage');

// 4. Stage progression & Stage 4 hub gate
s.stage.player.x = s.stage.exit.x + 0.5; s.stage.player.y = s.stage.exit.y + 0.5;
sim.step(s, {});
assert.strictEqual(s.stageIndex, 1);

const s4 = sim.createState(3);
s4.stage.player.x = s4.stage.terminal.x + 0.5; s4.stage.player.y = s4.stage.terminal.y + 0.5;
sim.step(s4, { action: true });
assert.strictEqual(s4.won, false);
s4.stage.player.x = s4.stage.neuralHub.x + 0.5; s4.stage.player.y = s4.stage.neuralHub.y + 0.5;
sim.step(s4, { action: true });
s4.stage.player.x = s4.stage.terminal.x + 0.5; s4.stage.player.y = s4.stage.terminal.y + 0.5;
sim.step(s4, { action: true });
assert.strictEqual(s4.won, true);

// 5. Browser VM execution check: GL1, wall cutaway, floating joystick anywhere, title->stealth music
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
for (const id of ['gl','radar','stageTag','modeTag','mute','hand','restart','hpFill','hpVal','alertBadge','gearBar','radarWrap','caption','controls','touchPad','stick','knob','act','tap','fire','crouch','title','start','end','endKicker','endTitle','endText','again','damageFlash','braveNote','audioHint']) {
  const classes = new Set(id === 'end' ? ['hidden'] : []);
  const listeners = {};
  els[id] = {
    id, width: 360, height: 640, textContent: '', className: '', style: {},
    classList: {
      add: c => classes.add(c), remove: c => classes.delete(c), has: c => classes.has(c),
      toggle: (c, f) => f ? classes.add(c) : classes.delete(c)
    },
    setAttribute: () => {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener: (ev, fn) => { (listeners[ev] = listeners[ev] || []).push(fn); },
    fire: (ev, payload) => { (listeners[ev] || []).forEach(fn => fn(payload || {})); },
    click: () => { (listeners.click || []).forEach(fn => fn({})); },
    getContext: (k) => k === '2d' ? mock2d : (k === 'webgl' ? mockGl : null)
  };
}
const ctx = vm.createContext({
  console, Math, Float32Array, Uint8Array, Int16Array, Number, Boolean, String, Array, Object,
  innerWidth: 412, innerHeight: 915, performance: { now: () => 1000 },
  addEventListener: () => {}, requestAnimationFrame: () => {}, setInterval: () => 1, setTimeout: () => 1,
  document: { getElementById: (id) => els[id] || null }
});
ctx.window = ctx; ctx.globalThis = ctx;
for (const code of scripts) vm.runInContext(code, ctx);
assert.strictEqual(ctx.S031.main.getRenderer().mode, 'GL1');
assert.strictEqual(ctx.S031.main.getAudio().getTrack(), 'TITLE', 'Loading screen must play TITLE track');
assert.ok(ctx.S031.main.getRenderer().getCutaway(10, 13) < 0.9, 'South foreground wall must cut away immediately');
els.start.click();
assert.strictEqual(ctx.S031.main.getAudio().getTrack(), 'STEALTH', 'Starting mission must switch to STEALTH track');
const startX = ctx.S031.main.getState().stage.player.x;
els.touchPad.fire('pointerdown', { pointerId: 7, clientX: 200, clientY: 420 });
els.touchPad.fire('pointermove', { pointerId: 7, clientX: 255, clientY: 420 });
ctx.S031.main.frame(1080);
assert.ok(ctx.S031.main.getState().stage.player.x > startX + 0.1, 'Floating touch anywhere must move player');
console.log('ALL TESTS PASSED - Cutaway Walls, +40% Damage, BFS Squad Convergence, Floating Stick, 4-Track Music, GL1 drawCalls:', drawCalls);
