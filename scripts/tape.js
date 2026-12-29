/* Decoded analogue tape on a 13.5 MHz grid. Luminance and colour have
   independent paths. This models the picture, not an RF recording.
   One tick = one field instant. No previous frame is required on a seek. */
const tapeProfiles = {
  vhs: {
    svhs: false,
    tapeKind: 'home',
    tapeLevel: 100,
    tapeNoise: 16,
    tapeJitter: 16,
    bandwidth: 3,
    chroma: 0.42,
    ycDelay: 1,
    dropouts: 7,
    headSwitch: true,
    headAmount: 100,
    headPosition: 9,
    tapeSoft: 32,
    secamStreaks: 34,
    colourNoise: 18,
    ringing: 24,
  },
  svhs: {
    svhs: true,
    tapeKind: 'home',
    tapeLevel: 100,
    tapeNoise: 10,
    tapeJitter: 12,
    bandwidth: 5,
    chroma: 0.5,
    ycDelay: 1,
    dropouts: 4,
    headSwitch: false,
    headAmount: 80,
    headPosition: 9,
    tapeSoft: 0,
    secamStreaks: 17,
    colourNoise: 13,
    ringing: 24,
  },
  worn: {
    svhs: false,
    tapeKind: 'home',
    tapeLevel: 100,
    tapeNoise: 36,
    tapeJitter: 63,
    bandwidth: 2.4,
    chroma: 0.34,
    ycDelay: 4,
    dropouts: 50,
    headAmount: 118,
    headPosition: 12,
    tapeSoft: 52,
    secamStreaks: 62,
    headSwitch: true,
    colourNoise: 48,
    ringing: 55,
  },
  sp: {
    tapeKind: 'sp',
    tapeLevel: 100,
    bandwidth: 5.5,
    chroma: 1.5,
    spDelay: 9,
    spSkew: 5,
    tapeNoise: 6,
    colourNoise: 7,
    tapeJitter: 4,
    dropouts: 7,
    spDoc: 96,
    ringing: 18,
  },
  spCopy: {
    tapeKind: 'sp',
    tapeLevel: 100,
    bandwidth: 4.7,
    chroma: 1.25,
    spDelay: 32,
    spSkew: 25,
    tapeNoise: 14,
    colourNoise: 16,
    tapeJitter: 12,
    dropouts: 34,
    spDoc: 72,
    ringing: 37,
  },
};
const tapeLabels = {
  vhs: 'VHS SP',
  svhs: 'S-VHS',
  worn: 'Zużyta kopia',
  sp: 'Betacam SP',
  spCopy: 'Kopia SP',
};
// Alternate colour difference errors share one scan of memory, independently
// for B-Y and R-Y. A small subset of lines trail further after a large step.
// This is an appearance model of decoded tape, not a second SECAM decoder.
function secamTrails(y, f) {
  const red = (((y >> 1) + (f >> 1)) & 1) === 0;
  const weight = (row, seed) => {
    const z = grainAt(0, Math.max(0, row), f, seed);
    return z > 0 ? z * z : 0.12 * z;
  };
  return [weight(red ? y - 2 : y, 50), weight(red ? y : y - 2, 51)];
}
// S-VHS retained the low-band colour path. Model modest line-correlated
// noise reduction while keeping its wider luminance bandwidth.
function deckChroma(x, y, f, channel) {
  const z = grainAt(x, y, f, channel);
  const k = S.svhs ? 0.25 : 0.14;
  return (1 - k) * z + k * grainAt(x, y - 2, f, channel);
}
function homeTaps() {
  return lumaTaps(S.bandwidth + (S.svhs ? 0.39 : 0.43), S.ringing / 100);
}
const tapeWork = (() => {
  const buffer = () => new Float32Array(848);
  return {
    y: buffer(),
    u: buffer(),
    v: buffer(),
    u1: buffer(),
    v1: buffer(),
    u2: buffer(),
    v2: buffer(),
    priorU: Array.from({ length: 4 }, buffer),
    priorV: Array.from({ length: 4 }, buffer),
    sample: new Uint8ClampedArray(720 * 576 * 4),
  };
})();
// Two sliding means give a triangular impulse response, -3 dB near 0.319 Fs/N.
// Half-sample symmetry is retained for even N. The passband affects chroma only.
function colourFilter(a, b, c, n) {
  const s = 1 / n;
  let p = 0;
  for (let i = 0; i < n; i++) p += a[i];
  for (let i = 0; i < a.length - n; i++) {
    b[i] = p * s;
    p += a[i + n] - a[i];
  }
  b[a.length - n] = p * s;
  p = 0;
  for (let i = 0; i < n; i++) p += b[i];
  for (let i = n - 1; i <= a.length - n; i++) {
    c[i] = p * s;
    p += b[i + 1] - b[i - n + 1];
  }
}
function lumaTaps(mhz, ring) {
  // Windowed low pass with mild aperture correction and a short post-echo.
  const k = new Float64Array(9),
    w = (2 * Math.PI * mhz) / 13.5;
  let gain = 0;
  for (let t = -4; t <= 4; t++) {
    k[t + 4] = (t ? Math.sin(w * t) / t : w) * (0.54 + 0.46 * Math.cos((t * Math.PI) / 5));
    gain += k[t + 4];
  }
  for (let i = 0; i < 9; i++) k[i] /= gain;
  k[4] += ring * 0.19;
  k[2] -= ring * 0.095;
  k[6] -= ring * 0.095;
  k[4] -= ring * 0.08;
  k[0] += ring * 0.08;
  return k;
}
function tapeLosses(f, h) {
  let seed = (Math.imul(f + 1, 1013904223) ^ 0x739ab112) | 0;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) | 0) / 2147483648;
  const loss = S.dropouts / 100;
  const events = ((0.13 * loss + 5.4 * loss * loss * loss) * 50) / fps();
  const hits = Math.floor(events + (rand() + 1) * 0.5),
    spans = [];
  for (let j = 0; j < hits; j++) {
    const y = 2 + Math.floor((rand() + 1) * 0.5 * (h - 3)),
      x = Math.floor((rand() + 1) * 360);
    const length = Math.min(720 - x, Math.floor(10 + (rand() + 1) * (15 + 55 * loss)));
    const fixed = rand() > 0.56 * loss - 0.47,
      light = rand() > 0.1 ? 245 : 19;
    spans.push([y, x, length, fixed ? -light : light]);
  }
  return spans;
}
function processTape(im, f) {
  const pal = S.system === 'pal' || S.system === 'secam',
    h = im.height,
    a = im.data,
    W = 720,
    L = 2880;
  const { y: Y, u: U, v: V, u1, v1, u2, v2, priorU, priorV } = tapeWork;
  const amt = S.tapeLevel / 100,
    noise = S.tapeNoise * 0.32,
    cn = S.colourNoise * 0.21;
  if (!amt) return im;
  const n = clamp(Math.round((0.319 * 13.5) / S.chroma), 3, 22),
    lag = Math.round(S.ycDelay);
  const [power, tint, left, right] = homeControls();
  const streaks = S.system === 'secam' ? S.secamStreaks * 0.01 : 0;
  const trail = S.system === 'secam' ? 0.18 : pal ? 0.23 : 0.27;
  const hDelay = pal ? 4 : 2,
    k = homeTaps();
  const B = 64,
    taps = new Float64Array(10);
  for (let y = 0; y < h; y++) {
    const row = y * L,
      m = 12 * y;
    for (let x = 0, b = row, i = B; x < W; x++, b += 4, i++) {
      const r = a[b],
        g = a[b + 1],
        bl = a[b + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
      Y[i] = lum;
      U[i] = (bl - lum) * 0.492;
      V[i] = (r - lum) * 0.877;
    }
    for (const z of [Y, U, V]) {
      z.fill(z[B], 0, B);
      z.fill(z[B + W - 1], B + W);
    }
    colourFilter(U, u1, u2, n);
    colourFilter(V, v1, v2, n);
    const hu = priorU[y % hDelay],
      hv = priorV[y % hDelay],
      mix = y >= hDelay ? (S.svhs ? 0.22 : 0.28) : 0;
    const dx = scanData[m];
    const shift = Math.floor(dx),
      frac = dx - shift,
      delay = shift - lag;
    taps[0] = k[0] * (1 - frac);
    taps[9] = k[8] * frac;
    for (let z = 1; z <= 8; z++) taps[z] = k[z] * (1 - frac) + k[z - 1] * frac;
    const ln = scanData[m + 4] * noise * 0.18,
      ns = noise + scanData[m + 3];
    const split = scanData[m + 10],
      width = scanData[m + 11];
    const [blueTrail, redTrail] = streaks ? secamTrails(y, f) : [0, 0];
    const angle = scanData[m + 1],
      sat = scanData[m + 2],
      uBias = scanData[m + 5] * cn * 0.32,
      vBias = scanData[m + 6] * cn * 0.32;
    const waveLine = wave[pal ? 1 : 0][scanData[m + 8]],
      phaseSign = scanData[m + 9];
    let uA = 0,
      uB = cn * deckChroma(0, y, f, 3),
      vA = 0,
      vB = cn * deckChroma(0, y, f, 4),
      grain = 0;
    for (let x = 0, i = B, b = row; x < W; x++, i++, b += 4) {
      const q = i + shift,
        c = clamp(i + delay, B, B + W - 1),
        blendC = i + delay < B || c === B + W - 1 ? 0 : frac;
      let yout =
        Y[q - 4] * taps[0] +
        Y[q - 3] * taps[1] +
        Y[q - 2] * taps[2] +
        Y[q - 1] * taps[3] +
        Y[q] * taps[4] +
        Y[q + 1] * taps[5] +
        Y[q + 2] * taps[6] +
        Y[q + 3] * taps[7] +
        Y[q + 4] * taps[8] +
        Y[q + 5] * taps[9];
      if (q < B || q >= B + W - 1) {
        yout = 0;
        const anchor = clamp(q, B, B + W - 1);
        for (let dx = -4; dx <= 4; dx++) yout += Y[anchor + dx] * k[dx + 4];
      }
      // Chroma noise has a much lower spatial frequency than luminance noise.
      if ((x & 15) === 0) {
        uA = uB;
        uB = deckChroma((x >> 4) + 1, y, f, 3) * cn;
        vA = vB;
        vB = deckChroma((x >> 4) + 1, y, f, 4) * cn;
      }
      let part = (x & 15) / 16;
      part = part * part * (3 - 2 * part);
      let u = u2[c] + blendC * (u2[c + 1] - u2[c]),
        v = v2[c] + blendC * (v2[c + 1] - v2[c]);
      const pU = hu[x],
        pV = hv[x];
      hu[x] = u;
      hv[x] = v;
      u += (pU - u) * mix;
      v += (pV - v) * mix;
      // Follow sharp changes in chroma, leaving neutral detail alone.
      if (streaks) {
        const pos = i + delay - 13;
        const ix = clamp(pos, B, B + W - 1);
        const w = pos < B || ix === B + W - 1 ? 0 : frac;
        const du = u2[ix] + w * (u2[ix + 1] - u2[ix]) - u;
        const dv = v2[ix] + w * (v2[ix + 1] - v2[ix]) - v;
        const gate = clamp((Math.max(Math.abs(du), Math.abs(dv)) - 34) / 88, 0, 1);
        const strength = gate * gate * (3 - 2 * gate) * streaks;
        u += strength * blueTrail * du * 0.54;
        v += strength * redTrail * dv * 0.74;
        // A fast rise in B-Y coinciding with falling R-Y can leave a
        // short red residual. Use two distances to taper its trailing edge.
        // Heuristic fitted to decoded footage, not a normative SECAM error.
        const back = clamp(pos - 15, B, B + W - 1);
        const q = pos - 15 < B || back === B + W - 1 ? 0 : frac;
        const bu = u2[back] + q * (u2[back + 1] - u2[back]);
        const bv = v2[back] + q * (v2[back + 1] - v2[back]);
        const near = clamp((Math.min(-du, 1.35 * dv) - 32) / 58, 0, 1);
        const far = clamp((Math.min(u - bu, 1.35 * (bv - v)) - 42) / 70, 0, 1);
        v += streaks * redTrail * (near * 134 + far * 72);
      }
      const carrier =
        S.system === 'secam' || S.svhs
          ? 0
          : ((U[q] - u) * waveLine[x * 2] + (V[q] - v) * waveLine[x * 2 + 1] * phaseSign) * 0.045;
      // Soft chroma compression and a short trailing edge. Gate on the
      // chroma envelope, with extra sensitivity to positive R'-Y'.
      if (power) {
        const pos = i + delay - 4,
          ix = clamp(pos, B, B + W - 1);
        const w = pos < B || ix === B + W - 1 ? 0 : frac;
        const tu = u2[ix] + w * (u2[ix + 1] - u2[ix]),
          tv = v2[ix] + w * (v2[ix + 1] - v2[ix]);
        const z = clamp((Math.max(Math.abs(u), Math.abs(v), Math.abs(tu), Math.abs(tv)) - 48) / 68, 0, 1);
        const push = power * (0.35 + 0.65 * clamp(Math.max(v, tv) / 110, 0, 1)) * z * z * (3 - 2 * z);
        u = (u + (tu - u) * push * trail) * (1 - push * 0.055);
        v = (v + (tv - v) * push * trail) * (1 - push * 0.055);
      }
      let un = (u - v * angle) * sat * (1 + split) + uBias + uA + (uB - uA) * part;
      let vn = (v + u * angle) * sat * (1 - split) + vBias + vA + (vB - vA) * part;
      const n0 = grainAt(x, y, f, 5);
      yout += ln + ns * (n0 - 0.22 * grain) + carrier;
      if (tint) {
        const d = Math.min(left ? x : W, right ? W - 1 - x : W);
        if (d < width) {
          const w = 1 - d / width,
            a = Math.abs(tint) * w * w;
          yout *= 1 - a * 0.28;
          un += a * ((tint > 0 ? 36 : 4) - un);
          vn += a * ((tint > 0 ? 29 : 53) - vn);
        }
      }
      grain = n0;
      const yy = Y[i] + amt * (yout - Y[i]),
        uu = U[i] + amt * (un - U[i]),
        vv = V[i] + amt * (vn - V[i]);
      a[b] = yy + 1.14 * vv;
      a[b + 1] = yy - 0.395 * uu - 0.581 * vv;
      a[b + 2] = yy + 2.033 * uu;
    }
  }
  // Localised RF loss. Simulate a line-store compensator with a short
  // uncorrected leading edge. Seed solely from frame time for repeatable edits.
  if (amt && S.dropouts)
    for (const [y, x, length, lightCode] of tapeLosses(f, h)) {
      const fixed = lightCode < 0,
        light = Math.abs(lightCode);
      for (let i = 0, b = y * L + 4 * x; i < length; i++, b += 4) {
        const edge = Math.min(1, i * 0.4, (length - i) * 0.25),
          r = grainAt(x + i, y, f, 8) * 20;
        for (let z = 0; z < 3; z++) {
          const repl = fixed && i > 4 ? a[b + z - 2 * L] : light + r;
          a[b + z] += amt * edge * (repl - a[b + z]) * (fixed ? 0.92 : 0.74);
        }
      }
    }
  return im;
}
