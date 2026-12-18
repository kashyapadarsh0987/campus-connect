// Blink detection for the live attendance camera.
//
// Each frame gives an eye aspect ratio (EAR): how open the eyes look. A blink
// is a short dip in EAR followed by a return to normal. We compare each frame
// with the person's own recent normal level (the median of the last few
// frames), so one odd frame can't raise the bar for good, and webcam eye
// landmarks that only close part of the way still count.

export const BLINK_SETTINGS = {
  windowSize: 15, // recent frames used to judge "eyes normally open"
  minSamples: 4, // frames needed before a blink can count
  closedRatio: 0.8, // eyes count as closing below 80% of normal
  openRatio: 0.9, // and as open again above 90% of normal
  maxBlinkMs: 1200 // a dip that lasts longer is looking down, not a blink
};

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export function createBlinkState() {
  return { samples: [], closedAt: null, blinked: false };
}

// Feed one frame. Returns true once a blink has been seen (and stays true).
export function updateBlink(state, ear, now, settings = BLINK_SETTINGS) {
  if (state.blinked) return true;
  if (!Number.isFinite(ear) || ear <= 0) return false;

  const enough = state.samples.length >= settings.minSamples;
  const normal = enough ? median(state.samples) : null;

  if (enough) {
    if (ear < normal * settings.closedRatio) {
      if (state.closedAt === null) state.closedAt = now;
    } else if (state.closedAt !== null) {
      if (ear > normal * settings.openRatio && now - state.closedAt <= settings.maxBlinkMs) {
        state.blinked = true;
      } else if (now - state.closedAt > settings.maxBlinkMs) {
        state.closedAt = null;
      }
    }
  }

  // Keep frames with closed eyes out of the "normal" level.
  if (state.closedAt === null) {
    state.samples.push(ear);
    if (state.samples.length > settings.windowSize) state.samples.shift();
  }
  return state.blinked;
}

export function resetBlink(state) {
  state.samples = [];
  state.closedAt = null;
  state.blinked = false;
}
