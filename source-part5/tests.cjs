const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. 4 stages + auto-pickup + +40% guard damage + BFS convergence
assert.strictEqual(levels.STAGE_GRIDS.length, 4);
assert.strictEqual(sim.GUARD_DAMAGE, 28);
const s = sim.createState(0);
s.stage.player.x = s.stage.wrench.x + 0.5;
s.stage.player.y = s.stage.wrench.y + 0.5;
sim.step(s, { right: true });
assert.strictEqual(s.stage.player.hasWrench, true);

const sSquad = sim.createState(0);
sSquad.stage.guards[0].x = 8.5; sSquad.stage.guards[0].y = 9.5; sSquad.stage.guards[0].face = 0; sSquad.stage.guards[0].fireCd = 0;
sSquad.stage.player.x = 10.5; sSquad.stage.player.y = 9.5;
const g1StartDist = Math.hypot(sSquad.stage.guards[1].x - 10.5, sSquad.stage.guards[1].y - 9.5);
for (let i = 0; i < 60; i++) sim.step(sSquad, {});
assert.strictEqual(sSquad.alertPhase, 'ALERT');
assert.ok(Math.hypot(sSquad.stage.guards[1].x - 10.5, sSquad.stage.guards[1].y - 9.5) < g1StartDist - 1.5);
assert.ok(sSquad.stage.player.hp <= 72);

// 2. Browser VM check: Objectives tab, Live Obj modal pause/resume, click audio unlock, GL1 + cutaway + stick
const html = fs.readFileSync(path.join(__dirname, '..', 'part5.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
assert.strictEqual(scripts.length, 7);

let drawCalls = 0, oscStarts = 0;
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

class MockAudioContext {
  constructor() { this.state = 'suspended'; this.currentTime = 0; this.sampleRate = 44100; this.destination = {}; }
  resume() { this.state = 'running'; return { then: fn => { fn(); return { catch: () => {} }; } }; }
  createGain() { return { gain: { value: 1, setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} }, connect: () => {} }; }
  createOscillator() { return { type: 'sine', frequency: { value: 440, setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} }, connect: () => {}, start: () => { oscStarts++; }, stop: () => {} }; }
  createBiquadFilter() { return { type: 'lowpass', frequency: { setValueAtTime: () => {} }, connect: () => {} }; }
  createBuffer(c, len) { return { getChannelData: () => new Float32Array(len) }; }
  createBufferSource() { return { buffer: null, connect: () => {}, start: () => {}, stop: () => {} }; }
}

const els = {};
const ids = ['gl','radar','stageTag','modeTag','mute','hand','restart','objBtn','hpFill','hpVal','alertBadge','gearBar','radarWrap','caption','controls','touchPad','stick','knob','act','tap','fire','crouch','title','tabBrief','tabObj','paneBrief','paneObj','titleObjList','objModal','liveObjList','closeObj','start','end','endKicker','endTitle','endText','again','damageFlash','braveNote','audioHint'];
for (const id of ids) {
  const initHidden = id === 'end' || id === 'objModal';
  const initActive = id === 'tabBrief' || id === 'paneBrief';
  const classes = new Set([...(initHidden ? ['hidden'] : []), ...(initActive ? ['active'] : [])]);
  const listeners = {};
  els[id] = {
    id, width: 360, height: 640, textContent: '', innerHTML: '', className: '', style: {},
    classList: {
      add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c),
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
  AudioContext: MockAudioContext,
  innerWidth: 412, innerHeight: 915, performance: { now: () => 1000 },
  addEventListener: () => {}, requestAnimationFrame: () => {}, setInterval: () => 1, setTimeout: () => 1,
  document: { getElementById: (id) => els[id] || null }
});
ctx.window = ctx; ctx.globalThis = ctx;
for (const code of scripts) vm.runInContext(code, ctx);

assert.strictEqual(ctx.S031.main.getRenderer().mode, 'GL1');
assert.strictEqual(ctx.S031.main.getAudio().getTrack(), 'TITLE');
assert.ok(els.titleObjList.innerHTML.includes('Dossier 1'), 'Loading screen must populate Objectives list');
els.tabObj.click();
assert.strictEqual(els.paneObj.classList.contains('active'), true, 'Objectives tab must open on loading screen');
assert.strictEqual(ctx.S031.main.getAudio().isUnlocked(), true, 'Clicking Objectives tab must unlock TITLE music');
assert.ok(oscStarts > 0, 'TITLE music must schedule audible oscillators immediately');

els.start.click();
assert.strictEqual(ctx.S031.main.getAudio().getTrack(), 'STEALTH');
els.objBtn.click();
assert.strictEqual(ctx.S031.main.isPaused(), true, 'In-game Obj button must pause and show live checklist');
assert.strictEqual(els.objModal.classList.contains('hidden'), false);
els.closeObj.click();
assert.strictEqual(ctx.S031.main.isPaused(), false);
console.log('ALL TESTS PASSED - Title Music Unlock, Objectives Tab, Live Checklist, GL1 drawCalls:', drawCalls);
