'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const part6Html = fs.readFileSync(path.join(rootDir, 'part6.html'), 'utf8');

// 1. Built HTML & Canon Motto verification
assert.ok(part6Html.includes('SIGNAL 031 / VI : THE STANDARD'), 'Title missing in built part6.html');
assert.ok(part6Html.includes('Adjacent to truth is not true.'), 'Exact motto 1 missing');
assert.ok(part6Html.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Exact motto 2 missing');
assert.ok(part6Html.includes('Needle-Point.wav'), 'Needle-Point.wav reference missing');
assert.ok(part6Html.includes('Side-B.wav'), 'Side-B.wav reference missing');
assert.ok(!part6Html.includes('\u2014'), 'Em dash found in part6.html');
console.log('1. HTML & CANON MOTTO TESTS PASSED');

// Load Part VI modules in Node
require('./story.js');
require('./audio.js');
require('./sim.js');
require('./draw.js');
require('./main.js');
const S = globalThis.S031P6;

// 2. Simulation Progression & No-Boss-Fight verification
const sim = S.createSim('tactical');
assert.strictEqual(sim.getCounts().all, 3, 'Should start with 3 squads');
assert.strictEqual(sim.state.truthLevel, 0, 'Truth level starts at 0');

// Move squads to Alpha, clear defenders via Signal Pulse, and capture
const alpha = sim.getNode('alpha');
sim.state.units.filter(u => u.team === 'player').forEach(u => { u.x = alpha.x; u.y = alpha.y; u.tx = alpha.x; u.ty = alpha.y; });
assert.strictEqual(sim.triggerPulse(), true, 'Pulse should fire with 60 BW');
sim.state.units.filter(u => u.team === 'resistance' && u.homeId === 'alpha').forEach(u => { u.hp = 0; });
let capEvents = [];
for (let i = 0; i < 60; i++) capEvents.push(...sim.step(0.1));
assert.ok(capEvents.some(e => e.type === 'capture' && e.intercept === 'alpha'), 'Relay Alpha must trigger Intercept 01');
assert.strictEqual(sim.state.truthLevel, 1, 'Truth level should increment to 1');

// Capture Beta & Gamma
for (const nid of ['beta', 'gamma']) {
  const n = sim.getNode(nid);
  sim.state.units.filter(u => u.team === 'resistance' && u.homeId === nid).forEach(u => { u.hp = 0; });
  sim.state.units.filter(u => u.team === 'player').forEach(u => { u.x = n.x; u.y = n.y; u.tx = n.x; u.ty = n.y; });
  for (let i = 0; i < 60; i++) capEvents.push(...sim.step(0.1));
}
assert.strictEqual(sim.state.capturedCount, 3, 'All 3 relays captured');
assert.strictEqual(sim.state.weaponsCold, true, 'Resistance must go weapons cold with no boss fight');
assert.strictEqual(sim.getNode('spire').owner, 'open', 'Anchor Spire must unlock');

// Move to Spire -> triggers spire_reached directly
const spire = sim.getNode('spire');
sim.state.units.filter(u => u.team === 'player')[0].x = spire.x;
sim.state.units.filter(u => u.team === 'player')[0].y = spire.y;
const spireEvents = sim.step(0.05);
assert.ok(spireEvents.some(e => e.type === 'spire_reached'), 'Reaching Anchor Spire must trigger confrontation');
assert.strictEqual(sim.state.paused, true, 'Sim pauses at Anchor Spire');
console.log('2. RTS PROGRESSION & NO-BOSS-FIGHT TESTS PASSED');

// 3. Zero-bleed Audio Isolation verification
let lastMusicGain = null;
const playedTracks = [];
const pausedTracks = [];
globalThis.AudioContext = function MockAC() {
  this.state = 'running';
  this.currentTime = 1;
  this.sampleRate = 44100;
  this.destination = {};
  this.createGain = () => ({
    gain: {
      value: 1,
      cancelScheduledValues: () => {},
      setValueAtTime: (v) => { lastMusicGain = v; },
      linearRampToValueAtTime: () => {},
      exponentialRampToValueAtTime: () => {},
      setTargetAtTime: () => {}
    },
    connect: () => {}
  });
  this.createOscillator = () => ({
    type: 'sine',
    frequency: { setValueAtTime: () => {} },
    connect: () => {},
    start: () => {},
    stop: () => {}
  });
  this.createBiquadFilter = () => ({
    type: 'lowpass',
    Q: { value: 1 },
    frequency: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
    connect: () => {}
  });
  this.createBuffer = (c, l) => ({ getChannelData: () => new Float32Array(l) });
  this.createBufferSource = () => ({ buffer: null, connect: () => {}, start: () => {}, stop: () => {} });
};
globalThis.Audio = function MockAudio(src) {
  this.src = src;
  this.currentTime = 0;
  this.volume = 1;
  this.play = () => { playedTracks.push(src); return Promise.resolve(); };
  this.pause = () => { pausedTracks.push(src); };
};

const aud = S.createAudio();
aud.unlock();
aud.playNeedle();
assert.strictEqual(lastMusicGain, 0, 'playNeedle must zero synth bus (no bleed)');
assert.ok(playedTracks.includes('./Needle-Point.wav'), 'Needle-Point.wav must play');
aud.playSideB();
assert.strictEqual(lastMusicGain, 0, 'playSideB must zero synth bus (no bleed)');
assert.ok(pausedTracks.includes('./Needle-Point.wav'), 'playSideB must pause Needle-Point.wav');
assert.ok(playedTracks.includes('./Side-B.wav'), 'Side-B.wav must play');
console.log('3. ZERO-BLEED AUDIO ISOLATION TESTS PASSED');

// 4. Full Ending A, Ending B, and Swivel-Chair Post-Credits DOM Flow
function makeEl(id) {
  const classes = new Set(['interceptOverlay', 'spireOverlay', 'endingOverlay', 'stingerOverlay', 'protocolWrap', 'stingerTriggerBtn', 'stingerActions'].includes(id) ? ['hidden'] : []);
  const listeners = {};
  return {
    id,
    textContent: '',
    innerHTML: '',
    disabled: false,
    style: {},
    children: [],
    className: '',
    classList: {
      add: c => classes.add(c),
      remove: c => classes.delete(c),
      toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
      contains: c => classes.has(c)
    },
    addEventListener: (ev, fn) => { listeners[ev] = fn; },
    click: () => { if (listeners.click) listeners.click({}); },
    appendChild: ch => { ch._parent = id; }
  };
}

const elMap = {};
const ids = [
  'hudObj','hudRelays','hudBw','muteBtn','commsTag','commsText','mapHint','tacCanvas',
  'selAll','selVan','selSig','selBrc','cntAll','cntVan','cntSig','cntBrc','btnPulse','btnReinforce',
  'briefOverlay','briefContText','modeTactical','modeNarrative','startBtn',
  'interceptOverlay','intKicker','intTitle','intMeta','intBody','intImpact','intCloseBtn',
  'spireOverlay','spireDialog','spireActions','spireNextBtn','protocolWrap',
  'btnEndingA','btnEndingB','fillA','fillB','tagA','tagB',
  'endingOverlay','endingCard','endKicker','endTitle','endNarrative','endMotto',
  'stingerTriggerBtn','replayChoiceBtn','replayPartBtn','hubBtn',
  'stingerOverlay','stingerCanvas','stingerSub','stingerQuote','stingerActions',
  'stingerReplayChoice','stingerReplayPart','stingerHub'
];
ids.forEach(id => { elMap[id] = makeEl(id); });

const mockDoc = {
  getElementById: id => elMap[id] || null,
  createElement: () => makeEl('dyn')
};
const mockWin = {
  location: { search: '?v5=sever', href: '' },
  devicePixelRatio: 1
};

const app = S.initApp(mockDoc, mockWin);
assert.ok(elMap.briefContText.textContent.includes('LOCAL RELAY BURNED'), 'Part V sever handoff text must load');
app.startMission();
assert.strictEqual(elMap.briefOverlay.classList.contains('hidden'), true, 'Briefing hides on start');

// Open Spire and walk dialogue to Protocol buttons
app.openSpire(false);
assert.strictEqual(elMap.spireOverlay.classList.contains('hidden'), false, 'Spire opens');
app.advanceSpire();
app.advanceSpire();
app.advanceSpire();
assert.strictEqual(elMap.protocolWrap.classList.contains('hidden'), false, 'Protocol buttons appear at final Spire step');

// Ending A check
app.executeEnding('A');
assert.strictEqual(elMap.endingOverlay.classList.contains('hidden'), false, 'Ending A displays');
assert.ok(elMap.endMotto.textContent.includes("Truth has no flag nor favour, only a standard. And it's heavy."), 'Ending A carries Standard motto');
assert.strictEqual(elMap.stingerTriggerBtn.classList.contains('hidden'), true, 'Ending A hides swivel-chair stinger');

// Replay choice -> Ending B -> Post-Credits Swivel-Chair Reveal
elMap.replayChoiceBtn.click();
assert.strictEqual(elMap.spireOverlay.classList.contains('hidden'), false, 'Replay choice returns to Spire');
app.executeEnding('B');
assert.ok(elMap.endMotto.textContent.includes('Adjacent to truth is not true.'), 'Ending B carries Truth motto');
assert.strictEqual(elMap.stingerTriggerBtn.classList.contains('hidden'), false, 'Ending B unlocks post-credits stinger');
elMap.stingerTriggerBtn.click();
assert.strictEqual(elMap.stingerOverlay.classList.contains('hidden'), false, 'Stinger opens');
app.renderStingerFrame(6.0);
assert.ok(elMap.stingerSub.textContent.includes('COUNTERPART ONLINE'), 'Swivel-chair Counterpart reveal fires');
assert.ok(elMap.stingerQuote.textContent.includes('Adjacent to truth is not true.'), 'Final stinger quote displays');
assert.strictEqual(elMap.stingerActions.classList.contains('hidden'), false, 'Post-stinger actions appear');
console.log('4. ENDING A / ENDING B / SWIVEL-CHAIR STINGER TESTS PASSED');
console.log('ALL PART VI TESTS PASSED');
