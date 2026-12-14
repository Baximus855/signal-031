'use strict';
// Run with node tests/needle-point.cjs [path/to/candidate.wav] from the repo.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const DSP = require('../dsp.js');

const file = process.argv[2] || path.join(__dirname, '..', 'Needle-Point.wav');
const wav = fs.readFileSync(file);
assert.equal(wav.length, 44 + DSP.LEN * 4, 'Expected an eight-second stereo PCM master');
const [left, right] = DSP.parseWav(wav.buffer.slice(wav.byteOffset, wav.byteOffset + wav.length));

// The right (archive) channel is the weather recording from e740ce0.
const archive = Buffer.alloc(2 * right.length);
right.forEach((sample, i) => archive.writeInt16LE(sample * 32768, i * 2));
assert.equal(createHash('sha256').update(archive).digest('hex'),
  'db4bae78cd19aa838792ef9f75797886a521254cab79a383ac468e241765faf3',
  'The original archive channel changed');

const locks = [];
for (let delay = -500; delay <= 500; delay += 10) {
  if (DSP.rms(DSP.mix(left, right, delay)) <= .012) locks.push(delay);
}
assert.deepEqual(locks, [310], 'Expected exactly one receiver lock');
const mix = DSP.mix(left, right, 310);
const db = 20 * Math.log10(DSP.rms(mix));
assert.ok(Number.isFinite(db) && db < -40, 'The signature must survive below -40 dBFS');

// On the native grid each letter, punctuation mark and bookend must be
// separated by at least one dark column. Use the real receiver transform.
const pixels = DSP.spectrum(mix);
function groups(top, bottom) {
  let active = false, count = 0;
  for (let x = 279; x < DSP.W; ++x) {
    let peak = 0;
    for (let y = top; y < bottom; ++y) peak = Math.max(peak, pixels[y * DSP.W + x]);
    if (peak >= .25 && !active) count++;
    active = peak >= .25;
  }
  return count;
}
assert.deepEqual([groups(12, 98), groups(99, 182), groups(190, 271)], [14, 12, 6],
  'Letter spacing or signature changed. Inspect the recovered spectrogram.');
assert.equal(groups(182, 195), 0, 'Stray ink above the signature');
assert.equal(groups(265, DSP.H), 0, 'Stray ink below the signature');
console.log('Needle Point passed. Unique +310 ms lock, ' + db.toFixed(3) + ' dBFS, original archive and separated text.');
