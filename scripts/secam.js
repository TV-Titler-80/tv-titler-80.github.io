/* SECAM III, 625/50, decoded active picture only. Sampling = 13.5 MHz.
   Use actual line-sequential FM deviation and an integrated carrier for
   residual patterns. The discriminator works in instantaneous frequency
   space. We do not synthesize sync, line id, sound or a modulated RF channel. */
const secamProfiles = {
  normal: { secamLevel: 100, secamLeak: 21, secamNoise: 7, secamDelay: 12, secamSpots: 2 },
  weak: { secamLevel: 100, secamLeak: 58, secamNoise: 32, secamDelay: 61, secamSpots: 39 },
};
const secamTables = (() => {
  const cos = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) cos[i] = Math.cos((2 * Math.PI * i) / 4096);
  // Each table index is the pre-emphasised colour difference in steps of 1/1024.
  const carrier = (fc, df) => {
    const phase = new Float32Array(4353),
      bell = new Float32Array(4353),
      demod = new Float32Array(4353);
    for (let i = 0; i <= 4352; i++) {
      const freq = clamp(fc + (df * (i - 2048)) / 1024, 3.9, 4.756);
      const v = freq / 4.286 - 4.286 / freq;
      phase[i] = (freq * 4096) / 13.5;
      bell[i] = 0.115 * Math.sqrt((1 + 256 * v * v) / (1 + 1.5876 * v * v));
      demod[i] = (freq - fc) / df;
    }
    return { phase, bell, demod };
  };
  const buffer = () => new Float32Array(800);
  return {
    cos,
    Db: carrier(4.25, 0.23),
    Dr: carrier(4.40625, 0.28),
    Y: buffer(),
    D: buffer(),
    received: buffer(),
    delay: [buffer(), buffer()],
    pre: 1 - Math.exp((-2 * Math.PI * 0.255) / 13.5),
  };
})();
function processSecam(im, f) {
  const a = im.data,
    h = im.height,
    L = 2880,
    B = 32,
    end = B + 720;
  const { cos, Db, Dr, Y, D, received, delay, pre } = secamTables;
  const m = S.secamLevel / 100,
    leak = S.secamLeak / 100,
    ns = S.secamNoise / 100,
    spots = S.secamSpots / 100;
  if (!m) return im;
  const kernel = lumaTaps(1.76, 0);
  const move = -S.secamDelay * 0.0135,
    q = Math.floor(move),
    fraction = move - q;
  const shift = (f >> 1) & 1,
    field = f & 1;
  for (let y = 0; y < h; y++) {
    // Adjacent scans in a single field are two rows apart on this progressive canvas.
    const row = y * L,
      line = y >> 1,
      red = ((line + shift) & 1) === 0;
    const { phase, bell, demod } = red ? Dr : Db,
      last = delay[y & 1];
    for (let b = row, i = B; i < end; i++, b += 4) {
      let r = a[b],
        g = a[b + 1],
        bl = a[b + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * bl;
      Y[i] = lum;
      D[i] = red ? (r - lum) * (-1.902 / 255) : (bl - lum) * (1.505 / 255);
      if (y < 2) last[i] = red ? bl - lum : r - lum;
    }
    if (!m) continue;
    D.fill(D[B], B - 6, B);
    D.fill(D[end - 1], end, end + 6);
    Y.fill(Y[B], B - 4, B);
    Y.fill(Y[end - 1], end, end + 4);
    // Reverse polarity once per three lines, and again on alternate fields.
    let phi = ((line % 3 === 0 ? 1 : 0) ^ field) * 2048 + (red ? 1070 : 650);
    let txState = D[B],
      rxState = txState,
      older = 0,
      baseNoise = grainAt(0, y, f, 16) * ns * 1.65;
    // Brief bursts from the FM threshold on poor reception, not a tape scratch.
    const burst =
      spots > 0 && grainAt(0, y, f, 17) < 2 * spots * spots * 0.27 - 1
        ? Math.floor(360 * (grainAt(0, y, f, 18) + 1))
        : -40;
    const impulse = grainAt(0, y, f, 19) * (0.65 + spots * 0.75);
    const unit = red ? -255 / 1.902 : 255 / 1.505;
    for (let i = B; i < end; i++) {
      const low =
        kernel[4] * D[i] +
        kernel[3] * (D[i - 1] + D[i + 1]) +
        kernel[2] * (D[i - 2] + D[i + 2]) +
        kernel[1] * (D[i - 3] + D[i + 3]) +
        kernel[0] * (D[i - 4] + D[i + 4]);
      // 85 kHz video pre-emphasis, instantaneous frequency limits and reciprocal de-emphasis.
      const lifted = 3 * low - 2 * txState;
      txState += pre * (low - txState);
      const k = Math.min(4352, Math.max(0, Math.round(lifted * 1024) + 2048));
      phi += phase[k];
      const car = cos[phi & 4095],
        quad = cos[(phi + 1024) & 4095];
      const z = grainAt(i - B, y, f, 20);
      const detail = 0.5 * (Y[i - 1] + Y[i + 1]) - Y[i];
      const cross = leak * detail * quad * 0.004;
      let disc = demod[k] + cross + ns * 0.29 * (z - 0.64 * older);
      const ix = i - B - burst;
      if (ix >= 0 && ix < 7) disc += impulse * (ix < 3 ? 1 : -0.42);
      older = z;
      const recovered = (disc + 2 * rxState) / 3;
      rxState += pre * (recovered - rxState);
      received[i] = recovered * unit;
      const notch = detail * (0.19 + leak * 0.13) + 0.03 * (Y[i] - 0.5 * (Y[i - 3] + Y[i + 3]));
      Y[i - 4] = Y[i] + notch + car * bell[k] * leak * 45 + z * ns * 25 + baseNoise;
    }
    received.fill(received[B], 0, B);
    received.fill(received[end - 1], end);
    for (let b = row, i = B; i < end; i++, b += 4) {
      const cur = received[i + q] + fraction * (received[i + q + 1] - received[i + q]);
      // A 64 µs memory recovers the other component. The first active line
      // of a field is primed from the current picture, never a stale frame.
      const u = red ? last[i] : cur,
        v = red ? cur : last[i],
        yy = Y[i - 4];
      last[i] = cur;
      a[b] += m * (yy + v - a[b]);
      a[b + 1] += m * (yy - (0.114 * u + 0.299 * v) / 0.587 - a[b + 1]);
      a[b + 2] += m * (yy + u - a[b + 2]);
    }
  }
  return im;
}
