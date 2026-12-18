// Run with: node src/lib/liveness.test.js  (or npm test)
import assert from 'node:assert';
import { createBlinkState, updateBlink } from './liveness.js';

// Feed a list of EAR values, one frame every `ms` milliseconds.
const run = (ears, ms = 100) => {
  const state = createBlinkState();
  let t = 0;
  for (const ear of ears) {
    updateBlink(state, ear, t);
    t += ms;
  }
  return state.blinked;
};
const open = (n, base = 0.3, wobble = 0.01) =>
  Array.from({ length: n }, (_, i) => base + (i % 2 ? wobble : -wobble));

// A normal blink: eyes dip for a frame or two, then open again
assert.strictEqual(run([...open(6), 0.2, 0.18, 0.29, ...open(3)]), true);

// Webcam landmarks often only close part of the way (about 25% dip)
assert.strictEqual(run([...open(6), 0.225, 0.295, ...open(2)]), true);

// A printed photo: the eyes never change
assert.strictEqual(run(open(40, 0.3, 0)), false);

// Normal landmark jitter of a few percent is not a blink
assert.strictEqual(run(open(40, 0.3, 0.012)), false);

// One odd frame with wide eyes must not stop a later blink from counting
assert.strictEqual(run([...open(6), 0.45, ...open(6), 0.21, 0.3, ...open(2)]), true);

// Looking down for a long time is not a blink
assert.strictEqual(run([...open(6), ...Array(20).fill(0.2), ...open(3)]), false);

// At a slow 3 frames a second, one closed frame is still enough
assert.strictEqual(run([...open(5), 0.2, 0.3, 0.3], 330), true);

console.log('liveness tests passed');
