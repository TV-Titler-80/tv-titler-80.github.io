// Standalone behavioural probes. The reference filters operate on SD samples.
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const source = ['model', 'tape', 'secam', 'betacam', 'signal', 'transport']
  .map((name) => fs.readFileSync(path.join(__dirname, '..', 'scripts', name + '.js'), 'utf8'))
  .join('\n');
const {
  S,
  initial,
  tapeProfiles,
  filterReference,
  stages,
  prepareLines,
  lossStart,
  lossPlan,
  satellitePlan,
  applyFaults,
  nextLoss,
  secamTrails,
} = new Function(
  source +
    ';return {S,initial,tapeProfiles,filterReference,stages,prepareLines,lossStart,lossPlan,satellitePlan,applyFaults,nextLoss,secamTrails}'
)();
const pattern = (pixel) => {
  const data = new Uint8ClampedArray(720 * 480 * 4);
  for (let y = 0; y < 480; y++)
    for (let x = 0; x < 720; x++) data.set([...pixel(x, y), 255], (720 * y + x) * 4);
  return data;
};
const rgb = (data, x, y) => Array.from(data.subarray((720 * y + x) * 4, (720 * y + x) * 4 + 3));
const frame = (input, overrides = {}, f = 12) => {
  Object.assign(
    S,
    initial(),
    {
      fx: 'cvbs',
      level: 100,
      noise: 0,
      jitter: 0,
      secamLeak: 0,
      secamNoise: 0,
      secamSpots: 0,
      fields: false,
    },
    overrides
  );
  return filterReference({ data: input.slice(), height: 480 }, f, stages()).data;
};
function delta(a, b, start = 0, end = 720) {
  let total = 0,
    max = 0;
  for (let y = 0; y < 480; y++)
    for (let i = (y * 720 + start) * 4; i < (y * 720 + end) * 4; i += 4)
      for (let k = 0; k < 3; k++) {
        const v = Math.abs(a[i + k] - b[i + k]);
        total += v;
        max = Math.max(max, v);
      }
  return { average: total / (480 * (end - start) * 3), max };
}
// A horizontal step has the current Y but only one new colour component in
// SECAM. The other component follows a scan later, i.e. two rows in this field.
const bars = pattern((x, y) => (y < 240 ? [35, 54, 213] : [220, 36, 37]));
const atEdge = {};
for (const system of ['pal', 'ntsc', 'secam']) {
  const data = frame(bars, { system });
  const edge = rgb(data, 360, 240),
    settled = rgb(data, 360, 242);
  atEdge[system] = edge;
  console.log(system, edge, 'after one scan', settled);
  if (system === 'secam') {
    assert(edge[2] - settled[2] > 100);
    assert(Math.abs(edge[0] - settled[0]) < 3);
    assert.deepEqual(rgb(data, 360, 241), edge);
  } else assert.deepEqual(edge, settled);
}
const swapped = frame(bars, { system: 'secam' }, 14);
assert(rgb(swapped, 360, 240)[0] < atEdge.secam[0] - 100);
const gray = pattern(() => [128, 128, 128]);
const stripes = pattern((x) => (x % 100 < 50 ? [240, 16, 24] : [128, 128, 128]));
for (const system of ['secam', 'pal', 'ntsc', 'ntsc59']) {
  const t = { system, fx: 'tape', ...tapeProfiles.vhs, dropouts: 0, headSwitch: false };
  const on = { ...t, unstable: true };
  const base = frame(stripes, t),
    active = frame(stripes, on);
  const diff = delta(base, active);
  console.log(system, 'default strength, red and grey stripes', diff);
  assert(diff.average > 0.05 && diff.average < 4 && diff.max < 18);
  assert.equal(delta(base, frame(stripes, { ...on, flutter: 0, overload: 0 })).max, 0);
  assert.equal(delta(frame(gray, t), frame(gray, on)).max, 0);
  const edge = frame(stripes, { ...t, edgeCast: true });
  if (system === 'secam') {
    assert(delta(base, edge, 700).max > 8);
    assert.equal(delta(base, edge, 0, 696).max, 0);
  } else assert.equal(delta(base, edge).max, 0);
  const noise = frame(gray, { system, noise: 46, secamNoise: 46 });
  const next = frame(gray, { system, noise: 46, secamNoise: 46 }, 13);
  assert(delta(noise, next).average > 1);
  const sp = { ...t, ...tapeProfiles.sp, fx: 'both' };
  assert.equal(delta(frame(stripes, sp), frame(stripes, { ...sp, edgeCast: true, unstable: true })).max, 0);
  // Disable the ordinary tape noise to isolate the new field error.
  Object.assign(S, on, { colourNoise: 0 });
  const lines = prepareLines(12, 480, 'home');
  const a = lines[1],
    b = lines[25],
    split = lines[10];
  if (system === 'secam') {
    assert(a === 0 && b === 0 && split !== 0);
  } else if (system === 'pal') assert(a !== 0 && a === -b && split === 0);
  else assert(a === b && a !== 0 && split === 0);
}
console.log('Line memory, noise, colour, neutral grey, tape isolation and tint placement passed.');

// Separate the effects of the deck, the output filter and the FM channel.
const deck = {
  fx: 'tape',
  ...tapeProfiles.vhs,
  tapeJitter: 0,
  headSwitch: false,
  dropouts: 0,
  colourNoise: 0,
};
function meanStep(pixels, offset) {
  let sum = 0;
  let n = 0;
  for (let y = 10; y < 460; y++)
    for (let x = 10; x < 710; x++) {
      const i = (720 * y + x) * 4;
      sum += Math.abs(pixels[i] - pixels[i + 4 * offset]);
      n++;
    }
  return sum / n;
}
const range = [0, 32, 85].map((tapeSoft) => {
  const shot = frame(gray, { ...deck, tapeSoft, tapeNoise: 40 });
  return [meanStep(shot, 1), meanStep(shot, 720)];
});
console.log('Mean adjacent differences on grey (horizontal, vertical)', range);
assert(range[0][0] > range[1][0] && range[1][0] > range[2][0]);
assert(range[1][0] < range[1][1]);
assert.equal(delta(frame(gray, { ...deck, tapeSoft: 100, tapeNoise: 0 }), gray).max, 0);
const head = { ...deck, headSwitch: true, headPosition: 25, headAmount: 145 };
const cleanHead = frame(stripes, deck);
const shifted = frame(stripes, head);
assert.deepEqual(shifted.subarray(0, 456 * 2880), cleanHead.subarray(0, 456 * 2880));
assert(delta(shifted, cleanHead).max > 70);
assert.deepEqual(frame(stripes, { ...head, headAmount: 0 }), cleanHead);

// Test colour-edge streaks on a local yellow-to-cyan step, independently
// of receiver noise. Verify line parity and the return to a uniform patch.
const transition = pattern((x) => (x < 300 ? [214, 192, 0] : [0, 194, 225]));
for (const mode of ['vhs', 'svhs']) {
  const tape = { ...deck, ...tapeProfiles[mode], system: 'secam', headSwitch: false, dropouts: 0 };
  const ref = frame(transition, { ...tape, secamStreaks: 0 });
  const noisy = frame(transition, { ...tape, secamStreaks: 80 });
  assert(delta(ref, noisy, 300, 330).max > 46);
  assert.equal(delta(ref, noisy, 360).max, 0);
  assert.equal(delta(ref, noisy, 0, 278).max, 0);
  assert.deepEqual(frame(gray, tape), frame(gray, { ...tape, secamStreaks: 100 }));
  assert.deepEqual(
    frame(transition, { ...tape, system: 'pal' }),
    frame(transition, { ...tape, system: 'pal', secamStreaks: 100 })
  );
}
assert.equal(secamTrails(100, 12)[1], secamTrails(102, 12)[1]);
assert.equal(secamTrails(102, 12)[0], secamTrails(104, 12)[0]);

// SP timing is independent of band height. Both presets share the same
// clock. The rare second frame must hold the same row as the first.
for (const system of ['pal', 'secam', 'ntsc', 'ntsc59']) {
  const h = system.startsWith('ntsc') ? 480 : 576;
  for (const profile of ['sp', 'spCopy']) {
    Object.assign(S, initial(), tapeProfiles[profile], { system, majorLoss: true, lossInterval: 1 });
    let doubles = 0;
    for (let i = 0; i < 600; i++) {
      const start = lossStart(i);
      S.lossSize = 100;
      const first = lossPlan(start, h);
      assert(first?.singleLine);
      // The line table is reused on the next call.
      const top = first.data.findIndex((v, j) => j % 4 === 1 && v > 0);
      const next = lossPlan(start + 1, h);
      if (next) {
        doubles++;
        assert.equal(next.data.findIndex((v, j) => j % 4 === 1 && v > 0), top);
      }
      assert.equal(lossPlan(start + 2, h), null);
      assert.equal(lossPlan(start + 3, h), null);
      S.lossSize = 1;
      assert.equal(!!lossPlan(start + 1, h), !!next);
    }
    assert(doubles > 0 && doubles < 60, system + ' ' + profile + ' dropout duration');
  }
}

// Single held luma line in Betacam, intermittent streaks in VHS.
for (const system of ['pal', 'secam', 'ntsc', 'ntsc59']) {
  Object.assign(S, initial(), { system, majorLoss: true, lossInterval: 3, spDoc: 100, tapeKind: 'sp' });
  const start = lossStart(0);
  assert.equal(nextLoss(0), start);
  assert.equal(nextLoss(start), lossStart(1));
  assert.equal(lossPlan(start - 1, 480), null);
  assert.equal(lossPlan(start + 4, 480), null);
  const event = lossPlan(start, 480);
  const index = event.data.findIndex((v, i) => i % 4 === 1 && v > 0);
  assert(index > 0);
  const row = (index - 1) / 4;
  assert.equal(event.data[index], 720);
  assert.equal(event.data[index + 1], row - 1);
  // A pair of grey lines with separate vertical and horizontal detail
  // precedes a coloured field. Copying whole RGB lines would erase R'-B'.
  const art = pattern((x, y) => {
    if (y >= row) return [160, 106, 82];
    const v = 90 + 40 * (y & 1) + 36 * (x & 1);
    return [v, v, v];
  });
  const result = (soft, doc = 100) => {
    S.lossSoft = soft;
    S.spDoc = doc;
    const data = art.slice();
    applyFaults({ data, height: 480 }, lossPlan(start, 480), start);
    return data;
  };
  const hard = result(0),
    smooth = result(55),
    wide = result(100);
  assert.deepEqual(result(55), smooth);
  const height = event.data.filter((v, i) => i % 4 === 1 && v > 0).length;
  assert.deepEqual(smooth.subarray(0, row * 2880), art.subarray(0, row * 2880));
  assert.deepEqual(smooth.subarray((row + height) * 2880), art.subarray((row + height) * 2880));
  const luma = (pixels, dx = 0, dy = 0) => {
    const [r, g, b] = rgb(pixels, 350 + dx, row + 4 + dy);
    return 0.299 * r + 0.587 * g + 0.114 * b;
  };
  const diffX = (pixels) => Math.abs(luma(pixels) - luma(pixels, 1));
  const diffY = (pixels) => Math.abs(luma(pixels) - luma(pixels, 0, 1));
  for (const pixels of [hard, smooth, wide]) {
    assert(diffX(pixels) > 34);
    assert.equal(diffY(pixels), 0);
    assert(Math.abs(luma(pixels) - rgb(art, 350, row - 1)[0]) < 0.6);
  }
  const [r, , b] = rgb(smooth, 350, row + 4);
  assert.equal(r - b, 78);
  assert.deepEqual(rgb(hard, 350, row), rgb(hard, 350, row + 4));
  assert.notDeepEqual(rgb(smooth, 350, row), rgb(smooth, 350, row + 4));
  const noiseSharp = result(0, 0),
    noiseSoft = result(100, 0);
  const variation = (pixels) =>
    Array.from({ length: 400 }, (_, i) => Math.abs(luma(pixels, i - 200) - luma(pixels, i - 199))).reduce(
      (a, b) => a + b
    );
  assert(variation(noiseSoft) < variation(noiseSharp) * 0.35);
  S.tapeLevel = 0;
  assert.equal(lossPlan(start, 480), null);
  S.tapeLevel = 100;
  S.tapeKind = 'home';
  const lines = lossPlan(start, 480).data;
  assert(lines.some((v, i) => i % 4 === 1 && v > 0 && v < 720));
  assert(lines.includes(-2));
  S.lossSeed++;
  assert.notEqual(lossStart(0), start);
  S.majorLoss = false;
  assert.equal(lossPlan(lossStart(0), 480), null);
  S.satellite = true;
  const rates = [15, 40, 85].map((v) => {
    S.satDensity = v;
    const plan = satellitePlan(63, 480);
    assert(plan.data.includes(-1));
    return plan.data.filter((k, i) => i % 4 === 1 && k > 0).length;
  });
  assert(rates[2] > rates[1] * 3 && rates[1] > rates[0]);
}
const sat = { system: 'secam', fx: 'both', ...tapeProfiles.vhs, satellite: true, satDensity: 88 };
const off = frame(gray, { ...sat, satellite: false });
assert.deepEqual(off, frame(gray, { ...sat, satLevel: 0 }));
assert.deepEqual(off, frame(gray, { ...sat, satDensity: 0 }));
assert.deepEqual(frame(gray, { ...sat, fx: 'tape' }), frame(gray, { ...sat, fx: 'tape', satellite: false }));
assert.deepEqual(frame(gray, { ...sat, secamLevel: 0 }), frame(gray, { ...sat, fx: 'tape' }));
assert(delta(off, frame(gray, sat)).max > 25);
assert(delta(frame(gray, sat), frame(gray, { ...sat, order: 'airFirst' })).max > 10);
console.log(
  'Playback blur, head switching, SECAM trails, dropout scheduling, held lines and satellite impulses passed.'
);
