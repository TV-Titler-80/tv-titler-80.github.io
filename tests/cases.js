// Shared by the browser diagnostic and the offscreen GLES harness.
function testPattern() {
  const background = new Uint8Array(576 * 720 * 4);
  for (let y = 0; y < 576; y++)
    for (let x = 0; x < 720; x++) {
      const i = (y * 720 + x) * 4;
      const z = x < 360 ? (y < 288 ? [19, 30, 40] : [33, 90, 144]) : [235, 196, 45];
      if (y < 240 && x > 30)
        z.splice(0, 3, (x * 3 + y * 11) % 256, x % 64 < 32 ? 48 : 217, 128 + 120 * Math.sin(0.002 * x * x));
      if (y > 335 && y < 400 && x % 67 < 5) z.fill(247);
      if (y > 465) z.splice(0, 3, (x % 37) * 6, (y % 7) * 32, 42);
      background.set([...z, 255], i);
    }
  return background;
}
// First test both field parities with explicit tape faults. Then test
// ordinary frames without the interlace approximation and with partial mixes.
const testCases = [
  ['pal', 'cvbs'],
  ['ntsc', 'cvbs', null, null, true],
  ['pal', 'tape', 'vhs'],
  ['pal', 'tape', 'svhs'],
  ['ntsc', 'tape', 'worn'],
  ['pal', 'tape', 'sp'],
  ['secam', 'cvbs'],
  ['secam', 'cvbs', null, null, true],
  ['secam', 'both', 'sp', 'tapeFirst'],
  ['secam', 'both', 'svhs', 'airFirst'],
  ['ntsc59', 'both', 'vhs', 'airFirst'],
  ['pal', 'both', 'spCopy', 'tapeFirst'],
  ['secam', 'both', 'vhs', 'tapeFirst', true],
  ['secam', 'both', 'spCopy', 'airFirst', true],
  ['pal', 'cvbs', null, null, false, true],
  ['ntsc', 'both', 'sp', 'airFirst', false, true],
  ['ntsc59', 'both', 'svhs', 'tapeFirst', false, true],
  ['secam', 'both', 'sp', 'tapeFirst', false, true],
  ['secam', 'both', 'vhs', 'airFirst', true, true],
  ['pal', 'both', 'vhs', 'tapeFirst', false, true],
  ['secam', 'tape', 'vhs'],
  ['secam', 'tape', 'svhs'],
  ['secam', 'both', 'vhs', 'airFirst', true, true],
  ['secam', 'both', 'svhs', 'tapeFirst', false, true],
  ['ntsc59', 'both', 'svhs', 'airFirst'],
  ['ntsc', 'tape', 'vhs'],
  ['pal', 'tape', 'svhs'],
  ['pal', 'both', 'worn', 'tapeFirst'],
  ['secam', 'both', 'sp', 'tapeFirst', false, true],
  ['secam', 'both', 'vhs', 'tapeFirst'],
  ['ntsc59', 'tape', 'worn', null, false, true],
  ['secam', 'tape', 'worn', null, false, true],
  // These six cases put the side borders through the real stages.
  ['pal', 'tape', 'vhs'],
  ['secam', 'cvbs'],
  ['secam', 'both', 'sp', 'tapeFirst'],
  ['ntsc', 'both', 'svhs', 'airFirst', false, true],
  ['ntsc59', 'both', 'vhs', 'tapeFirst', true, true],
  ['secam', 'both', 'vhs', 'airFirst'],
  [
    'pal',
    'tape',
    'vhs',
    null,
    false,
    false,
    { majorLoss: true, headAmount: 150, headPosition: 35, tapeSoft: 83 },
  ],
  [
    'secam',
    'both',
    'svhs',
    'airFirst',
    false,
    false,
    { majorLoss: true, secamStreaks: 90, headSwitch: true, headAmount: 0, satellite: true },
  ],
  ['secam', 'both', 'sp', 'tapeFirst', false, false, { majorLoss: true, lossSize: 93, spDoc: 100 }],
  ['ntsc59', 'both', 'spCopy', 'airFirst', false, true, { majorLoss: true, satellite: true, satDensity: 90 }],
  ['ntsc', 'cvbs', null, null, true, false, { satellite: true, satLevel: 100, satDensity: 100 }],
  ['pal', 'cvbs', null, null, false, true, { satellite: true, satDensity: 65 }],
  ['secam', 'cvbs', null, null, true, false, { satellite: true, satDensity: 75 }],
  [
    'secam',
    'both',
    'vhs',
    'tapeFirst',
    true,
    true,
    { satellite: true, majorLoss: true, tapeSoft: 100, secamStreaks: 100 },
  ],
  [
    'ntsc',
    'tape',
    'svhs',
    null,
    false,
    false,
    { headSwitch: true, headAmount: 122, headPosition: 27, tapeSoft: 49 },
  ],
  ['pal', 'tape', 'vhs', null, false, false, { tapeSoft: 0, headAmount: 0, majorLoss: true, lossSize: 100 }],
  ['pal', 'tape', 'sp', null, false, false, { majorLoss: true, lossSoft: 0, lossSize: 93, spDoc: 100 }],
  [
    'secam',
    'both',
    'sp',
    'airFirst',
    false,
    false,
    { majorLoss: true, lossSoft: 55, lossSize: 100, spDoc: 96 },
  ],
  ['ntsc', 'tape', 'sp', null, false, false, { majorLoss: true, lossSoft: 100, lossSize: 100, spDoc: 0 }],
  ['ntsc59', 'both', 'svhs', 'tapeFirst', false, true, { majorLoss: true, lossSoft: 100, lossSize: 70 }],
];

function prepareCase(id) {
  const [system, fx, profile, order, weak, progressive, options] = testCases[id];
  Object.assign(
    S,
    initial(),
    { system, fx, fields: true },
    profile ? tapeProfiles[profile] : {},
    weak ? { ...airProfiles.weak, ...secamProfiles.weak } : {},
    order ? { order } : {}
  );
  if ((id >= 20 && id < 32) || id === 37)
    Object.assign(S, {
      unstable: true,
      flutter: id % 2 ? 25 : 100,
      overload: id % 2 ? 30 : 100,
      edgeCast: true,
      castLevel: id % 2 ? 100 : 38,
      castTone: id % 2 ? 'red' : 'violet',
      castSide: ['left', 'both', 'right'][id % 3],
    });
  if (id >= 32 && id < 38) S.sideBlanking = true;
  if (id === 34 || id === 35) Object.assign(S, centredBlanking(system));
  if (id === 36) Object.assign(S, { blankLeft: 0, blankRight: 19, blankSoft: 0, blankBow: false });
  if (progressive) Object.assign(S, { fields: false, tapeLevel: 68, secamLevel: 71, dropouts: 0 });
  Object.assign(S, options);
  const h = spec().h;
  let f = 57 + id;
  const sp = S.tapeKind === 'sp',
    events = sp ? spEvents : tapeLosses;
  if (profile && !progressive) {
    while (!events(f, h).length && f < 5000) f++;
  }
  if (S.majorLoss) f = lossStart(0);
  return { profile, events, h, f };
}
