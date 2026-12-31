/* Replayable faults and output filtering. All times use the project clock.
   The CPU and WebGL read the same small line table, never wall-clock noise. */

// A short symmetric horizontal low-pass after the deck, including its noise.
// Retain the identity while fading the tape out. No vertical or frame mixing.
function playbackKernel() {
  const width = S.tapeSoft * 0.01;
  const sigma = 0.39 + 1.65 * width;
  const mix = Math.min(1, width * 4) * S.tapeLevel * 0.01;
  return gaussianWeights(sigma, mix);
}
function gaussianWeights(sigma, mix) {
  const k = Float32Array.from({ length: 5 }, (_, i) => Math.exp(-0.5 * (i / sigma) ** 2));
  const gain = k[0] + 2 * (k[1] + k[2] + k[3] + k[4]);
  for (let i = 0; i < k.length; i++) k[i] *= mix / gain;
  k[0] += 1 - mix;
  return k;
}
// Fault-only filter. Coefficients 0..4 apply to the centre and four
// neighbours on either side. Index 5 controls field-line crosstalk, 6/7
// scale the chroma loss for concealed and uncompensated parts of a dropout.
function lossKernel() {
  const soft = S.lossSoft * 0.01;
  const sp = S.tapeKind === 'sp';
  const k = new Float32Array(8);
  k.set(gaussianWeights(0.39 + 2.35 * soft, Math.min(1, soft * 4)));
  k[5] = sp ? 0 : 0.26 * Math.min(1, soft * 1.65);
  k[6] = sp ? 0 : 0.18;
  k[7] = sp ? 0.16 : 0.32;
  return k;
}
const playbackLine = new Uint8ClampedArray((720 + 8) * 4);
function softenPlayback({ data: a }, k) {
  const line = playbackLine;
  for (let row = 0; row < a.length; row += 2880) {
    line.set(a.subarray(row, row + 2880), 16);
    for (let i = 0; i < 16; i++) {
      line[i] = a[row + (i & 3)];
      line[2896 + i] = a[row + 2876 + (i & 3)];
    }
    for (let p = row, i = 16; i < 2896; p++, i++) {
      if ((i & 3) === 3) continue;
      a[p] =
        k[0] * line[i] +
        k[1] * (line[i - 4] + line[i + 4]) +
        k[2] * (line[i - 8] + line[i + 8]) +
        k[3] * (line[i - 12] + line[i + 12]) +
        k[4] * (line[i - 16] + line[i + 16]);
    }
  }
}

const randomUnit = (x, y, f, seed) => 0.5 + 0.5 * grainAt(x, y, f, seed);
// One candidate per window. Vary its time without changing any future event
// after a seek or a change to the length of the scene.
function lossStart(index) {
  const interval = S.lossInterval;
  const offset = interval * (0.17 + 0.66 * randomUnit(index, 7, S.lossSeed, 30));
  return Math.round((index * interval + offset) * fps());
}
function nextLoss(f) {
  let index = Math.floor(f / (fps() * S.lossInterval));
  if (lossStart(index) <= f) index++;
  const at = lossStart(index);
  return at < count() ? at : lossStart(0);
}

// A span occupies four floats: first x, length, source row or fault code,
// signed mix. -1 = satellite click, -2 = RF noise. Positive values
// identify the last intact line (SP) or the first row of a good pair (VHS).
const faultRows = new Float32Array(576 * 6 * 4);
function beginFaults(slots, h) {
  const data = faultRows.subarray(0, slots * h * 4);
  data.fill(0);
  return { slots, data };
}
function lossPlan(f, h) {
  if (!S.majorLoss || !S.tapeLevel) return null;
  const index = Math.floor(f / (S.lossInterval * fps()));
  const start = lossStart(index),
    age = f - start;
  if (age < 0 || age > 3) return null;
  const sp = S.tapeKind === 'sp';
  const rand = (seed, row = 0) => randomUnit(index, row, start + S.lossSeed, seed);
  const size = S.lossSize * 0.01;
  // An SP fault usually lasts a single output frame, regardless of its height.
  const duration = sp ? (rand(31) < 0.95 ? 1 : 2) : 1 + Math.floor(size * 1.5 + rand(31) * 1.6);
  if (age >= duration) return null;
  const fade = 1 - age / (duration + 1);
  const strength = S.tapeLevel * 0.01;
  // Keep the original height up to 50%. The upper half of the SP control
  // allows taller bands. A second frame recovers from the bottom.
  const scale = sp ? 6 + 62 * size + 28 * Math.max(0, 2 * size - 1) ** 2 : 5 + 41 * size;
  const extent = scale * (0.66 + rand(32) * 0.65);
  const height = Math.round((extent * fade * h) / 576);
  const initialHeight = sp ? Math.round((extent * h) / 576) : height;
  const top = 4 + Math.floor(rand(33) * (h - initialHeight - 12) + (sp ? 0 : age * 1.8));
  const plan = beginFaults(1, h);
  plan.singleLine = sp;
  plan.kernel = lossKernel();
  const src = top - (sp ? 1 : 2);
  // High compensation gives a continuous hold. Lower settings reveal RF noise.
  const coverage = 1 - (1 - S.spDoc * 0.01) ** 2;
  const center = 105 + rand(34) * 510,
    drift = (rand(35) - 0.5) * 17;
  for (let n = 0; n < height; n++) {
    const y = top + n;
    const edge = Math.max(0, 1 - Math.min(n, height - 1 - n) / 2.5);
    const amplitude = strength * (1 - S.lossSoft * 0.008 * edge);
    if (sp) {
      const concealed = rand(36, n) < coverage;
      plan.data.set(
        [0, 720, concealed ? src : -2, amplitude * (concealed ? 1 : 0.49 + 0.32 * rand(37, n))],
        y * 4
      );
    } else {
      // Domestic tape: clustered, broken streaks with partial line replacement.
      const env = Math.sin((Math.PI * (n + 0.5)) / height);
      if (n > 0 && rand(38, n) > 0.58 + 0.36 * env) continue;
      const length = Math.round((68 + size * 544) * (0.36 + 0.64 * env) * (0.28 + rand(39, n)) * fade);
      const x = clamp(
        Math.round(center + drift * (n - height / 2) + (rand(40, n) - 0.5) * 155 - length / 2),
        0,
        716
      );
      const covered = n > 0 && rand(41, n) < 0.24;
      const mix = amplitude * (0.42 + 0.56 * rand(42, n));
      plan.data.set(
        [x, Math.min(720 - x, length), covered ? src : -2, !covered && rand(43, n) < 0.38 ? -mix : mix],
        y * 4
      );
    }
  }
  return plan;
}

// FM threshold clicks before the colour decoder. The rate grows steeply at
// poor reception. The two polarities are independent of the tape schedule.
function satellitePlan(f, h) {
  const mix = (S.system === 'secam' ? S.secamLevel : S.level) * 0.0001 * S.satLevel;
  if (!S.satellite || !mix || !S.satDensity) return null;
  const d = S.satDensity * 0.01;
  const rate = (0.1 * d + 3.4 * d ** 3) * (1 + 0.11 * Math.sin((f / fps()) * 4.3));
  const slots = 6,
    plan = beginFaults(slots, h);
  let hits = 0;
  for (let y = 0; y < h; y++) {
    let j = 0;
    for (let k = 0; k < slots; k++) {
      if (randomUnit(k, y, f, 44) >= rate / slots) continue;
      const x = Math.floor(randomUnit(k, y, f, 45) * 720);
      const length = 3 + Math.floor(randomUnit(k, y, f, 46) * 7);
      const polarity = grainAt(k, y, f, 47) < 0 ? -1 : 1;
      plan.data.set(
        [x, length, -1, polarity * mix * (0.68 + 0.32 * randomUnit(k, y, f, 48))],
        (y * slots + j) * 4
      );
      j++;
      hits++;
    }
  }
  return hits ? plan : null;
}

// Domestic tape only. Filter the two intact rows once per event.
const heldLuma = new Float32Array(1440);
function holdPair(a, top, k) {
  for (let row = 0; row < 2; row++) {
    for (let x = 0; x < 720; x++) {
      let sum = 0;
      for (let d = -4; d <= 4; d++) {
        const b = ((top + row) * 720 + clamp(x + d, 0, 719)) * 4;
        sum += k[Math.abs(d)] * (0.299 * a[b] + 0.587 * a[b + 1] + 0.114 * a[b + 2]);
      }
      heldLuma[720 * row + x] = sum;
    }
  }
}

function applyFaults({ data: a, height: h }, plan, f) {
  if (!plan) return;
  const { slots, data: rows, kernel: k, singleLine } = plan;
  let held = -1;
  for (let y = 0; y < h; y++) {
    for (let j = 0; j < slots; j++) {
      const i = (y * slots + j) * 4,
        x = rows[i],
        length = rows[i + 1],
        source = rows[i + 2],
        gain = rows[i + 3];
      if (!length) break;
      if (source >= 0 && !singleLine && held !== source) {
        holdPair(a, source, k);
        held = source;
      }
      const parity = ((y - source) & 1) * 720;
      const stop = Math.min(720 - x, length);
      for (let t = 0, b = (720 * y + x) * 4; t < stop; t++, b += 4) {
        let mix = Math.abs(gain);
        if (source === -1) {
          const tail = 1 - t / length;
          mix *= (t === 0 ? 0.8 : 1) * tail * tail;
          const level = gain > 0 ? 255 : 0;
          for (let c = 0; c < 3; c++) a[b + c] += (level - a[b + c]) * mix;
          continue;
        }
        let level;
        if (source === -2) {
          mix *= Math.min(1, (t + 1) * 0.38, (length - t) * 0.24);
          let noise = 0;
          for (let d = -4; d <= 4; d++) noise += k[Math.abs(d)] * grainAt(clamp(x + t + d, 0, 719), y, f, 49);
          level = (gain > 0 ? 188 : 54) + noise * 96;
        } else if (singleLine) {
          // SP holds the already processed Y' line. Keep each row's own
          // colour differences and avoid a second horizontal low-pass.
          const s = (source * 720 + x + t) * 4;
          level = 0.299 * a[s] + 0.587 * a[s + 1] + 0.114 * a[s + 2];
        } else {
          const same = heldLuma[parity + x + t];
          level = same + (heldLuma[720 - parity + x + t] - same) * k[5];
        }
        // Replace brightness while retaining the current row's colour
        // differences. Clamp only on write to the output RGB buffer.
        const lum = 0.299 * a[b] + 0.587 * a[b + 1] + 0.114 * a[b + 2];
        const desat = k[source < 0 ? 7 : 6];
        for (let c = 0; c < 3; c++) a[b + c] += mix * (level - lum + desat * (lum - a[b + c]));
      }
    }
  }
}
