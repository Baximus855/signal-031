'use strict';

// Original coastal ambience, synthesised locally and mixed separately from the tape.
function createHarbour(context, output) {
  const bus = context.createGain();
  const bed = context.createGain();
  bus.gain.value = 0;
  bed.gain.value = .82;
  bed.connect(bus).connect(output);

  const rate = 22050;
  const seconds = 29;
  const buffer = context.createBuffer(1, rate * seconds, rate);
  const samples = buffer.getChannelData(0);
  let seed = 417;
  const noise = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2147483648 - 1;
  };
  let slow = 0, wind = 0, damp = 0, glass = 0, drop = 0;
  for (let i = 0; i < samples.length; i++) {
    const white = noise();
    wind += .028 * (white - wind);
    slow += .005 * (wind - slow);
    damp += .17 * (white - damp);
    const phase = 2 * Math.PI * i / samples.length;
    const gust = .33 + .67 * (.5 + .5 * Math.sin(3 * phase + .9 * Math.sin(phase))) ** 3;
    if (noise() > .997) drop = .014 + .031 * Math.abs(noise());
    glass = .62 * glass + white * drop;
    drop *= .988;
    const rain = .018 * (damp + .21 * white) + glass;
    const edge = Math.min(1, i / 640, (samples.length - 1 - i) / 640);
    samples[i] = edge * (rain + (.21 * wind + .92 * slow) * gust);
  }

  let source, timer, level = 0, eventNumber = 0;

  function tone(type, points, duration, volume, attack, delay = 0) {
    const now = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const shape = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(points[0], now);
    for (let i = 1; i < points.length; i++) {
      oscillator.frequency.linearRampToValueAtTime(points[i], now + duration * i / (points.length - 1));
    }
    shape.gain.setValueAtTime(.0001, now);
    shape.gain.exponentialRampToValueAtTime(volume, now + attack);
    shape.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(shape).connect(bus);
    oscillator.onended = () => { oscillator.disconnect(); shape.disconnect(); };
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  function schedule(delay) {
    timer = setTimeout(() => {
      timer = undefined;
      if (context.state === 'running' && level >= .55) {
        if (eventNumber % 3 === 2) {
          // A gull through the window, over a brief lull.
          tone('triangle', [960, 1270, 1010, 740], .43, .012, .05);
          tone('sine', [1130, 890, 690], .34, .009, .04, .23);
        } else {
          tone('sine', [87, 90, 88], 3.5, .065, .42);
          tone('sine', [174, 180, 176], 3.3, .021, .38);
          tone('sine', [261, 270, 264], 2.4, .008, .28);
        }
        eventNumber++;
      }
      if (level >= .55) schedule(18000 + Math.abs(noise()) * 17000);
    }, delay);
  }

  function mix(next) {
    if (next === level) return;
    level = next;
    const now = context.currentTime;
    if (level > 0 && !source) {
      source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(bed);
      source.start(now);
    }
    bus.gain.setTargetAtTime(level, now, level === 0 ? .05 : .22);
    if (level < .55) {
      clearTimeout(timer);
      timer = undefined;
    } else if (timer === undefined) {
      schedule((eventNumber === 0 ? 9000 : 15000) + Math.abs(noise()) * 6000);
    }
  }

  return {
    mix,
    powerOn() {
      tone('triangle', [830, 280, 118], .12, .105, .007);
      tone('sine', [137, 62], .17, .065, .009);
    }
  };
}
