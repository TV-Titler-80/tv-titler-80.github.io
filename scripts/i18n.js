// Language packs are ordinary local scripts so the same build works over
// HTTPS and from a folder. No cookies, storage, network lookup or bundler.
const languages = new Map();
let lang = 'en';
let pluralRules = new Intl.PluralRules(lang);
let decimalMark = '.';

function registerLanguage(pack) {
  const { code, name, strings } = pack;
  if (!name || !strings || languages.has(code) || Intl.getCanonicalLocales(code)[0] !== code)
    throw Error('Invalid or duplicate language ' + code);
  languages.set(code, pack);
}

function msg(id, values = {}) {
  const active = languages.get(lang)?.strings;
  const text = (active && Object.hasOwn(active, id) && active[id]) || languages.get('en').strings[id];
  if (typeof text !== 'string') throw Error('Missing message ' + id);
  return text.replace(/\{(\w+)\}/g, (token, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : token
  );
}

function lookupId(text) {
  if (Object.hasOwn(labelIds, text)) return labelIds[text];
  if (text.startsWith('@') && Object.hasOwn(languages.get('en').strings, text.slice(1))) return text.slice(1);
}
function t(s) {
  if (typeof s !== 'string') return s;
  const id = lookupId(s);
  if (id) return msg(id);
  if (s.endsWith(' HEX')) return t(s.slice(0, -4)) + ' HEX';
  if (s.startsWith('Paleta dla pola '))
    return msg('paletteLabel', { name: t(s.slice('Paleta dla pola '.length)) });
  return s;
}
function layerName(l) {
  if (l.renamed) return l.name;
  const match = /^Warstwa (\d+)$/.exec(l.name);
  return match ? msg('layerNumber', { n: match[1] }) : t(l.name);
}

const originalLabels = new WeakMap();
function translateTree(root) {
  const scan = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      if (n.nodeType !== 1) return NodeFilter.FILTER_ACCEPT;
      if (
        n.matches(
          'svg, [translate=no], #lanes, #ticks, .mediaName, #typeface option, #layers option, #sel-roleFont option, #signalSummary, #play, #tc, #endTC'
        )
      )
        return NodeFilter.FILTER_REJECT;
      if (root.classList.contains('app') && n.matches('#presets,#panel')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  for (let n = scan.nextNode(); n; n = scan.nextNode()) {
    if (n.nodeType === 3) {
      if (
        !n.data.trim() ||
        n.parentNode.tagName === 'TEXTAREA' ||
        (n.parentNode.id === 'duration' && n.parentNode.firstChild !== n)
      )
        continue;
      const source = originalLabels.get(n) ?? n.data;
      const key = source.trim();
      if (!lookupId(key)) continue;
      originalLabels.set(n, source);
      const translated = source.replace(key, () => t(key));
      if (translated !== n.data) n.data = translated;
    } else {
      const values = originalLabels.get(n) || {};
      for (const k of ['aria-label', 'title', 'placeholder', 'alt']) {
        if (!n.hasAttribute(k)) continue;
        values[k] ??= n.getAttribute(k);
        n.setAttribute(k, t(values[k]));
      }
      originalLabels.set(n, values);
    }
  }
}

const icon = (k) =>
  `<svg width="16" height="16" class="icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${artwork[k]}</svg>`;
const actions = {
  project: 'FolderOpen',
  undo: 'Undo2',
  redo: 'Redo2',
  export: 'Download',
  full: 'Maximize2',
  exitFull: 'Minimize2',
  first: 'SkipBack',
  prev: 'StepBack',
  next: 'StepForward',
  last: 'SkipForward',
  newTrack: 'Plus',
  raise: 'ChevronsUp',
  lower: 'ChevronsDown',
  renameLayer: 'Pencil',
  add: 'Plus',
  copy: 'Copy',
  remove: 'Trash2',
  eye: 'Eye',
  loadFont: 'FolderOpen',
  loadMedia: 'FileInput',
  rename: 'Pencil',
  save: 'Save',
  open: 'FolderInput',
  demos: 'Library',
  reset: 'Undo2',
};
function decorate(root) {
  for (const el of all('button, [data-icon]', root)) {
    const k =
      el.dataset.icon ||
      actions[el.id] ||
      { text: 'Type', motion: 'Move', clip: 'Scissors', bg: 'Image', fx: 'SlidersHorizontal' }[
        el.dataset.tab
      ];
    if (!k) continue;
    if (['eye', 'renameLayer', 'copy', 'remove'].includes(el.id)) {
      el.title = el.textContent;
      el.setAttribute('aria-label', el.title);
      el.textContent = '';
    }
    if (!el.textContent && el.title) el.setAttribute('aria-label', el.title);
    el.insertAdjacentHTML('afterbegin', icon(el.id === 'eye' && !layer().visible ? 'EyeOff' : k));
  }
}
function setPlayIcon(state) {
  const el = $('play');
  el.innerHTML = icon(state ? 'Pause' : 'Play');
  el.title = t(state ? 'Pauza (spacja)' : 'Odtwórz (spacja)');
  el.setAttribute('aria-label', el.title);
}
function updateSummary() {
  $('standardReadout').textContent =
    (S.system.startsWith('ntsc') ? 'NTSC' : S.system.toUpperCase()) +
    ' · ' +
    formatNum(+fps().toFixed(2)) +
    ' fps';
  const flow = stages().map((k) =>
    k === 'sp'
      ? 'Betacam SP'
      : k === 'home'
        ? S.svhs
          ? 'S-VHS'
          : 'VHS'
        : S.satellite && S.satDensity && S.satLevel && (k === 'secam' ? S.secamLevel : S.level)
          ? t('TV (SAT)')
          : t('Odbiór TV')
  );
  const engine = !flow.length ? '' : S.accelerate && studioGpu ? ' · GPU' : ' · CPU';
  $('signalSummary').textContent =
    `${S.system.startsWith('ntsc') ? 'NTSC' : S.system.toUpperCase()} · ${spec().w} × ${spec().h} · ${formatNum(+fps().toFixed(2))}p · ${flow.join(' / ') || t('Czysty')}${engine}`;
}

// Shared by the editor and the optional GPU diagnostic page.
function languagePicker(onSwitch) {
  const picker = $('language');
  for (const [code, pack] of languages) {
    const option = new Option(pack.name, code);
    option.lang = code;
    picker.add(option);
  }
  function useLanguage(next) {
    lang = languages.has(next) ? next : 'en';
    pluralRules = new Intl.PluralRules(lang);
    decimalMark =
      new Intl.NumberFormat(lang).formatToParts(1.5).find((p) => p.type === 'decimal')?.value || '.';
    document.documentElement.lang = lang;
    picker.value = lang;
    picker.title = msg('language');
    picker.setAttribute('aria-label', picker.title);
    onSwitch();
  }
  picker.onchange = () => useLanguage(picker.value);
  const requested = new URLSearchParams(location.search).get('lang') || location.hash.slice(1);
  useLanguage(requested);
}

function initUI() {
  const main = document.querySelector('.app');
  decorate(main);
  languagePicker(() => {
    $('toast').hidden = true;
    document.title = msg('pageTitle');
    translateTree(main);
    listPresets();
    setPlayIcon(playing);
    refresh();
    updateSummary();
  });
}
