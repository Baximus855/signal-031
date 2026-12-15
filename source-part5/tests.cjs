const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const levels = require('./levels.js');
const sim = require('./sim.js');

// 1. Difficulty profiles: EASY (18 DMG, radar cones) vs REALISTIC (50 DMG 2-hit KIA, no radar cones)
const sEasy = sim.createState(0, null, 'easy');
const sReal = sim.createState(0, null, 'realistic');
assert.strictEqual(sEasy.diffCfg.guardDamage, 18);
assert.strictEqual(sReal.diffCfg.guardDamage, 50);
assert.strictEqual(sEasy.diffCfg.radarCones, true);
assert.strictEqual(sReal.diffCfg.radarCones, false);
assert.strictEqual(sReal.diffCfg.radarJamEvasion, true);

// Realistic 2-hit lethality test
sReal.stage.guards[0].x = 8.5; sReal.stage.guards[0].y = 9.5; sReal.stage.guards[0].face = 0; sReal.stage.guards[0].fireCd = 0;
sReal.stage.player.x = 10.5; sReal.stage.player.y = 9.5;
for (let i = 0; i < 35; i++) sim.step(sReal, {});
assert.strictEqual(sReal.lost, true, 'Realistic mode must drop player in 2 shots');

// 2. Running Toss Decoy flies in arc, lands ahead, and attracts guard
const sToss = sim.createState(0, null, 'easy');
sToss.stage.player.x = 6.5; sToss.stage.player.y = 9.5; sToss.stage.player.face = 0;
sim.step(sToss, { right: true, action: true });
assert.strictEqual(sToss.stage.thrownDecoys.length, 1, 'Decoy should enter flight immediately while running');
for (let i = 0; i < 12; i++) sim.step(sToss, { right: true });
assert.strictEqual(sToss.stage.thrownDecoys.length, 0, 'Decoy should land cleanly');
assert.strictEqual(sToss.stage.droppedMags.length, 1);
assert.ok(sToss.stage.droppedMags[0].x > 8.5, 'Tossed decoy must land well ahead of player');

// 3. Stage 2 Codec reveal uses Vesper (not on title screen)
const sCodec = sim.createState(0, { hp: 100, hasWrench: true, hasWeapon: false, ammo: 0, mags: 1, intelCount: 0 }, 'easy');
sCodec.stage.player.x = sCodec.stage.exit.x + 0.5; sCodec.stage.player.y = sCodec.stage.exit.y + 0.5;
sim.step(sCodec, {});
assert.strictEqual(sCodec.stageIndex, 1);
assert.ok(sCodec.codec.text.includes('Vesper'), 'Stage 2 Codec transmission must reveal Vesper');
assert.ok(sCodec.codec.timer > 4, 'Codec banner must stay visible');

// 4. Browser VM check: No Vesper spoiler on title card, dual-thumb pointerdown while steering, camera snap on RETRY STAGE
const html = fs.readFileSync(path.join(__dirname, '..', 'part5.html'), 'utf8');
const titleSection = html.slice(html.indexOf('id="title"'), html.indexOf('id="objModal"'));
assert.strictEqual(titleSection.toLowerCase().includes('vesper'), false, 'Title screen must not spoil Vesper before Codec reveal');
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
const ids = ['gl','radar','stageTag','diffTag','modeTag','mute','hand','restart','objBtn','hpFill','hpVal','alertBadge','gearBar','radarWrap','codecBar','codecFreq','codecText','caption','controls','touchPad','stick','knob','act','tap','fire','crouch','peek','title','tabBrief','tabObj','paneBrief','paneObj','titleObjList','diffEasy','diffReal','diffDesc','sec0','sec1','sec2','sec3','choiceWrap','choiceSever','choiceSeize','finaleWrap','finaleEpilogue','stingerMsg','endActions','toTitle','objModal','liveObjList','closeObj','start','end','endKicker','endTitle','endText','again','damageFlash','braveNote','audioHint'];
for (const id of ids) {
  const initHidden = ['end','objModal','codecBar','choiceWrap','finaleWrap'].includes(id);
  const initActive = id === 'tabBrief' || id === 'paneBrief' || id === 'diffEasy';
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
  innerWidth: 412, innerHeight: 915, performance: { now: () => 1000 },
  addEventListener: () => {}, requestAnimationFrame: () => {}, setInterval: () => 1, setTimeout: () => 1,
  document: { getElementById: (id) => els[id] || null }
});
ctx.window = ctx; ctx.globalThis = ctx;
for (const code of scripts) vm.runInContext(code, ctx);

// Select REALISTIC, start, steer with thumb 1, toss decoy with thumb 2 (pointerdown) simultaneously
els.diffReal.click();
els.start.click();
assert.strictEqual(ctx.S031.main.getState().difficulty, 'realistic');
els.touchPad.fire('pointerdown', { pointerId: 1, clientX: 120, clientY: 500 });
els.touchPad.fire('pointermove', { pointerId: 1, clientX: 175, clientY: 500 });
els.act.fire('pointerdown', { pointerId: 2, preventDefault: () => {}, stopPropagation: () => {} });
ctx.S031.main.frame(1060);
assert.strictEqual(ctx.S031.main.getState().stage.thrownDecoys.length, 1, 'Dual-thumb pointerdown must toss decoy while steering');

// Move player far NE, die, tap RETRY STAGE, verify camera snaps back to spawn immediately
const stLive = ctx.S031.main.getState();
stLive.stage.player.x = 19.5; stLive.stage.player.y = 2.5;
for (let k = 0; k < 25; k++) ctx.S031.main.getRenderer().render(stLive);
assert.ok(ctx.S031.main.getRenderer().getCam().z < 6.0);
stLive.lost = true;
els.again.click();
assert.ok(ctx.S031.main.getRenderer().getCam().z > 11.5, 'RETRY STAGE must snap camera straight to spawn');
assert.strictEqual(ctx.S031.main.getState().difficulty, 'realistic', 'RETRY STAGE must keep selected difficulty');

// Peek lean, camera zoom-out, and corner head exposure tests
const sPeek = sim.createState(0, null, 'realistic');
sPeek.stage.lights = [];
sPeek.stage.guards[1].x = 19.5; sPeek.stage.guards[1].y = 1.5;
sPeek.stage.guards[2].x = 19.5; sPeek.stage.guards[2].y = 1.5;
sPeek.stage.guards[0].x = 7.5; sPeek.stage.guards[0].y = 6.5; sPeek.stage.guards[0].face = Math.PI; sPeek.stage.guards[0].waypoints = [{ x: 7.5, y: 6.5 }];
sPeek.stage.player.x = 5.6; sPeek.stage.player.y = 5.6; sPeek.stage.player.face = Math.PI * 0.5;
for (let i = 0; i < 6; i++) sim.step(sPeek, {});
assert.strictEqual(sPeek.alertPhase, 'CLEAR', 'Tucked behind corner wall must stay hidden');
const pinnedY = sPeek.stage.player.y;
for (let i = 0; i < 12; i++) sim.step(sPeek, { peek: true, down: true });
assert.strictEqual(sPeek.stage.player.y, pinnedY, 'Feet must stay pinned while peeking');
assert.ok(sPeek.stage.player.peekY > pinnedY + 0.4, 'Head must lean forward past corner');
assert.strictEqual(sPeek.alertPhase, 'ALERT', 'Leaning head into guard red beam must get spotted');

const sHedgePeek = sim.createState(0, null, 'realistic');
sHedgePeek.stage.player.x = 2.5; sHedgePeek.stage.player.y = 10.5; sHedgePeek.stage.player.face = 0;
sHedgePeek.stage.guards[0].x = 4.5; sHedgePeek.stage.guards[0].y = 10.5; sHedgePeek.stage.guards[0].face = Math.PI; sHedgePeek.stage.guards[0].waypoints = [{ x: 4.5, y: 10.5 }];
for (let i = 0; i < 10; i++) sim.step(sHedgePeek, { peek: true });
assert.strictEqual(sHedgePeek.alertPhase, 'CLEAR', 'Hedge peek must not break foliage cover');

const camBefore = ctx.S031.main.getRenderer().getCam().high;
els.peek.fire('pointerdown', { pointerId: 9, preventDefault: () => {}, stopPropagation: () => {} });
for (let k = 1; k <= 8; k++) ctx.S031.main.frame(1100 + k * 40);
assert.ok(ctx.S031.main.getRenderer().getCam().high > camBefore + 0.8, 'Holding PEEK must zoom camera out');
els.peek.fire('pointerup', { pointerId: 9 });
console.log('PEEK TESTS PASSED');


// Sector S4 jump -> win -> Choice -> Side-B finale -> Play Again
els.sec3.click();
els.start.click();
const sFin = ctx.S031.main.getState();
assert.strictEqual(sFin.stageIndex, 3, 'Sector S4 jump must start on Stage 4');
sFin.stage.neuralHub.linked = true;
sFin.stage.guards[2].x = 5.5; sFin.stage.guards[2].y = 5.5;
sFin.stage.player.x = sFin.stage.terminal.x + 0.5;
sFin.stage.player.y = sFin.stage.terminal.y + 0.5;
els.act.fire('pointerdown', { preventDefault: () => {}, stopPropagation: () => {} });
ctx.S031.main.frame(1600);
assert.strictEqual(sFin.won, true);
assert.strictEqual(els.choiceWrap.classList.contains('hidden'), false, 'Choice screen must appear on win');
els.choiceSever.click();
assert.strictEqual(els.finaleWrap.classList.contains('hidden'), false, 'Finale credits + stinger must appear');
assert.ok(els.stingerMsg.textContent.includes('Part VI'));
console.log('FINALE + SECTOR TESTS PASSED');

console.log('ALL TESTS PASSED - Vesper Codec, Easy/Realistic, Dual-Thumb Toss Decoy, Retry Camera Snap, GL1 drawCalls:', drawCalls);
