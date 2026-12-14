// Run with: node utils/faceMatch.test.js
const assert = require('assert');
const { isValidDescriptor, matchFaces } = require('./faceMatch');

const base = (seed) => Array.from({ length: 128 }, (_, i) => Math.sin(seed * 31 + i) * 0.1);
const jitter = (d, amount) => d.map((n, i) => n + Math.cos(i * 7) * amount);

const alice = base(1);
const bob = base(2);
const profiles = [
  { studentId: 'a', name: 'Alice', descriptors: [alice, jitter(alice, 0.01)] },
  { studentId: 'b', name: 'Bob', descriptors: [bob] }
];

assert.strictEqual(isValidDescriptor(alice), true);
assert.strictEqual(isValidDescriptor(alice.slice(1)), false);
assert.strictEqual(isValidDescriptor([...alice.slice(1), NaN]), false);

// Recognises each student
let result = matchFaces([jitter(alice, 0.005), jitter(bob, 0.005)], profiles);
assert.strictEqual(result[0].studentId, 'a');
assert.strictEqual(result[1].studentId, 'b');

// A stranger is not matched
result = matchFaces([base(9)], profiles);
assert.strictEqual(result[0], null);

// The same student is never given to two faces in one frame
result = matchFaces([jitter(alice, 0.02), jitter(alice, 0.001)], profiles);
assert.strictEqual(result[0], null);
assert.strictEqual(result[1].studentId, 'a');

// Ambiguous faces (two students almost equally close) are rejected
const twin = { studentId: 'c', name: 'Twin', descriptors: [jitter(alice, 0.001)] };
result = matchFaces([alice], [...profiles, twin]);
assert.strictEqual(result[0], null);

console.log('faceMatch tests passed');
