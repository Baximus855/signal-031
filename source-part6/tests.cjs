'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const part6Html = fs.readFileSync(path.join(rootDir, 'part6.html'), 'utf8');

// 1. HTML, Group Labels & Canon Copy
assert.ok(part6Html.includes('SIGNAL 031 / VI : THE STANDARD'), 'Title missing');
assert.ok(part6Html.includes('1·BLD') && part6Html.includes('2·ARMY') && part6Html.includes('3·HVY'), 'Control group labels missing');
assert.ok(part6Html.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Exact motto 1 missing');
assert.ok(part6Html.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Exact motto 2 missing');
assert.ok(part6Html.includes('Needle-Point.wav') && part6Html.includes('Side-B.wav'), 'WAV tracks missing');
assert.ok(part6Html.includes('Sarah?') && part6Html.includes("We've been waiting for you."), 'POV stinger lines missing');
assert.ok(!part6Html.includes('\u2014'), 'Em dash found in part6.html');
console.log('1. HTML, GROUP LABELS & CANON COPY TESTS PASSED');

require('./story.js');
require('./audio.js');
require('./sim.js');
require('./draw.js');
require('./main.js');
const S = globalThis.S031P6;

// 2. Builder Queuing, Repair/Resume & Non-Stalling Tank Movement
const sim = S.createSim('commander');
sim.state.credits = 5000;
const b1 = sim.state.units.find(u => u.team === 'player' && u.isBuilder);
assert.ok(b1, 'Starting builder exists');

const ext1 = sim.placeBuilding('extractor', 640, 1520);
assert.strictEqual(ext1.ok, true, 'Extractor 1 placed');
assert.strictEqual(b1.buildTargetId, ext1.building.id, 'Builder 1 assigned to Extractor 1');

const ext2 = sim.placeBuilding('extractor', 1160, 1520);
assert.strictEqual(ext2.ok, true, 'Extractor 2 placed');
assert.strictEqual(ext2.queued, true, 'Extractor 2 queues when only Builder is busy');
assert.strictEqual(b1.buildTargetId, ext1.building.id, 'Builder 1 stays locked on Extractor 1');
assert.ok(b1.buildQueue.includes(ext2.building.id), 'Extractor 2 queued on Builder 1');

b1.x = 640; b1.y = 1560;
for (let i = 0; i < 240; i++) sim.step(0.1);
assert.strictEqual(ext1.building.built, true, 'Extractor 1 finished');
assert.strictEqual(ext2.building.built, true, 'Builder 1 finished queued Extractor 2');

ext1.building.hp = 200;
assert.strictEqual(sim.dispatchBuilder(ext1.building.id).ok, true, 'dispatchBuilder repairs damaged Extractor');

const tank = sim.state.units.find(u => u.team === 'player' && u.type === 'tank');
const enemyTurret = sim.state.buildings.find(b => b.team === 'enemy' && b.type === 'turret');
tank.hp = tank.maxHp;
tank.x = enemyTurret.x;
tank.y = enemyTurret.y + 150;
sim.state.selectedIds = [tank.id];
sim.issueOrder(enemyTurret.x, enemyTurret.y + 380);
assert.strictEqual(tank.forceMove, true, 'Direct ground order sets forceMove');
const startY = tank.y;
for (let i = 0; i < 15; i++) sim.step(0.1);
assert.ok(tank.y > startY + 80, 'Tank keeps moving on direct order under fire');
console.log('2. BUILDER QUEUE, REPAIR & NON-STALLING TANK MOVE TESTS PASSED');

// 3. Sequential Intercepts (1 -> 2 -> 3) & Anchor Spire
const relays = sim.state.buildings.filter(b => b.team === 'enemy' && b.type === 'relay');
const order = [
  relays.find(r => r.sector === 'gamma'),
  relays.find(r => r.sector === 'beta'),
  relays.find(r => r.sector === 'alpha')
];
const firedIntercepts = [];
for (const r of order) {
  r.hp = 10;
  sim.state.projectiles.push({
    team: 'player', kind: 'shell', x: r.x, y: r.y, tx: r.x, ty: r.y,
    vx: 0, vy: 0, dmg: 50, splash: 0, targetId: r.id, ttl: 1
  });
  sim.step(0.05).filter(e => e.type === 'relay_destroyed').forEach(e => firedIntercepts.push(e.intercept));
}
assert.deepStrictEqual(firedIntercepts, [1, 2, 3], 'Intercepts always fire 1 -> 2 -> 3');
assert.strictEqual(sim.state.weaponsCold, true, 'Weapons cold at 3/3 relays');
console.log('3. SEQUENTIAL INTERCEPTS & WEAPONS-COLD TESTS PASSED');

// 4. Zero-Bleed Audio, Builder-Only Sidebar & 20s POV Stinger
let lastMusicGain = null;
const playedTracks = [];
globalThis.AudioContext = function MockAC() {
  this.state = 'running'; this.currentTime = 1; this.sampleRate = 44100; this.destination = {};
  this.createGain = () => ({
    gain: { value: 1, cancelScheduledValues: () => {}, setValueAtTime: v => { lastMusicGain = v; }, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, setTargetAtTime: () => {} },
    connect: () => {}
  });
  this.createOscillator = () => ({ type: 'sine', frequency: { setValueAtTime: () => {} }, connect: () => {}, start: () => {}, stop: () => {} });
  this.createBiquadFilter = () => ({ type: 'lowpass', Q: { value: 1 }, frequency: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} }, connect: () => {} });
  this.createBuffer = (c, l) => ({ getChannelData: () => new Float32Array(l) });
  this.createBufferSource = () => ({ buffer: null, connect: () => {}, start: () => {}, stop: () => {} });
};
globalThis.Audio = function MockAudio(src) {
  this.src = src; this.currentTime = 0; this.volume = 1; this.loop = false;
  this.play = () => { playedTracks.push(src); return Promise.resolve(); };
  this.pause = () => {};
};

function makeEl(id) {
  const initHidden = ['buildInfo','placeBar','interceptOverlay','defeatOverlay','spireOverlay','protocolWrap','endingOverlay','stingerTriggerBtn','stingerOverlay','stingerActions'].includes(id);
  const classes = new Set(initHidden ? ['hidden'] : []);
  const listeners = {};
  let _html = '';
  const el = {
    id, textContent: '', disabled: false, style: {}, className: '', children: [],
    get innerHTML() { return _html; },
    set innerHTML(v) { _html = v; if (v === '') el.children.length = 0; },
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      toggle: (c, f) => (f === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (f ? classes.add(c) : classes.delete(c))),
      contains: c => classes.has(c)
    },
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    click: () => { if (listeners.click) listeners.click({}); },
    appendChild: ch => { el.children.push(ch); return ch; }
  };
  return el;
}

const ids = [
  'tacCanvas','miniCanvas','hudCredits','hudRelays','hudPower','zoomBtn','muteBtn','commsStrip','commsTag','commsText',
  'buildInfo','biName','biDesc','biStats','selBar','selName','selDetail','placeBar','placeOk','placeNo',
  'sideActions','grp1','grp2','grp3','briefOverlay','briefContText','modeCommander','modeSkirmish','startBtn',
  'interceptOverlay','intKicker','intTitle','intMeta','intBody','intImpact','intCloseBtn',
  'defeatOverlay','retryDefeatBtn','spireOverlay','spireDialog','spireActions','spireNextBtn','protocolWrap',
  'btnEndingA','btnEndingB','fillA','fillB','tagA','tagB','endingOverlay','endingCard','endKicker','endTitle',
  'endNarrative','endMotto','stingerTriggerBtn','replayChoiceBtn','replayPartBtn','hubBtn',
  'stingerOverlay','stingerCanvas','stingerSub','stingerLine','stingerQuote','stingerActions',
  'stingerReplayChoice','stingerReplayPart','stingerHub'
];
const elMap = {};
ids.forEach(id => { elMap[id] = makeEl(id); });
const mockDoc = { getElementById: id => elMap[id] || null, createElement: () => makeEl('dyn') };
const mockWin = { location: { search: '?v5=seize', href: '' }, devicePixelRatio: 1, requestAnimationFrame: () => 1, cancelAnimationFrame: () => {} };

const app = S.initApp(mockDoc, mockWin);
app.startMission();
const getSideTexts = () => elMap.sideActions.children.map(c => c.textContent || (c.children[0] && c.children[0].textContent) || '');

assert.ok(getSideTexts().includes('BUILD'), 'BUILD menu visible when Builder selected');
elMap.grp2.click();
assert.strictEqual(getSideTexts().includes('BUILD'), false, 'BUILD menu hidden when combat army selected');
assert.ok(getSideTexts().includes('BUILDERS'), 'Quick BUILDERS switcher visible when army selected');

app.openSpire(false);
app.advanceSpire(); app.advanceSpire(); app.advanceSpire();
assert.strictEqual(lastMusicGain, 0, 'Needle-Point.wav zeroes synth bus');
app.executeEnding('B');
assert.ok(playedTracks.includes('./Side-B.wav'), 'Side-B.wav plays on Ending B');
elMap.stingerTriggerBtn.click();
app.renderStingerFrame(5.4);
assert.strictEqual(elMap.stingerLine.textContent, '"Sarah?"');
app.renderStingerFrame(17.5);
assert.ok(elMap.stingerLine.textContent.includes("We've been waiting for you."));
app.renderStingerFrame(20.5);
assert.ok(elMap.stingerLine.textContent.includes("You thought you were the only one..."));
app.renderStingerFrame(24.0);
assert.strictEqual(elMap.stingerLine.textContent, '');
assert.strictEqual(app.audio.getState().droneActive, false);
console.log('4. BUILDER-ONLY UI, AUDIO & 20S POV STINGER TESTS PASSED');
console.log('ALL PART VI V2.3 TESTS PASSED');
