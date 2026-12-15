const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. 4 stages rectangular check
assert.strictEqual(levels.STAGE_GRIDS.length, 4);
for (let i = 0; i < 4; i++) {
  const st = levels.getStage(i);
  assert.strictEqual(st.h, 14);
  assert.strictEqual(st.w, 22);
}

// 2. Stealth CQC neck break -> drag body -> hide in hedge
const sCqc = sim.createState(0);
sCqc.stage.guards[0].x = 7.5; sCqc.stage.guards[0].y = 9.5; sCqc.stage.guards[0].face = 0;
sCqc.stage.player.x = 6.7; sCqc.stage.player.y = 9.5; sCqc.stage.player.face = 0;
assert.strictEqual(sim.getNearbyPrompt(sCqc).label, 'BREAK NECK', 'Behind guard must prompt BREAK NECK');
sim.step(sCqc, { action: true });
assert.strictEqual(sCqc.stage.guards[0].mode, 'dead', 'Neck break eliminates guard silently');
assert.strictEqual(sCqc.alertPhase, 'CLEAR', 'Neck break must stay silent');
assert.strictEqual(sim.getNearbyPrompt(sCqc).label, 'DRAG BODY');
sim.step(sCqc, { action: true });
assert.strictEqual(sCqc.stage.player.draggingGuardId, 0, 'Player should now drag body');
// Move into hedge tile (2, 10)
sCqc.stage.player.x = 2.5; sCqc.stage.player.y = 10.5;
sim.step(sCqc, {});
assert.strictEqual(sim.getNearbyPrompt(sCqc).label, 'HIDE BODY', 'Inside hedge must prompt HIDE BODY');
sim.step(sCqc, { action: true });
assert.strictEqual(sCqc.stage.player.draggingGuardId, null);
assert.strictEqual(sCqc.stage.guards[0].bodyHidden, true, 'Body concealed in hedge');

// 3. Unhidden body spotted -> HIGH ALERT + HEDGE SWEEP
const sBody = sim.createState(0);
sBody.stage.guards[0].mode = 'dead'; sBody.stage.guards[0].x = 9.5; sBody.stage.guards[0].y = 9.5; sBody.stage.guards[0].bodyHidden = false;
sBody.stage.guards[1].x = 7.0; sBody.stage.guards[1].y = 9.5; sBody.stage.guards[1].face = 0;
sBody.stage.player.x = 2.5; sBody.stage.player.y = 10.5; // safely hidden in hedge
sim.step(sBody, {});
assert.strictEqual(sBody.alertPhase, 'ALERT', 'Unhidden body must trigger HIGH ALERT');
assert.ok(sBody.hedgeSweepTimer > 15, 'Unhidden body must trigger hedge sweep');

// 4. Guards BFS-return away from hedge after EVASION/CAUTION clears + caption resets
const sRet = sim.createState(0);
sRet.stage.guards[1].x = 3.5; sRet.stage.guards[1].y = 11.5; // pulled down near SW bush
sRet.stage.guards[1].mode = 'alert';
sRet.alertPhase = 'EVASION'; sRet.alertTimer = 0.05;
sRet.stage.player.x = 2.5; sRet.stage.player.y = 10.5; // hidden in hedge
for (let i = 0; i < 160; i++) sim.step(sRet, {});
assert.strictEqual(sRet.alertPhase, 'CLEAR', 'Alert must clear after countdown');
assert.ok(sRet.stage.caption.includes('All clear'), 'Caption must clear instead of sticking on EVASION');
assert.ok(sRet.stage.guards[1].y < 9.5, 'Guard must route around walls back north toward original patrol post');

// 5. Stage 3 unavoidable Vault Breaker gunshot opens Blast Gate & triggers squad chase
const s3 = sim.createState(2, { hp: 100, hasWrench: true, hasWeapon: true, ammo: 6, mags: 1, intelCount: 1 });
assert.strictEqual(levels.tileAt(s3.stage, 3, 4), 7, 'Stage 3 vault gate starts locked');
s3.stage.player.x = 3.5; s3.stage.player.y = 5.5; s3.stage.player.face = 0;
sim.step(s3, { fire: true });
for (let i = 0; i < 15; i++) sim.step(s3, {});
assert.strictEqual(s3.stage.breaker.broken, true, 'Shooting breaker blows it open');
assert.strictEqual(levels.tileAt(s3.stage, 3, 4), 0, 'Blown breaker opens NW Blast Gate');
assert.strictEqual(s3.alertPhase, 'ALERT', 'Blowing breaker draws full squad chase');

// 6. Browser VM check: silver hero SVG, Objectives tab, audio unlock, GL1 drawCalls
const html = fs.readFileSync(path.join(__dirname, '..', 'part5.html'), 'utf8');
assert.ok(html.includes('id="heroArt"'), 'Loading screen must include original silver/black operative SVG');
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
els.tabObj.click();
assert.ok(oscStarts > 0, 'Briefing music unlocked');
assert.ok(els.titleObjList.innerHTML.includes('Vault Breaker'));
console.log('ALL TESTS PASSED - CQC Neck Break, Body Drag/Hide, Hedge Sweep, Patrol BFS Return, Stage 3 Breaker, Silver Hero UI, GL1 drawCalls:', drawCalls);
