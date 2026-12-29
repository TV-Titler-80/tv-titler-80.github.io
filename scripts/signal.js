// Ordered stages. Colour is decoded exactly once, wherever reception occurs.
// A component or colour-under deck can be used without the aerial channel.
const airProfiles = {
  normal: { level: 47, noise: 10, jitter: 4, cvbsDelay: 74, cross: 100 },
  weak: { level: 88, noise: 39, jitter: 32, cvbsDelay: 135, cross: 137 },
};
const hasTape = () => S.fx === 'tape' || S.fx === 'both',
  hasAir = () => S.fx === 'cvbs' || S.fx === 'both';
function stages() {
  const deck = S.tapeKind === 'sp' ? 'sp' : 'home',
    air = S.system === 'secam' ? 'secam' : 'sd';
  if (S.fx === 'both') return S.order === 'airFirst' ? [air, deck] : [deck, air];
  return hasTape() ? [deck] : hasAir() ? [air] : [];
}
// Coordinate noise is shared with WebGL 2, using exactly the same 32-bit math.
// A backwards seek recovers all transients and grain in the original locations.
function grainAt(x, y, f, channel = 0) {
  let z =
    (Math.imul(x, 1597334677) ^
      Math.imul(y, 3812015801) ^
      Math.imul(f, 2798796415) ^
      Math.imul(channel, 197830471)) >>>
    0;
  z = Math.imul(z ^ (z >>> 16), 0x7feb352d);
  z = Math.imul(z ^ (z >>> 15), 0x846ca68b);
  return ((z ^ (z >>> 16)) | 0) / 2147483648;
}
// Share 3 RGBA texels of per-line transport and receiver data. This prevents
// time-base, phase errors and head switching from drifting apart on the GPU.
const scanData = new Float32Array(576 * 12);
// Signed tint: violet (+) or burgundy (-). These coefficients apply only to
// the domestic deck, before tape mix and any downstream composite decoder.
function homeControls() {
  const edge = S.system === 'secam' && S.edgeCast;
  return new Float32Array([
    S.unstable ? S.overload * 0.01 * (S.svhs ? 0.68 : 1) : 0,
    edge ? S.castLevel * 0.01 * (S.castTone === 'red' ? -1 : 1) : 0,
    +(S.castSide !== 'right'),
    +(S.castSide !== 'left'),
  ]);
}
function prepareLines(f, h, stage) {
  const t = f / fps(),
    pal = S.system === 'pal' || S.system === 'secam',
    dir = f % 2 ? 1 : -1;
  const random = (y, k) => grainAt(755, y, f, k);
  const j = S.tapeJitter * 0.01,
    cn = S.colourNoise * 0.21;
  const slow = Math.sin(t * 5.6) * 0.57 + Math.sin(t * 13.8) * 0.21 + random(1, 1) * 0.16;
  const bend = j * (Math.sin(t * 5.3) * 3.1 + dir * 0.54 + 1.4);
  const head = Math.min(
    h - 1,
    h -
      Math.max(1, Math.floor((S.headPosition * h) / 576)) +
      Math.round(Math.sin(t * 6) * 0.75 + random(2, 1) * 0.35)
  );
  const jump = (12 + random(3, 1) * 3 + Math.sin(t * 3.1) * 4) * (0.55 + 1.1 * j);
  // Slow gain control error plus a weaker, field-to-field fluctuation.
  // Time in seconds keeps both NTSC cadences and 50 Hz comparable.
  const secam = S.system === 'secam';
  const flutter = stage === 'home' && S.unstable ? S.flutter * 0.01 * (S.svhs ? 0.72 : 1) : 0;
  const gain =
    flutter * (0.038 * Math.sin(5.3 * t) + 0.014 * Math.sin(18.9 * t) + 0.014 * random(9, 12) + dir * 0.006);
  const phaseError = flutter * (0.042 * Math.sin(7.7 * t + 0.3) + 0.021 * random(10, 12));
  const split = secam ? flutter * (0.039 * Math.sin(8.7 * t) + 0.012 * random(11, 12)) : 0;
  const band =
    stage === 'home' && secam && S.edgeCast ? 15.5 + 1.55 * Math.sin(t * 5.8) + 0.55 * random(13, 12) : 0;
  let wander = 0,
    hue = 0;
  for (let y = 0; y < h; y++) {
    const i = 12 * y;
    const r = (k) => random(y, k);
    if (stage === 'sp') {
      wander = 0.81 * wander + 0.21 * r(4);
      const shift =
        j *
        (Math.sin(t * 5.2) * 0.35 +
          dir * 0.28 +
          random(0, 0) * 0.16 +
          wander +
          0.16 * r(1) +
          0.17 * Math.sin(y * 0.08 + t * 11));
      scanData.set(
        [
          shift,
          shift - (S.spDelay - S.spSkew * 0.5) * 0.0135 + j * 0.12 * r(2),
          shift - (S.spDelay + S.spSkew * 0.5) * 0.0135 + j * 0.12 * r(3),
          0,
        ],
        i
      );
    } else if (stage === 'home') {
      wander = wander * 0.84 + r(1) * 0.29;
      const d = y - head,
        hf = S.headSwitch && d >= 0 ? S.headAmount * 0.01 * Math.exp(-d * 0.2) : 0;
      const drift =
        j * (slow + wander + r(2) * 0.28 + 0.38 * Math.sin(y * 0.047 + t * 11.7)) +
        bend * Math.exp(-y * 0.074);
      const dx = clamp(drift + (jump + r(3) * 4) * hf, -19, 25);
      hue = 0.91 * hue + r(4) * 0.00085 * cn;
      // PAL residual phase changes sign on successive lines in a field.
      // SECAM FM has no common quadrature phase to rotate.
      const residual = pal ? (((y >> 1) + f) & 1 ? -0.23 : 0.23) : 1;
      const angle = secam ? 0 : (pal ? 0.52 : 1) * hue + hf * 0.26 * r(5) + residual * phaseError;
      const sat = (1 + r(6) * 0.0018 * cn) * Math.max(0, 1 - 0.7 * hf);
      scanData.set([dx, angle, sat * (1 + gain), hf * (d < 2 ? 54 : 15)], i);
    } else if (stage === 'sd') {
      const jitter = (S.jitter * 0.0115 * S.level) / 100;
      scanData[i] = Math.round(
        jitter * (r(7) * 0.55 + Math.sin(y * 0.16 + f * 0.08) * 0.23 + Math.sin(f * 0.14) * 0.5)
      );
    }
    scanData.set([r(8), r(9), r(10), r(11)], i + 4);
    const phase = pal
      ? ((y >> 1) * 12 + (f % 8) * 5 + Math.floor(y * 0.0128)) & 15
      : ((y >> 1) * 8 + (f % 4) * 4) & 15;
    const width = band ? band + 1.25 * Math.sin(y * 0.032 + t * 3.1) + 0.55 * r(13) + 1.2 * wander : 0;
    scanData.set([phase, pal && ((y >> 1) + f) % 2 ? -1 : 1, split, width], i + 8);
  }
  return scanData;
}
const wave = [3.579545, 4.43361875].map((freq) =>
  Array.from({ length: 16 }, (_, phase) => {
    const table = new Float32Array(1440);
    for (let x = 0; x < 720; x++) {
      const theta = 2 * Math.PI * ((x * freq) / 13.5 + phase / 16);
      table[x * 2] = Math.cos(theta);
      table[x * 2 + 1] = Math.sin(theta);
    }
    return table;
  })
);
function fieldBlend({ data: a, height: h }, f) {
  const saved = tapeWork.sample,
    L = 2880;
  saved.set(a);
  for (let y = 1 - (f & 1); y < h; y += 2) {
    const above = y === 0 ? L : -L,
      below = y === h - 1 ? -L : L;
    for (let i = y * L, end = i + L; i < end; i++)
      a[i] = 0.32 * saved[i] + 0.34 * (saved[i + above] + saved[i + below]);
  }
}
function filterReference(im, f, flow) {
  if (S.fields && flow.length) fieldBlend(im, f);
  for (const stage of flow) {
    const deck = stage === 'home' || stage === 'sp';
    if (!deck) applyFaults(im, satellitePlan(f, im.height), f);
    if (stage !== 'secam') prepareLines(f, im.height, stage);
    ({ home: processTape, sp: processBetacam, secam: processSecam, sd: processSD })[stage](im, f);
    if (deck) applyFaults(im, lossPlan(f, im.height), f);
    if (stage === 'home' && S.tapeSoft && S.tapeLevel) softenPlayback(im, playbackKernel());
  }
  return im;
}
function applySignal(src, ctx, f, reference) {
  const flow = stages().filter(
    (k) => (k === 'sd' ? S.level : k === 'secam' ? S.secamLevel : S.tapeLevel) > 0
  );
  if (!flow.length) {
    // Setting either stage to zero must be an exact bypass on both engines.
    if (S.fields && S.fx !== 'clean') {
      const im = ctx.getImageData(0, 0, 720, src.height);
      fieldBlend(im, f);
      ctx.putImageData(im, 0, 0);
    }
    return src;
  }
  if (S.accelerate && !reference) {
    if (studioGpu === undefined) studioGpu = makeStudio();
    if (studioGpu)
      try {
        return studioGpu(src, f, flow);
      } catch {
        studioGpu = null;
      }
  }
  const im = ctx.getImageData(0, 0, 720, src.height);
  ctx.putImageData(filterReference(im, f, flow), 0, 0);
  return src;
}
function narrow(a, c) {
  return (a[c] * 4 + 3 * (a[c - 1] + a[c + 1]) + 2 * (a[c - 2] + a[c + 2]) + a[c - 3] + a[c + 3]) / 16;
}
function processSD(im, f) {
  const pal = S.system === 'pal',
    h = im.height,
    a = im.data;
  const m = S.level / 100,
    nz = S.noise * 0.22 * m,
    j = S.cvbsDelay * 0.0135;
  if (!m) return im;
  const lag = Math.floor(-j),
    part = -j - lag,
    cross = (m * (pal ? 0.19 : 0.27) * S.cross) / 100;
  const { y: Y, u: U, v: V } = tapeWork;
  for (let y = 0; y < h; y++) {
    const k = y * 2880,
      b = y * 12,
      dx = scanData[b];
    for (let x = 0; x < 720; x++) {
      const ix = k + 4 * clamp(x + dx, 0, 719),
        i = x + 64;
      const lum = 0.299 * a[ix] + 0.587 * a[ix + 1] + 0.114 * a[ix + 2];
      Y[i] = lum;
      U[i] = (a[ix + 2] - lum) * 0.492;
      V[i] = (a[ix] - lum) * 0.877;
    }
    for (const z of [Y, U, V]) {
      z.fill(z[64], 0, 64);
      z.fill(z[783], 784);
    }
    const coeff = wave[pal ? 1 : 0][scanData[b + 8]],
      sign = scanData[b + 9];
    for (let x = 0, i = 64, p = k; x < 720; x++, i++, p += 4) {
      const u = U[i],
        v = V[i],
        c = i + lag;
      const a0 = narrow(U, c),
        a1 = narrow(V, c);
      const uf = a0 + (narrow(U, c + 1) - a0) * part,
        vf = a1 + (narrow(V, c + 1) - a1) * part;
      const lum = Y[i],
        detail = lum - (Y[i - 1] + Y[i + 1]) * 0.5;
      const sin = coeff[2 * x + 1] * sign,
        cos = coeff[2 * x],
        fine = detail * cross;
      const uc = u + (uf - u) * m + fine * cos,
        vc = v + (vf - v) * m + fine * sin;
      const yy =
        lum +
        m * (-detail * 0.44 + 0.09 * (lum - (Y[i - 3] + Y[i + 3]) * 0.5)) +
        ((u - uf) * cos + (v - vf) * sin) * cross +
        (scanData[b + 4] * 0.18 + grainAt(x, y, f, 2)) * nz;
      a[p] = yy + 1.14 * vc;
      a[p + 1] = yy - 0.395 * uc - 0.581 * vc;
      a[p + 2] = yy + 2.033 * uc;
    }
  }
  return im;
}
