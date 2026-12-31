/* Decoded Y, B-Y and R-Y outputs of a component SP machine. The two
   compressed colour records can have a small relative timing error. No
   NTSC or PAL subcarrier or colour-under comb filter in this path.
   Default passband calibration approximates the Sony BVW-75P metal tape
   figures. Aperture response, noise and dropout severity are adjustable. */
function spFilters() {
  const y = lumaTaps(S.bandwidth + 0.49, S.ringing / 100);
  const c = lumaTaps(S.chroma + 1, 0);
  const blue = (S.spDelay - S.spSkew * 0.5) * 0.0135,
    red = (S.spDelay + S.spSkew * 0.5) * 0.0135;
  return { y, c, blue, red };
}
function spEvents(f, h) {
  // One RF fault can affect Y, a compressed half of C, or the whole C record.
  return tapeLosses(f, h).map(([row, start, len, code], i) => {
    const sector = (row + start + f + 3 * i) % 10;
    return [row, start, len, sector < 5 ? 1 : sector < 7 ? 2 : sector < 9 ? 3 : 4];
  });
}
function spKernel(dst, src, offset) {
  const q = Math.floor(offset),
    w = offset - q;
  dst[0] = src[0] * (1 - w);
  dst[9] = src[8] * w;
  for (let i = 1; i < 9; i++) dst[i] = src[i] * (1 - w) + src[i - 1] * w;
  return q;
}
function spFilter(z, i, k) {
  return (
    z[i - 4] * k[0] +
    z[i - 3] * k[1] +
    z[i - 2] * k[2] +
    z[i - 1] * k[3] +
    z[i] * k[4] +
    z[i + 1] * k[5] +
    z[i + 2] * k[6] +
    z[i + 3] * k[7] +
    z[i + 4] * k[8] +
    z[i + 5] * k[9]
  );
}
const spWeights = [new Float32Array(10), new Float32Array(10), new Float32Array(10)];
function processBetacam(im, f) {
  const h = im.height,
    a = im.data,
    L = 2880,
    B = 64;
  const { y: Y, u: U, v: V, sample } = tapeWork;
  const { y: ky, c: kc } = spFilters(),
    [wy, wb, wr] = spWeights;
  const m = S.tapeLevel * 0.01,
    noise = S.tapeNoise * 0.32,
    cn = S.colourNoise * 0.28;
  if (!m) return im;
  for (let y = 0; y < h; y++) {
    const row = y * L,
      idx = y * 12;
    for (let x = 0, b = row, i = B; x < 720; x++, b += 4, i++) {
      const r = a[b],
        g = a[b + 1],
        bl = a[b + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
      Y[i] = lum;
      U[i] = bl - lum;
      V[i] = r - lum;
    }
    for (const z of [Y, U, V]) {
      z.fill(z[B], B - 16, B);
      z.fill(z[B + 719], B + 720, B + 736);
    }
    const sy = spKernel(wy, ky, scanData[idx]),
      sb = spKernel(wb, kc, scanData[idx + 1]),
      sr = spKernel(wr, kc, scanData[idx + 2]);
    const yp = scanData[idx + 4] * noise * 0.12,
      ub = scanData[idx + 5] * cn * 0.18,
      vr = scanData[idx + 6] * cn * 0.18;
    let u0 = 0,
      v0 = 0,
      u1 = grainAt(0, y, f, 10) * cn,
      v1 = grainAt(0, y, f, 11) * cn,
      grain = 0;
    for (let x = 0, b = row, i = B; x < 720; x++, i++, b += 4) {
      if (!(x & 3)) {
        u0 = u1;
        u1 = grainAt((x >> 2) + 1, y, f, 10) * cn;
        v0 = v1;
        v1 = grainAt((x >> 2) + 1, y, f, 11) * cn;
      }
      const part = (x & 3) * 0.25,
        z = grainAt(x, y, f, 12);
      const l = spFilter(Y, i + sy, wy) + yp + noise * (z - 0.28 * grain);
      const blueD = spFilter(U, i + sb, wb) + ub + u0 + (u1 - u0) * part;
      const redD = spFilter(V, i + sr, wr) + vr + v0 + (v1 - v0) * part;
      grain = z;
      const yy = Y[i] + m * (l - Y[i]),
        u = U[i] + m * (blueD - U[i]),
        v = V[i] + m * (redD - V[i]);
      a[b] = yy + v;
      a[b + 1] = yy - (0.114 * u + 0.299 * v) / 0.587;
      a[b + 2] = yy + u;
    }
  }
  if (!m || !S.dropouts) return im;
  const doc = S.spDoc * 0.01;
  for (const [row, start, len, track] of spEvents(f, h)) {
    for (let i = 0, b = row * L + start * 4; i < len; i++, b += 4) {
      const prev = b - 2 * L;
      const yc = 0.299 * a[b] + 0.587 * a[b + 1] + 0.114 * a[b + 2],
        yp = 0.299 * a[prev] + 0.587 * a[prev + 1] + 0.114 * a[prev + 2];
      const edge = m * Math.min(1, (i + 1) * 0.43, (len - i) * 0.3),
        good = doc * (i < 2 ? 0.65 : 1);
      const dy =
        track === 1 ? edge * (good * yp + (1 - good) * (126 + grainAt(start + i, row, f, 13) * 125) - yc) : 0;
      const du =
        track === 2 || track === 4
          ? edge *
            (good * (a[prev + 2] - yp) + (1 - good) * grainAt(start + i, row, f, 14) * 93 - (a[b + 2] - yc))
          : 0;
      const dv =
        track === 3 || track === 4
          ? edge * (good * (a[prev] - yp) + (1 - good) * grainAt(start + i, row, f, 15) * 93 - (a[b] - yc))
          : 0;
      a[b] += dy + dv;
      a[b + 1] += dy - (0.114 * du + 0.299 * dv) / 0.587;
      a[b + 2] += dy + du;
    }
  }
  return im;
}
