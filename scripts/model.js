// Pure project state. Positions are percentages of a 720-sample SD raster.
// The interface language never changes titles or embedded media identifiers.

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const clone = (obj) => JSON.parse(JSON.stringify(obj));
const systems = {
  secam: { w: 768, h: 576, n: 50, d: 1 },
  pal: { w: 768, h: 576, n: 50, d: 1 },
  ntsc: { w: 640, h: 480, n: 60, d: 1 },
  ntsc59: { w: 640, h: 480, n: 60000, d: 1001 },
};
// Widths in samples of the 720-wide SD raster. A preset copies these
// settings once. Manual widths survive a system change.
const vhsBlanking = { blankLeft: 15.5, blankRight: 8.5, blankSoft: 4, blankBow: true };
function centredBlanking(system) {
  // 702 active samples at 625/50, or the 708-sample 525-line clean aperture.
  const side = system.startsWith('ntsc') ? 6 : 9;
  return { blankLeft: side, blankRight: side, blankSoft: 2, blankBow: false };
}
// Use the original filenames (without extensions) as IDs so projects made
// with local TTFs also open with the bundled WOFF2 faces.
const singleWeightFonts = new Map([
  ['Plansza77-Regular', 'Plansza ’77 Regular'],
  ['Plansza77Raster-Regular', 'Plansza ’77 Raster'],
]);
const fonts = [
  'Inter', 'Source Serif 4', 'Oswald', 'Barlow Condensed', 'Source Code Pro', 'Outfit', 'Kalam',
  ...singleWeightFonts.keys(),
];
const presets = [
  'Czołówka',
  'Podpis',
  'Napisy końcowe',
  'Pasek',
  'Plansza',
  'Ekipa filmowa',
  'Pasek z liniami',
];
const photos = {
  building: 'Fallingwater, 1985',
  meadow: 'Łąka w Bawarii',
  parliament: 'Parlament w Budapeszcie',
};
const cropKeys = ['cropTop', 'cropBottom', 'cropLeft', 'cropRight'];
const opposite = {
  cropTop: 'cropBottom',
  cropBottom: 'cropTop',
  cropLeft: 'cropRight',
  cropRight: 'cropLeft',
};
const cropDefaults = { crop: false, cropTop: 8, cropBottom: 8, cropLeft: 8, cropRight: 8, cropPlate: false };
const palette = ['#ffffff', '#101018', '#ffdf49', '#ff686b', '#6edadd', '#b69aff'];
const backdrops = ['#00ff00', '#0000ff', '#000000', '#143f92', '#730e42', '#f5f5f5'];
const layers = (extra = {}) =>
  Object.assign(
    {
      text: 'Example text',
      name: 'Tytuł',
      renamed: false,
      font: fonts[0],
      bold: true,
      italic: true,
      align: 'center',
      size: 54,
      width: 107,
      spacing: 2,
      leading: 160,
      colour: '#ffdf49',
      edge: true,
      edgeSize: 2,
      edgeColour: '#110f19',
      shadow: true,
      offset: 5,
      shadowColour: '#090714',
      angle: 45,
      solid: true,
      ...cropDefaults,
      roles: false,
      roleFont: fonts[0],
      roleColour: '#fff280',
      roleScale: 70,
      x: 50,
      y: 71,
      visible: true,
      bar: 'none',
      barColour: '#152b74',
      opacity: 90,
      padX: 50,
      padY: 50,
      barOffset: 0,
      ruleSize: 0,
      ruleLength: 215,
      borderSize: 0,
      borderColour: '#fff2d6',
      ink: 100,
      uppercase: false,
      anim: 'still',
      delay: 0,
      finish: 0,
      fadeIn: 0,
      fadeOut: 0,
    },
    extra
  );
function template(i) {
  const cold = { colour: '#f7f6ed', italic: false };
  const sub = { ...cold, bold: false, edgeSize: 1, offset: 3 };
  switch (i) {
    case 1:
      return [
        layers({
          ...cold,
          text: 'Example name',
          name: 'Nazwisko',
          align: 'left',
          size: 30,
          x: 12,
          y: 74,
          width: 97,
          edgeSize: 1,
          offset: 4,
        }),
        layers({
          ...sub,
          text: 'Example role',
          name: 'Funkcja',
          align: 'left',
          size: 20,
          x: 12,
          y: 81.5,
          italic: true,
          spacing: 1,
        }),
      ];
    case 2:
      return [
        layers({
          ...cold,
          text: 'Directed by\nExample name\n\nCamera\nExample name\n\nEditing\nExample name\n\nSound\nExample name\n\nProduction\nExample Studio\n\n\nTHE END',
          name: 'Lista',
          font: fonts[1],
          size: 25,
          leading: 165,
          anim: 'up',
          offset: 3,
          edgeSize: 1,
          spacing: 1,
          width: 100,
          y: 50,
        }),
      ];
    case 3:
      return [
        layers({
          ...cold,
          text: 'Example text    •    Coming up    •    19.30   Evening news    •    20.00   Feature film    •    21.45   Sports',
          name: 'Pasek',
          size: 23,
          anim: 'left',
          y: 83,
          edge: false,
          offset: 2,
          bar: 'band',
          barColour: '#152e83',
          opacity: 96,
          spacing: 1,
        }),
      ];
    case 4:
      return [
        layers({
          ...cold,
          text: 'Example title',
          name: 'Plansza',
          font: fonts[1],
          size: 54,
          spacing: 5,
          edgeSize: 1,
          offset: 4,
          y: 50,
          width: 103,
        }),
      ];
    case 5:
      return [
        layers({
          ...cold,
          text: '*Written and directed by\nExample name\n\n*Photography\nExample name\n\n*Camera\nExample name\nExample name\n\n*Editing\nExample name\n\n*Sound\nExample name\n\n*Production\nExample Studio',
          name: 'Ekipa',
          font: fonts[1],
          size: 43,
          width: 113,
          leading: 149,
          anim: 'up',
          offset: 7,
          edgeSize: 1,
          edgeColour: '#16141c',
          shadowColour: '#090911',
          spacing: 0,
          y: 50,
          crop: true,
          cropTop: 5,
          cropBottom: 9,
          cropLeft: 0,
          cropRight: 0,
          roles: true,
        }),
      ];
    case 6:
      return [
        layers({
          text: 'Example text     18.00   Local news     18.30   Sports     19.30   Evening news     20.00   Feature film',
          name: 'Zapowiedzi',
          font: fonts[0],
          italic: false,
          colour: '#f4ec86',
          size: 31,
          width: 92,
          spacing: 1,
          anim: 'left',
          y: 81,
          edgeSize: 1,
          offset: 4,
          bar: 'rails',
          barColour: '#e2e3ff',
          opacity: 95,
          crop: true,
          cropTop: 0,
          cropBottom: 0,
          cropLeft: 8,
          cropRight: 8,
        }),
      ];
    default:
      return [
        layers({ y: 65, size: 53 }),
        layers({
          ...cold,
          text: 'Example subtitle',
          name: 'Podtytuł',
          size: 24,
          width: 100,
          spacing: 2,
          edgeSize: 1,
          offset: 3,
          y: 78,
          bar: 'rules',
          barColour: '#fff7dd',
        }),
      ];
  }
}
function initial() {
  return {
    name: 'Projekt bez nazwy',
    system: 'pal',
    seconds: 10,
    chosen: 0,
    active: 0,
    items: template(0),
    bg: 'city',
    photo: 'building',
    bgColor: '#00ff00',
    media: '',
    fit: 'cover',
    loopVideo: true,
    trim: 0,
    fx: 'cvbs',
    tapeAir: false,
    sideBlanking: false,
    ...vhsBlanking,
    family50: 'pal',
    family60: 'ntsc',
    unstable: false,
    flutter: 25,
    overload: 30,
    edgeCast: false,
    castLevel: 38,
    castTone: 'violet',
    castSide: 'right',
    order: 'tapeFirst',
    cross: 100,
    cvbsDelay: 74,
    accelerate: true,
    svhs: false,
    tapeKind: 'home',
    spDelay: 9,
    spSkew: 5,
    spDoc: 96,
    secamLevel: 100,
    secamLeak: 21,
    secamNoise: 7,
    secamDelay: 12,
    secamSpots: 2,
    level: 47,
    noise: 10,
    jitter: 4,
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
    majorLoss: false,
    lossInterval: 8,
    lossSeed: 0,
    lossSize: 48,
    lossSoft: 55,
    satellite: false,
    satDensity: 35,
    satLevel: 82,
    colourNoise: 18,
    ringing: 24,
    fields: false,
    grid: 1,
    aa: 4,
    soft: 14,
  };
}
let S = initial(),
  frame = 0,
  playing = false,
  mode = 'text',
  rendering = false,
  loop = true;
const layer = () => S.items[S.active],
  spec = () => systems[S.system],
  fps = () => spec().n / spec().d,
  count = () => Math.max(1, Math.round(S.seconds * fps()));

const motionNames = { still: 'Bez ruchu', up: 'W górę', down: 'W dół', left: 'W lewo', right: 'W prawo' };
// Clip out-points are exclusive. Zero denotes the end of the current scene.
function framesOf(l, n = count()) {
  const a = clamp(Math.round(l.delay * fps()), 0, n - 1);
  return [a, clamp(Math.round((l.finish || S.seconds) * fps()), a + 1, n), n];
}
function placeClip(l, first, end) {
  const n = count(),
    a = clamp(Math.round(first), 0, n - 1),
    b = clamp(Math.round(end), a + 1, n);
  l.delay = a / fps();
  l.finish = b === n ? 0 : b / fps();
}

function resizeScene(v) {
  S.seconds = clamp(Number(v.toFixed(3)), 0.1, 600);
  for (const l of S.items) {
    const [start, end] = framesOf(l);
    placeClip(l, start, end);
  }
}
// Read only fields created by this application. Never insert project strings as HTML.
function readState(obj) {
  if (!obj || typeof obj !== 'object') throw Error('To nie jest projekt TV Titler 80.');
  const legacy = obj.version === 1;
  if (obj.version === 2) obj = { raster: obj.titler, version: 2 };
  if (
    (!legacy && obj.version !== 2) ||
    !Array.isArray(obj.raster?.items) ||
    !obj.raster.items.length ||
    obj.raster.items.length > 16
  )
    throw Error('To nie jest projekt TV Titler 80.');
  const enums = {
    tapeKind: ['home', 'sp'],
    system: Object.keys(systems),
    anim: Object.keys(motionNames),
    photo: [...Object.keys(photos), 'bars'],
    bar: ['none', 'box', 'band', 'rules', 'rails'],
    align: ['left', 'center', 'right'],
    fit: ['stretch', 'cover', 'contain'],
    fx: ['clean', 'cvbs', 'tape', 'both'],
    family50: ['pal', 'secam'],
    family60: ['ntsc', 'ntsc59'],
    castTone: ['violet', 'red'],
    castSide: ['right', 'left', 'both'],
    order: ['airFirst', 'tapeFirst'],
    bg: ['city', 'media', 'color'],
    grid: [0, 1, 2, 3],
    aa: [2, 4, 16, 256],
  };
  const limits = {
    padX: [0, 200],
    padY: [0, 200],
    barOffset: [-100, 100],
    ruleSize: [0, 36],
    ruleLength: [10, 600],
    borderSize: [0, 16],
    ink: [0, 100],
    blankLeft: [0, 48],
    blankRight: [0, 48],
    blankSoft: [0, 10],
    flutter: [0, 100],
    overload: [0, 100],
    castLevel: [0, 100],
    cross: [0, 150],
    cvbsDelay: [-180, 180],
    spDelay: [-150, 150],
    spSkew: [-160, 160],
    spDoc: [0, 100],
    secamLevel: [0, 100],
    secamLeak: [0, 100],
    secamNoise: [0, 100],
    secamDelay: [-180, 180],
    secamSpots: [0, 100],
    tapeLevel: [0, 100],
    tapeNoise: [0, 100],
    tapeJitter: [0, 100],
    bandwidth: [1.8, 5.5],
    chroma: [0.2, 2.4],
    ycDelay: [-12, 12],
    dropouts: [0, 100],
    headAmount: [0, 150],
    headPosition: [1, 36],
    tapeSoft: [0, 100],
    secamStreaks: [0, 100],
    lossInterval: [1, 60],
    lossSeed: [0, 65535],
    lossSize: [1, 100],
    lossSoft: [0, 100],
    satDensity: [0, 100],
    satLevel: [0, 100],
    colourNoise: [0, 100],
    ringing: [0, 100],
    cropTop: [0, 99],
    cropBottom: [0, 99],
    cropLeft: [0, 99],
    cropRight: [0, 99],
    roleScale: [40, 100],
    seconds: [0.1, 600],
    level: [0, 100],
    soft: [0, 80],
    noise: [0, 100],
    jitter: [0, 100],
    trim: [0, 86400],
    x: [-50, 150],
    y: [-50, 150],
    size: [8, 128],
    width: [50, 170],
    leading: [90, 300],
    spacing: [-8, 28],
    angle: [0, 360],
    edgeSize: [1, 12],
    offset: [1, 24],
    fadeIn: [0, 5],
    fadeOut: [0, 5],
    delay: [0, 600],
    finish: [0, 600],
    opacity: [0, 100],
  };
  const read = (dst, from) => {
    for (const k of Object.keys(dst)) {
      if (k === 'items' || !Object.hasOwn(from, k) || typeof from[k] !== typeof dst[k]) continue;
      let v = from[k];
      if (enums[k] && !enums[k].includes(v)) continue;
      if (typeof v === 'number' && !Number.isFinite(v)) continue;
      if (limits[k]) v = clamp(v, ...limits[k]);
      if (typeof v === 'string' && /colour|color/i.test(k) && !/^#[0-9a-f]{6}$/i.test(v)) continue;
      if (typeof v === 'string') v = v.slice(0, k === 'text' ? 30000 : 260);
      dst[k] = v;
    }
    return dst;
  };
  if (obj.raster.items.some((l) => !l || Array.isArray(l) || typeof l !== 'object'))
    throw Error('To nie jest projekt TV Titler 80.');
  const s = read(initial(), obj.raster);
  s.items = obj.raster.items.map((l) => read(layers(), l));
  if (legacy && s.fx === 'tape' && s.system === 'secam') {
    s.fx = 'both';
    s.order = s.tapeKind === 'sp' ? 'tapeFirst' : 'airFirst';
  }
  if (s.fx === 'both' || s.fx === 'tape') s.tapeAir = s.fx === 'both';
  s[s.system.startsWith('ntsc') ? 'family60' : 'family50'] = s.system;
  if (legacy && s.tapeKind === 'home' && s.bandwidth >= 4.5) s.svhs = true;
  // Don't soften existing projects or introduce new edge streaks on load.
  if (!Object.hasOwn(obj.raster, 'tapeSoft')) s.tapeSoft = 0;
  if (!Object.hasOwn(obj.raster, 'secamStreaks')) s.secamStreaks = 0;
  s.chroma = s.tapeKind === 'sp' ? clamp(s.chroma, 0.6, 2.4) : clamp(s.chroma, 0.2, 1.2);
  for (const l of s.items) {
    l.cropBottom = Math.min(l.cropBottom, 99 - l.cropTop);
    l.cropRight = Math.min(l.cropRight, 99 - l.cropLeft);
  }
  if (s.fx === 'tape' && !Object.hasOwn(obj.raster, 'tapeLevel')) {
    s.tapeNoise = s.noise;
    s.tapeJitter = s.jitter;
    s.tapeLevel = s.level;
  }
  s.chosen = clamp(Math.trunc(s.chosen), -1, presets.length - 1);
  s.active = clamp(Math.trunc(s.active), 0, s.items.length - 1);
  return s;
}
