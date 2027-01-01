// Offline checks. Run from the extracted folder. No browser or npm packages needed.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
const files = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map((m) => m[1]);
const css = read('styles/fonts.css') + read('styles/style.css');
const js = files.map(read).join('\n');
new Function(js);
assert.equal(new Set(files).size, files.length);
assert(files.length && files.every((f) => /^(?:scripts|compat|languages)\/[\w-]+\.js$/.test(f)));
assert(
  !/document\.cookie|localStorage|sessionStorage|indexedDB|sendBeacon|XMLHttpRequest|new WebSocket|\bfetch\s*\(|serviceWorker/.test(
    js
  )
);
// The canonical link identifies the online copy. It loads no runtime asset.
const canonical = html.match(/<link rel="canonical" href="(https:\/\/[^"]+\/)">/);
assert(canonical, 'Expected one absolute canonical URL for the editor');
const site = canonical[1];
assert(html.includes(`<meta property="og:url" content="${site}">`));
assert(html.includes(`<meta property="og:image" content="${site}branding/github-social-preview.png">`));
assert(fs.existsSync(path.join(__dirname, '..', 'branding', 'github-social-preview.png')));
assert(read('sitemap.xml').includes(`<loc>${site}</loc>`));
assert(
  !/<(?:script|img|iframe|video|link)\b[^>]+(?:href|src)="https?:|@import\s+|url\(["']?https?:/i.test(
    html.replace(canonical[0], '') + css
  )
);
assert(!/;base64,|<style>|<script>/.test(html));
const fonts = [...css.matchAll(/\.\.\/fonts\/([\w-]+\.woff2)/g)];
assert.equal(fonts.length, 16);
assert(read('licenses/LICENSE-plansza-77.txt').includes('SIL OPEN FONT LICENSE Version 1.1'));
assert.deepEqual(fs.readdirSync(path.join(__dirname, '..', 'fonts')).sort(), fonts.map((m) => m[1]).sort());
for (const [, file] of fonts) assert.equal(read('fonts/' + file).slice(0, 4), 'wOF2');
for (const id of ['building', 'meadow', 'parliament']) {
  const jpg = fs.readFileSync(path.join(__dirname, '..', 'images', id + '.jpg'));
  assert(html.includes('images/' + id + '.jpg'));
  const mirror = read('compat/' + id + '.js');
  const expected =
    `// Generated from images/${id}.jpg by tools/prepare-images.mjs\n` +
    `document.getElementById("${id}").src="data:image/jpeg;base64,${jpg.toString('base64')}";\n`;
  assert(mirror === expected, 'Run node tools/prepare-images.mjs to update ' + id);
}
assert(!/Nagraj|Klatka PNG|Raster CG|MediaRecorder|Oba etapy|exportCredit|offlineShell/.test(html + js));
console.log('Local resources, syntax, JPEG fallbacks and storage checks passed.');
const src = ['model', 'bars', 'blanking', 'tape', 'betacam', 'secam', 'signal', 'transport']
  .map((n) => read('scripts/' + n + '.js'))
  .join('\n');
const api = new Function(
  src +
    `\nreturn {S,initial,systems,colourBars,centredBlanking,buildSideMatte,applySideBlanking,placeClip,framesOf,resizeScene,readState,stages,applySignal,template,presets,tapeProfiles,nextLoss}`
)();
const { readState, S, initial, stages, placeClip, framesOf, resizeScene } = api;
// Geometry and display levels of both SD patterns, before output resampling.
for (const [system, { w, h }] of Object.entries(api.systems)) {
  const patches = api.colourBars(system);
  const output = api.colourBars(system, w);
  assert.deepEqual(
    output.map((p) => p.rgb),
    patches.map((p) => p.rgb)
  );
  assert.equal(
    output.reduce((area, p) => area + p.w * p.h, 0),
    w * h
  );
  if (h === 576) assert(output.every((p) => p.w === 96));
  else
    assert.deepEqual(
      output.slice(14).map((p) => p.x),
      [0, 114, 229, 343, 457, 488, 518, 549]
    );
  const loaded = readState({ version: 2, titler: { ...initial(), system, photo: 'bars', lossSoft: 75 } });
  assert.equal(loaded.photo, 'bars');
  assert.equal(loaded.lossSoft, 75);
  const bands = [...new Set(patches.map((p) => p.y))];
  for (const y of bands) {
    const row = patches.filter((p) => p.y === y);
    let cursor = 0;
    for (const p of row) {
      assert.equal(p.x, cursor);
      assert.equal(p.y + p.h, bands.find((next) => next > y) ?? h);
      cursor += p.w;
    }
    assert.equal(cursor, 720);
  }
  const pixels = patches.map((p) => p.rgb);
  if (h === 576) {
    assert.deepEqual(bands, [0]);
    assert(patches.every((p) => p.w === 90));
    assert.deepEqual(pixels, [
      [255, 255, 255],
      [191, 191, 0],
      [0, 191, 191],
      [0, 191, 0],
      [191, 0, 191],
      [191, 0, 0],
      [0, 0, 191],
      [0, 0, 0],
    ]);
  } else {
    assert.deepEqual(bands, [0, 320, 360]);
    assert.deepEqual(
      patches.slice(0, 7).map((p) => p.x),
      [0, 103, 206, 309, 411, 514, 617]
    );
    assert.deepEqual(pixels.slice(0, 7), [
      [196, 196, 196],
      [196, 196, 19],
      [19, 196, 196],
      [19, 196, 19],
      [196, 19, 196],
      [196, 19, 19],
      [19, 19, 196],
    ]);
    assert.deepEqual(
      pixels.slice(7, 14),
      [6, 10, 4, 10, 2, 10, 0].map((i) => pixels[i])
    );
    assert.deepEqual(
      patches.slice(14).map((p) => p.x),
      [0, 129, 257, 386, 514, 549, 583, 617]
    );
    assert.deepEqual(pixels.slice(14), [
      [0, 33, 76],
      [255, 255, 255],
      [51, 0, 106],
      [19, 19, 19],
      [9, 9, 9],
      [19, 19, 19],
      [29, 29, 29],
      [19, 19, 19],
    ]);
  }
}
console.log('EBU and SMPTE geometry, RGB levels, PLUGE and saved selections passed.');
// Opaque black is 255 in the matte. Test the coverage, including half samples.
api.applySideBlanking(null, initial());
api.applySideBlanking(null, { ...initial(), sideBlanking: true, blankLeft: 0, blankRight: 0 });
for (const [system, { h }] of Object.entries(api.systems)) {
  const sides = api.centredBlanking(system);
  const side = system.startsWith('ntsc') ? 6 : 9;
  const values = (settings, y) => {
    const { rgba, span } = api.buildSideMatte(settings, h);
    const get = (x) => rgba[4 * (y * 2 * span + x) + 3];
    const left = Array.from({ length: span }, (_, i) => get(i)),
      right = Array.from({ length: span }, (_, i) => get(2 * span - 1 - i));
    for (const edge of [left, right]) assert(edge.every((n, i) => !i || edge[i - 1] >= n));
    return [left, right];
  };
  const width = (arr) => arr.reduce((s, n) => s + n, 0) / 255;
  const [left, right] = values(sides, 0);
  assert.deepEqual(left, right);
  assert(Math.abs(width(left) - side) < 0.01);
  const [hard] = values({ ...sides, blankSoft: 0 }, h - 1);
  assert(hard.every((a, i) => a === (i < side ? 255 : 0)));
  assert.equal(width(values({ ...sides, blankLeft: 0 }, 0)[0]), 0);
  const [l, r] = values(initial(), Math.floor(h / 2));
  assert(Math.abs(width(l) - 15.5) < 0.05 && Math.abs(width(r) - 8.5) < 0.05);
  const [top] = values(initial(), 0);
  assert(width(top) < width(l) - 1);
}
console.log('Side widths, soft transitions, curvature and bypass passed.');
assert(!readState({ version: 2, titler: { items: [{}] } }).sideBlanking);
const older = readState({ version: 2, titler: { items: [{}] } });
assert.equal(older.lossSoft, 55);
assert(!older.majorLoss && !older.satellite && !older.tapeSoft && !older.secamStreaks);
const limited = readState({
  version: 2,
  titler: {
    items: [{}],
    lossInterval: 0,
    lossSize: -9,
    lossSoft: 101,
    headPosition: 90,
    headAmount: 200,
    tapeSoft: 200,
    secamStreaks: -10,
    satLevel: 202,
    satDensity: -30,
    lossSeed: -1,
  },
});
assert.deepEqual(
  [
    limited.lossInterval,
    limited.lossSize,
    limited.lossSoft,
    limited.headPosition,
    limited.headAmount,
    limited.tapeSoft,
    limited.secamStreaks,
    limited.satLevel,
    limited.satDensity,
    limited.lossSeed,
  ],
  [1, 1, 100, 36, 150, 100, 0, 100, 0, 0]
);
const masked = {
  ...initial(),
  sideBlanking: true,
  blankLeft: 0,
  blankRight: 17.5,
  blankSoft: 3.5,
  majorLoss: true,
  lossInterval: 3,
  lossSeed: 6,
  lossSize: 93,
  satellite: true,
  satDensity: 87,
  satLevel: 62,
  headPosition: 29,
  headAmount: 143,
  tapeSoft: 89,
  secamStreaks: 73,
  blankBow: false,
};
const outOfRange = readState({
  version: 2,
  titler: { ...masked, blankLeft: -9, blankRight: 120, blankSoft: 70 },
});
assert.deepEqual([outOfRange.blankLeft, outOfRange.blankRight, outOfRange.blankSoft], [0, 48, 10]);
for (const scene of [masked, initial()]) {
  const state = readState(JSON.parse(JSON.stringify({ version: 2, titler: scene })));
  assert.deepEqual(state, scene);
}
// Saving and reopening a scene must preserve the signal path and dropout timing.
const secamTape = {
  system: 'secam', family50: 'secam', fx: 'both', tapeAir: true, majorLoss: true, lossInterval: 3,
};
for (const [settings, firstDropout] of [
  [{ ...secamTape, ...api.tapeProfiles.vhs, photo: 'meadow', order: 'airFirst', lossSeed: 5 }, 90],
  [{ ...secamTape, ...api.tapeProfiles.sp, photo: 'building', order: 'tapeFirst', lossSeed: 9 }, 108],
  [{ system: 'pal', fx: 'cvbs', photo: 'parliament', satellite: true, satDensity: 63, satLevel: 94 }, null],
]) {
  const scene = { ...initial(), seconds: 3, ...settings };
  const saved = JSON.stringify({ version: 2, titler: scene });
  const loaded = readState(JSON.parse(saved));
  assert.deepEqual(loaded, scene);
  assert.equal(loaded.bg, 'city');
  assert.equal(loaded.media, '');
  Object.assign(S, loaded);
  if (firstDropout !== null) assert.equal(api.nextLoss(0), firstDropout);
}
for (const [i] of api.presets.entries()) assert(api.template(i).some((l) => l.text.includes('Example')));
for (const tapeKind of ['sp', 'home']) {
  const legacy = readState({
    version: 1,
    raster: {
      items: [{ text: 'Zażółć gęślą jaźń' }],
      photo: 'targowa',
      system: 'secam',
      fx: 'tape',
      tapeKind,
      tapeLevel: 75,
    },
  });
  assert.equal(legacy.photo, 'building');
  assert.equal(legacy.items[0].text, 'Zażółć gęślą jaźń');
  assert.equal(legacy.tapeLevel, 75);
  Object.assign(S, legacy);
  assert.deepEqual(stages(), tapeKind === 'sp' ? ['sp', 'secam'] : ['secam', 'home']);
}
for (const bad of [
  null,
  {},
  { version: 2, titler: { items: [] } },
  { version: 1, raster: { items: [null] } },
  { version: 2, titler: { items: Array(17).fill({}) } },
])
  assert.throws(() => readState(bad));
const sanitised = readState({
  version: 2,
  titler: {
    system: 'invalid',
    active: 88,
    items: [{ cropTop: 80, cropBottom: 58, size: 500, colour: 'red', extra: true }],
  },
});
assert.equal(sanitised.system, 'pal');
assert.equal(sanitised.active, 0);
assert.equal(sanitised.items[0].cropBottom, 19);
assert.equal(sanitised.items[0].size, 128);
assert.equal(sanitised.items[0].colour, initial().items[0].colour);
assert(!Object.hasOwn(sanitised.items[0], 'extra'));
console.log('New and legacy projects, all templates, range checks and invalid inputs passed.');
for (const [system, { n, d }] of Object.entries(api.systems)) {
  Object.assign(S, initial(), { system });
  const layer = S.items[0];
  const len = Math.round((n / d) * 10);
  for (const [a, b] of [
    [0, len],
    [1, 2],
    [5, 150],
    [len - 1, len],
  ]) {
    placeClip(layer, a, b);
    resizeScene(10);
    assert.deepEqual(framesOf(layer), [a, b, len]);
  }
  resizeScene(3);
  const short = Math.round((n / d) * 3);
  assert.deepEqual(framesOf(layer), [short - 1, short, short]);
  resizeScene(10);
  assert.deepEqual(framesOf(layer), [short - 1, len, len]);
  const air = system === 'secam' ? 'secam' : 'sd';
  for (const [fx, expected] of [
    ['clean', []],
    ['tape', ['home']],
    ['cvbs', [air]],
    ['both', ['home', air]],
  ]) {
    S.fx = fx;
    S.order = 'tapeFirst';
    assert.deepEqual(stages(), expected);
    S.order = 'airFirst';
    assert.deepEqual(stages(), expected.slice().reverse());
    Object.assign(S, { level: 0, tapeLevel: 0, secamLevel: 0 });
    const input = {};
    for (const reference of [false, true]) assert.equal(api.applySignal(input, null, 12, reference), input);
  }
  console.log(system, 'timing, both stage orders and zero mix passed.');
}
