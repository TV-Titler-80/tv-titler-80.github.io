const fs = require('node:fs'),
  path = require('node:path');
const output = process.argv[2];
if (!output) throw Error('Use a temporary output directory');
fs.mkdirSync(output, { recursive: true });
const save = (name, data) => fs.writeFileSync(path.join(output, name), data);
const read = (name) => fs.readFileSync(path.join(__dirname, '..', 'scripts', name + '.js'), 'utf8');
const lib =
  read('model') +
  '\n' +
  ['blanking', 'tape', 'betacam', 'secam', 'signal', 'transport', 'studiogl'].map(read).join('\n');
const shared = fs.readFileSync(path.join(__dirname, 'cases.js'), 'utf8');
const model = new Function(
  lib +
    '\n' +
    shared +
    `;return {S,lossKernel,playbackKernel,satellitePlan,lossPlan,buildSideMatte,testCases,testPattern,prepareCase,spFilters,homeTaps,homeControls,prepareLines,lumaTaps,filterReference,stages,studioVertex,studioSteps,studioBase}`
)();
const { S, studioVertex, studioSteps, studioBase } = model;
save('stages.json', JSON.stringify({ studioVertex, studioSteps, studioBase }));
const fixtures = [];
const background = model.testPattern();
save('source.bin', background);
for (let id = 0; id < model.testCases.length; id++) {
  const { profile, events, h, f } = model.prepareCase(id);
  const source = new Uint8ClampedArray(background.subarray(0, h * 720 * 4));
  if (S.sideBlanking) {
    // Feed the same source through the reference and the offscreen GL path.
    const { span, rgba } = model.buildSideMatte(S, h);
    for (let row = 0; row < h; row++)
      for (let col = 0; col < 2 * span; col++) {
        const i = 4 * (row * 720 + (col < span ? col : 720 - 2 * span + col));
        const coverage = rgba[(row * 2 * span + col) * 4 + 3] / 255;
        for (let j = 0; j < 3; j++) source[i + j] *= 1 - coverage;
      }
    save(id + '-input.bin', source);
  }
  const render = (frame) => {
    const input = { height: h, data: source.slice() };
    model.filterReference(input, frame, model.stages());
    return Buffer.from(input.data);
  };
  const result = render(f);
  render(f + 3);
  if (!render(f).equals(result)) throw Error('Non repeatable ' + id);
  save(id + '.ref', result);
  const flow = model.stages();
  for (const kind of flow)
    if (kind !== 'secam') {
      const lines = model.prepareLines(f, h, kind);
      save(id + '-' + kind + '.bin', Buffer.from(lines.buffer));
    }
  const taps = model.spFilters();
  function storePlan(name, plan) {
    if (!plan) return 0;
    save(id + '-' + name + '.bin', Buffer.from(plan.data.buffer, plan.data.byteOffset, plan.data.byteLength));
    return plan.slots;
  }
  fixtures.push({
    playback: [...model.playbackKernel()],
    lossWeights: [...model.lossKernel()],
    loss: storePlan('loss', model.lossPlan(f, h)),
    sat: storePlan('sat', model.satellitePlan(f, h)),
    id,
    h,
    f,
    S: { ...S },
    flow,
    profile,
    taps: Array.from(taps.y, (v, i) => [v, taps.c[i], taps.c[i]]).flat(),
    home: [...model.homeTaps()],
    faults: [...model.homeControls()],
    low: [...model.lumaTaps(1.76, 0)],
    hits: events(f, h),
  });
}
save('test.json', JSON.stringify(fixtures));
console.log('All reference frames are repeatable.');
