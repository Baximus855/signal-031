// Signal 031 · Part V prototype — minimal audio (muteable, optional).
function createAudio() {
  let ac = null, on = false;
  function ensure() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  }
  function tone(freq, dur, type) {
    if (!on || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.value = freq;
    g.gain.value = 0.04;
    o.connect(g); g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur);
  }
  return {
    toggle() { on = !on; if (on) ensure(); return on; },
    isOn() { return on; },
    step() { tone(180, 0.04, 'square'); },
    alert() { tone(90, 0.2, 'sawtooth'); },
    success() { tone(440, 0.15, 'square'); setTimeout(() => tone(660, 0.2, 'square'), 120); }
  };
}
