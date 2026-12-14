// Signal 031 · Part V — optional audio with a soft ambient bed.
function createAudio() {
  let ac = null, on = false, bed = null;
  function ensure() {
    if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
  }
  function startBed() {
    if (!ac || bed) return;
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'sine';
    o.frequency.value = 62;
    f.type = 'lowpass';
    f.frequency.value = 180;
    g.gain.value = 0.018;
    o.connect(f); f.connect(g); g.connect(ac.destination);
    o.start();
    bed = { o, g };
  }
  function stopBed() {
    if (!bed) return;
    try { bed.o.stop(); } catch (e) {}
    bed = null;
  }
  function tone(freq, dur, type) {
    if (!on || !ac) return;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'square';
    o.frequency.value = freq;
    g.gain.value = 0.035;
    o.connect(g); g.connect(ac.destination);
    o.start();
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur);
  }
  return {
    toggle() {
      on = !on;
      if (on) { ensure(); startBed(); } else stopBed();
      return on;
    },
    isOn() { return on; },
    alert() { tone(88, 0.22, 'sawtooth'); },
    success() { tone(392, 0.12, 'square'); setTimeout(() => tone(523, 0.18, 'square'), 110); }
  };
}
