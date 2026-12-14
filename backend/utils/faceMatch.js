// Pure helpers for comparing 128-number face descriptors produced by
// face-api in the browser. No database or network code lives here, so the
// matching rules can be tested on their own.

const DESCRIPTOR_LENGTH = 128;

const isValidDescriptor = (d) =>
  Array.isArray(d) &&
  d.length === DESCRIPTOR_LENGTH &&
  d.every((n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 10);

const euclideanDistance = (a, b) => {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    const diff = a[i] - b[i];
    sum += diff * diff;
  }
  return Math.sqrt(sum);
};

// Smallest distance between a probe descriptor and any of a student's samples.
const bestDistanceToProfile = (probe, samples) => {
  let best = Infinity;
  for (const sample of samples) {
    const d = euclideanDistance(probe, sample);
    if (d < best) best = d;
  }
  return best;
};

/**
 * Match several faces seen on camera against enrolled students.
 *
 * probes:   array of descriptors (one per face in the frame)
 * profiles: [{ studentId, name, descriptors: [[128 numbers], ...] }]
 * options:  threshold   - max distance accepted as the same person
 *           minMargin   - the best student must beat the runner-up by at
 *                         least this much, otherwise the face is ambiguous
 *
 * Returns one entry per probe: { studentId, name, distance } or null.
 * A student is never assigned to two faces in the same frame; the closer
 * face wins and the other is left unmatched.
 */
const matchFaces = (probes, profiles, { threshold = 0.5, minMargin = 0.05 } = {}) => {
  const candidates = probes.map((probe) => {
    const scored = profiles
      .map((p) => ({
        studentId: p.studentId,
        name: p.name,
        distance: bestDistanceToProfile(probe, p.descriptors)
      }))
      .sort((a, b) => a.distance - b.distance);

    const best = scored[0];
    const runnerUp = scored[1];
    if (!best || best.distance > threshold) return null;
    if (runnerUp && runnerUp.distance - best.distance < minMargin) return null;
    return best;
  });

  // Resolve the same student appearing for two faces: keep the closest.
  const bestIndexForStudent = new Map();
  candidates.forEach((c, i) => {
    if (!c) return;
    const prev = bestIndexForStudent.get(c.studentId);
    if (prev === undefined || candidates[prev].distance > c.distance) {
      bestIndexForStudent.set(c.studentId, i);
    }
  });

  return candidates.map((c, i) =>
    c && bestIndexForStudent.get(c.studentId) === i
      ? { studentId: c.studentId, name: c.name, distance: Number(c.distance.toFixed(4)) }
      : null
  );
};

module.exports = { DESCRIPTOR_LENGTH, isValidDescriptor, euclideanDistance, matchFaces };
