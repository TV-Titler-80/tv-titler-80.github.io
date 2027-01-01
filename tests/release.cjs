// Check the browser's real project loader and translation lookup without a DOM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const list = (dir) => fs.readdirSync(path.join(root, dir)).sort();
const html = read('index.html');
const packs = [...html.matchAll(/<script src="(languages\/[^"]+\.js)"><\/script>/g)].map((m) => m[1]);
assert.deepEqual(
  packs.map((p) => path.basename(p)).sort(),
  list('languages').filter((p) => p.endsWith('.js'))
);
assert.match(html, /<html lang="en">/);
assert.match(html, /<select id="language"/);
const code = ['scripts/model.js', 'compat/projects.js', 'scripts/labels.js', 'scripts/i18n.js', ...packs]
  .map(read)
  .join('\n');
const api = new Function(
  code +
    '\nreturn {bundledProjects,readState,fonts,lang,languages,labelIds,t,msg,registerLanguage,select:code=>lang=code};'
)();
const { readState, bundledProjects, languages, labelIds } = api;
assert.equal(api.lang, 'en');
const baseline = languages.get('en').strings;
const intro = html.match(/<span class="intro">([^<]+)<\/span>/)[1];
assert.equal(intro, baseline.aTelevisionTitlerInspiredByThe);
assert.equal(labelIds[intro], 'aTelevisionTitlerInspiredByThe');
const keys = Object.keys(baseline).sort();
assert(languages.has('pl'));
const slots = (v) => (v.match(/\{\w+\}/g) || []).sort();
for (const [code, pack] of languages) {
  assert(packs.includes('languages/' + code + '.js'), 'Use the canonical locale code as filename');
  assert.equal(pack.name.trim().length > 0, true);
  const localKeys = Object.keys(pack.strings).sort();
  if (code === 'pl' || code === 'en') {
    assert.deepEqual(localKeys, keys);
    for (const block of ['help', 'privacy', 'credits']) assert(pack[block]?.trim().length > 0, block);
  }
  for (const key of localKeys) {
    assert(Object.hasOwn(baseline, key), code + ' unknown ID ' + key);
    const v = pack.strings[key];
    assert(typeof v === 'string' && v.trim(), code + ' empty value ' + key);
    assert.deepEqual(slots(v), slots(baseline[key]), code + ' placeholders ' + key);
  }
  api.select(code);
  for (const key of keys) assert.equal(api.t('@' + key), pack.strings[key] ?? baseline[key]);
  for (const [text, key] of Object.entries(labelIds)) {
    assert(Object.hasOwn(baseline, key), key);
    assert.equal(api.t(text), pack.strings[key] ?? baseline[key]);
  }
  console.log(code, localKeys.length + '/' + keys.length, 'interface messages');
}
const views =
  html +
  read('tests/gpu.js') +
  '\n' +
  ['app', 'help', 'io', 'panels', 'timeline', 'i18n'].map((f) => read('scripts/' + f + '.js')).join('\n');
for (const m of views.replace(/^\s*\/\/.*$/gm, '').matchAll(/(?:msg\(\s*['"]|['"]@)(\w+)['"]/g))
  assert(Object.hasOwn(baseline, m[1]), m[1]);
api.registerLanguage({ code: 'en-XA', name: 'Test', strings: { project: 'Project test' } });
api.select('en-XA');
assert.equal(api.t('Projekt...'), 'Project test');
assert.equal(api.msg('language'), baseline.language);
assert.equal(api.msg('layerNumber', { n: 2 }), baseline.layerNumber.replace('{n}', '2'));
const ids = Object.keys(bundledProjects);
assert.equal(ids[0], 'about-roll');
assert.deepEqual(
  ids.map((id) => id + '.json').sort(),
  list('projects').filter((p) => p.endsWith('.json'))
);
assert(new Set(ids.map((id) => bundledProjects[id].titler.name)).size === ids.length);
for (const id of ids) {
  const input = JSON.parse(read('projects/' + id + '.json'));
  assert.deepEqual(bundledProjects[id], input);
  const scene = readState(input);
  assert.deepEqual(scene, input.titler, id + ' changed during load');
  assert(scene.name && !/projekt bez nazwy|untitled/i.test(scene.name));
  for (const layer of scene.items) {
    assert(api.fonts.includes(layer.font), id + ' requires ' + layer.font);
    if (layer.roles) assert(api.fonts.includes(layer.roleFont), id + ' requires ' + layer.roleFont);
    assert(layer.renamed && layer.name.trim() && !/^(?:warstwa|layer)\s*\d*$/i.test(layer.name), id);
  }
  scene.items[0].text = 'edited';
  assert.deepEqual(readState(bundledProjects[id]), input.titler, id + ' mutated the bundled data');
}
console.log('Language fallbacks and ' + ids.length + ' bundled projects passed.');
