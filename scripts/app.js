// Apply user edits, group undo actions and advance playback from a single clock.
const panel = $('panel'),
  dlg = $('dialog');
let toastTimer,
  historyBack = [],
  historyNext = [],
  lastMutation = '',
  lastChange = 0,
  origin = 0,
  raf = 0,
  guideTimer = 0;
const formatNum = (n) => Number(n.toFixed(3)).toString().replace('.', decimalMark);
function tip(msg, ms = 3200) {
  clearTimeout(toastTimer);
  $('toast').hidden = false;
  $('toast').textContent = t(msg);
  toastTimer = setTimeout(() => ($('toast').hidden = true), ms);
}
function historyButtons() {
  $('undo').disabled = !historyBack.length;
  $('redo').disabled = !historyNext.length;
}
function remember(key = '') {
  const now = performance.now();
  if (!key || key !== lastMutation || now - lastChange > 700) {
    // Returning to a particular tape fault requires the exact playhead.
    historyBack.push({ state: clone(S), frame });
    if (historyBack.length > 65) historyBack.shift();
  }
  lastMutation = key;
  lastChange = now;
  historyNext = [];
  historyButtons();
}
function restore(from, to) {
  if (!from.length || rendering) return;
  pause();
  to.push({ state: clone(S), frame });
  const previous = from.pop();
  S = previous.state;
  frame = previous.frame;
  lastMutation = '';
  refresh();
  if (movie()) seekTo(frame);
}
function timecode(f) {
  const nominal = Math.round(fps()),
    pad = (n) => String(n).padStart(2, '0');
  return [Math.floor(f / nominal / 60), Math.floor(f / nominal) % 60, f % nominal].map(pad).join(':');
}
function clock() {
  const n = count();
  frame = clamp(frame, 0, n - 1);
  $('tc').textContent = timecode(frame);
  $('endTC').textContent = timecode(n);
  $('seek').max = n - 1;
  $('seek').value = frame;
  $('duration').querySelector('span').textContent = formatNum(S.seconds) + ' s';
  updateTimeline();
}
function pane(reset = false) {
  const pos = reset ? 0 : panel.scrollTop;
  all('#tabs button').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === mode);
    b.setAttribute('aria-pressed', mode === b.dataset.tab);
  });
  panel.innerHTML = { text: textPane, motion: motionPane, clip: clipPane, bg: bgPane, fx: fxPane }[mode]();
  decorate(panel);
  translateTree(panel);
  windowInfo();
  panel.scrollTop = pos;
}
function refresh(reset = false) {
  $('projName').textContent = S.name === 'Projekt bez nazwy' ? t(S.name) : S.name;
  $('selection').hidden = true;
  all('.preset').forEach((el, i) => {
    el.classList.toggle('active', S.chosen === i);
    el.setAttribute('aria-pressed', S.chosen === i);
  });
  historyButtons();
  invalidate();
  lastTimeline = '';
  clock();
  pane(reset);
  draw();
}

function listPresets() {
  $('presets').innerHTML = presets
    .map(
      (label, i) =>
        `<button data-index="${i}" class="preset" title="${esc(msg('applyTemplate', { name: t(label) }))}">${esc(t(label))}</button>`
    )
    .join('');
}
function switchSystem(id) {
  const rel = frame / fps(),
    h = spec().h;
  S.system = id;
  S[id.startsWith('ntsc') ? 'family60' : 'family50'] = id;
  frame = Math.round(rel * fps());
  if (h !== spec().h)
    for (const l of S.items) {
      for (const k of ['size', 'offset', 'edgeSize', 'spacing']) {
        const [lo, hi] = { size: [8, 128], offset: [1, 24], edgeSize: [1, 12], spacing: [-8, 28] }[k];
        l[k] = clamp(Math.round((l[k] * spec().h) / h), lo, hi);
      }
    }
}
function setDuration(v) {
  resizeScene(v);
  clock();
}
function previewPosition() {
  let l = layer();
  let time = l.delay + ((l.finish || S.seconds) - l.delay) * 0.5;
  if (l.anim === 'still' && l.fadeIn === 0 && l.delay === 0) time = 0;
  seekTo(Math.round(time * fps()));
}
function setKey(k, val, merge = false) {
  const l = layer(),
    target = Object.hasOwn(S, k) ? S : l;
  if (typeof target[k] === 'number') val = Number(val);
  if (cropKeys.includes(k)) val = clamp(Math.round(val * 10) / 10, 0, +(99 - l[opposite[k]]).toFixed(1));
  if (target[k] === val) return;
  remember(merge ? 'field' + S.active + k : '');
  if (k === 'align' && l.align !== val && !horiz(l)) {
    const fact = (x) => (x === 'left' ? 0 : x === 'center' ? 0.5 : 1);
    l.x = clamp(Math.round((l.x + ((fact(val) - fact(l.align)) * layout(l).max) / 7.2) * 10) / 10, -50, 150);
  }
  if (k === 'fx' && (val === 'tape' || val === 'both')) S.tapeAir = val === 'both';
  if (k === 'seconds') {
    setDuration(val);
  } else if (k === 'finish') {
    if (!val) l.finish = 0;
    else placeClip(l, framesOf(l)[0], Math.round(val * fps()));
  } else if (k === 'delay') {
    const b = framesOf(l)[1];
    placeClip(l, Math.round(val * fps()), b);
  } else target[k] = val;
  if (['grid', 'soft', 'aa'].includes(k)) invalidate();
  else if (!Object.hasOwn(S, k) && !k.startsWith('crop')) cache.delete(l);
  if (k.startsWith('crop')) windowInfo();
  if (mode === 'fx') {
    updateProfiles();
    updateSummary();
  }
  if (['text', 'delay', 'finish', 'anim'].includes(k)) updateTimeline();
  if (k === 'bg') {
    files.forEach((a) => a.video && a.el.pause());
    if (val === 'media' && !S.media) $('localMedia').click();
  }
  if (['anim', 'trim', 'delay', 'bg', 'seconds', 'finish', 'loopVideo'].includes(k)) {
    pause();
    if (k === 'anim' || k === 'delay' || k === 'finish') previewPosition();
    else seekTo(frame);
  } else draw();
}
function syncInputs(key, el) {
  all(`[data-bind="${key}"],[data-hex="${key}"]`, panel).forEach((i) => {
    if (i !== el) i.value = value(key);
  });
  all(`[data-prop="${key}"]`, panel).forEach((b) =>
    b.classList.toggle('on', b.dataset.choice === value(key))
  );
}
function handleValue(e, commit) {
  const el = e.target,
    k = el.dataset.bind || el.dataset.hex;
  if (!k) return;
  if (el.type === 'number') {
    if (!commit) return;
    if (!Number.isFinite(el.valueAsNumber)) {
      pane();
      return;
    }
    const quantum = Number(el.step) || 1;
    el.value = clamp(
      +(Math.round(el.valueAsNumber / quantum) * quantum).toFixed(4),
      Number(el.min),
      Number(el.max)
    );
  }
  let v = el.value;
  if (el.dataset.hex) {
    if (!/^#?[0-9a-f]{6}$/i.test(v)) {
      if (commit) el.value = value(k);
      return;
    }
    v = '#' + v.replace('#', '').toLowerCase();
  }
  if (el.nodeName === 'SELECT' && !commit) return;
  setKey(k, v, el.nodeName !== 'SELECT');
  if (cropKeys.includes(k)) el.value = value(k);
  syncInputs(k, el);
  if ($('overflowNotice')) $('overflowNotice').hidden = !oversize();
  if (
    commit &&
    (el.nodeName === 'SELECT' || ['seconds', 'delay', 'finish', 'trim', 'borderSize'].includes(k))
  )
    pane();
}
panel.oninput = (e) => handleValue(e, false);
panel.onchange = (e) => {
  const el = e.target;
  if (el.id === 'tapeAir') {
    setKey('fx', el.checked ? 'both' : 'tape');
    pane();
    return;
  }
  if (el.id === 'showWindow') {
    showWindow = el.checked;
    windowInfo();
    return;
  }
  if (el.dataset.check) {
    setKey(el.dataset.check, el.checked);
    pane();
    return;
  }
  if (el.dataset.colors) {
    if (el.value) setKey(el.dataset.colors, el.value);
    pane();
    return;
  }
  if (e.target.id === 'layers') {
    selectTrack(+el.value, true);
    revealLane();
    return;
  }
  handleValue(e, true);
};
panel.onkeydown = (e) => {
  if (e.key === 'Enter' && e.target.nodeName === 'INPUT') {
    e.preventDefault();
    e.target.blur();
  }
};
panel.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const l = layer(),
    k = b.dataset.toggle,
    p = b.dataset.prop;
  if (b.dataset.standard || b.dataset.rate) {
    const id = b.dataset.standard || S['family' + b.dataset.rate];
    if (id !== S.system) selectSystem(id);
    return;
  }
  if (b.dataset.path) {
    const next = b.dataset.path === 'tape' && S.tapeAir ? 'both' : b.dataset.path;
    if (next !== S.fx) {
      setKey('fx', next);
      pane();
    }
    return;
  }
  if (k || p) {
    const keepFocus = (p === 'align' || p === 'anim') && b.matches(':focus-visible');
    setKey(k || p, k ? !value(k) : b.dataset.choice);
    pane();
    if (keepFocus) panel.querySelector(`[data-prop="${p}"][aria-pressed="true"]`)?.focus({ preventScroll: true });
    return;
  }
  if (b.dataset.anchor !== undefined) {
    anchorLayer(+b.dataset.anchor);
    return;
  }
  if (b.dataset.air) {
    remember();
    Object.assign(S, airProfiles[b.dataset.air]);
    pane();
    draw();
    return;
  }
  if (b.dataset.secam) {
    remember();
    Object.assign(S, secamProfiles[b.dataset.secam]);
    pane();
    draw();
    return;
  }
  if (b.dataset.tape) {
    remember();
    Object.assign(S, tapeProfiles[b.dataset.tape]);
    pane();
    draw();
    return;
  }
  switch (b.id) {
    case 'cropH':
    case 'cropV':
    case 'cropAll':
    case 'cropZero': {
      remember();
      const margins = {
        cropH: [0, 0, 8, 8],
        cropV: [5, 9, 0, 0],
        cropAll: [8, 8, 8, 8],
        cropZero: [0, 0, 0, 0],
      }[b.id];
      l.crop = true;
      cropKeys.forEach((k, i) => (l[k] = margins[i]));
      pane();
      draw();
      return;
    }
    case 'copyCrop': {
      remember();
      for (const item of S.items) for (const key of Object.keys(cropDefaults)) item[key] = l[key];
      draw();
      tip('@windowSettingsAppliedToAllLayers');
      return;
    }
    case 'shuffleLoss':
    case 'nextLoss': {
      const shuffle = b.id === 'shuffleLoss';
      if (shuffle) setKey('lossSeed', (Math.floor(S.lossSeed) + 1) & 65535);
      const target = shuffle ? lossStart(0) : nextLoss(frame);
      if (!S.tapeLevel) tip('Zwiększ siłę efektu taśmy, aby zobaczyć zanik.');
      else if (target >= count()) tip('@noDropoutInThisSceneMake');
      else {
        pause();
        seekTo(target);
      }
      return;
    }
    case 'blankVHS':
    case 'blankCentre':
      remember();
      Object.assign(S, b.id === 'blankVHS' ? vhsBlanking : centredBlanking(S.system));
      pane();
      draw();
      return;
    case 'profile-early':
    case 'profile-classic':
    case 'profile-late': {
      remember();
      [S.aa, S.grid, S.soft] = {
        'profile-early': [2, 2, 0],
        'profile-classic': [4, 1, 14],
        'profile-late': [16, 0, 38],
      }[b.id];
      break;
    }
    case 'fitWidth':
      fitWidth();
      return;
    case 'loadFont':
      $('localFont').click();
      return;
    case 'loadMedia':
      $('localMedia').click();
      return;
    case 'renameLayer':
      editName(true);
      return;
    case 'previewAnim':
      pause();
      seekTo(0);
      play();
      return;
    case 'endAuto':
      setKey('finish', 0);
      pane();
      return;
    case 'matchVideo':
      setKey('seconds', movie().duration - S.trim);
      pane();
      return;
    case 'smooth': {
      const needed = (Math.round(l.delay * fps()) + Math.ceil(travel(l) / 2) + 1) / fps();
      if (needed > 600) {
        tip('@thisTitleNeedsOver10Minutes');
        return;
      }
      remember();
      pause();
      l.finish = 0;
      setDuration(needed);
      previewPosition();
      break;
    }
    case 'delMedia':
      remember();
      pause();
      S.bg = 'color';
      S.bgColor = '#000000';
      S.media = '';
      break;
    case 'green':
    case 'blue':
      remember();
      pause();
      S.bg = 'color';
      S.bgColor = b.id === 'green' ? '#00ff00' : '#0000ff';
      S.fx = 'clean';
      S.sideBlanking = false;
      tip('Jednolite tło i czysty sygnał');
      break;
    case 'eye':
      remember();
      l.visible = !l.visible;
      break;
    case 'add':
    case 'copy': {
      if (S.items.length >= 16) {
        tip('Wykorzystano 16 warstw.');
        return;
      }
      remember();
      const n = S.items.length;
      const a =
        b.id === 'add'
          ? layers({
              text: 'Example text',
              name: 'Warstwa ' + (n + 1),
              size: 30,
              y: 50,
              colour: '#ffffff',
              italic: false,
            })
          : { ...l, name: layerName(l).slice(0, 25) + t(' · kopia'), y: l.y > 83 ? l.y - 10 : l.y + 10 };
      S.active = S.items.push(a) - 1;
      break;
    }
    case 'remove':
      if (S.items.length > 1) {
        remember();
        S.items.splice(S.active, 1);
        S.active = Math.max(0, S.active - 1);
      }
      break;
    default:
      return;
  }
  refresh();
  if (['add', 'copy'].includes(b.id)) {
    revealLane();
    previewPosition();
    highlight();
    const t = panel.querySelector('textarea');
    if (t) {
      t.focus({ preventScroll: true });
      t.select();
    }
  }
};
$('tabs').onclick = (e) => {
  const b = e.target.closest('button');
  if (b) {
    mode = b.dataset.tab;
    pane(true);
  }
};
$('presets').onclick = (e) => {
  const b = e.target.closest('.preset');
  if (!b) return;
  remember();
  pause();
  const sys = S.system;
  S.chosen = +b.dataset.index;
  S.items = template(S.chosen);
  S.active = 0;
  S.system = 'pal';
  switchSystem(sys);
  mode = 'text';
  if (layer().anim !== 'still') setDuration((travel(layer()) / 2 + 1) / fps());
  else setDuration(10);
  refresh(true);
  previewPosition();
  if (layer().anim !== 'still') tip('@previewingTheMidpointExportIncludesThe', 2200);
};
function selectSystem(id) {
  pause();
  remember();
  switchSystem(id);
  resizeScene(S.seconds);

  refresh();
  seekTo(frame);
}
$('undo').onclick = () => restore(historyBack, historyNext);
$('redo').onclick = () => restore(historyNext, historyBack);
function highlight() {
  const r = bounds[S.active],
    box = $('selection');
  if (!r || rendering || playing) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  Object.assign(box.style, {
    left: (100 * r.x) / 720 + '%',
    top: (100 * r.y) / spec().h + '%',
    width: (100 * r.w) / 720 + '%',
    height: (100 * r.h) / spec().h + '%',
  });
  clearTimeout(guideTimer);
  guideTimer = setTimeout(() => (box.hidden = true), 1050);
}
let drag = null;
function coords(e) {
  const r = out.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * 720, ((e.clientY - r.top) / r.height) * spec().h];
}
function hit(x, y) {
  for (let i = bounds.length - 1; i >= 0; i--) {
    const r = bounds[i];
    if (r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}
out.onpointerdown = (e) => {
  if (rendering || e.button !== 0) return;
  const [x, y] = coords(e),
    idx = hit(x, y);
  if (idx < 0) return;
  pause();
  selectTrack(idx);
  revealLane();
  drag = { x, y, sx: layer().x, sy: layer().y, moved: false };
  out.setPointerCapture(e.pointerId);
};
out.onpointermove = (e) => {
  const [x, y] = coords(e);
  out.style.cursor = drag ? 'grabbing' : hit(x, y) >= 0 ? 'grab' : 'default';
  if (!drag) return;
  if (!drag.moved) {
    if (Math.abs(x - drag.x) + Math.abs(y - drag.y) < 2) return;
    remember();
    drag.moved = true;
  }
  const l = layer();
  if (!horiz(l)) l.x = clamp(Math.round((drag.sx + (x - drag.x) / 7.2) * 10) / 10, -50, 150);
  if (!vert(l)) l.y = clamp(Math.round((drag.sy + ((y - drag.y) / spec().h) * 100) * 10) / 10, -50, 150);
  syncInputs('x');
  syncInputs('y');
  draw();
  highlight();
};
out.onpointerup =
  out.onpointercancel =
  out.onlostpointercapture =
    () => {
      drag = null;
      out.style.cursor = 'default';
    };
function seekTo(v) {
  frame = clamp(Math.round(v), 0, count() - 1);
  const mov = movie();
  if (mov && mov.readyState >= 1) {
    const t = secondsFor(mov, frame / fps());
    if (Math.abs(t - mov.currentTime) > 0.0001) mov.currentTime = t;
  }
  $('selection').hidden = true;
  clock();
  draw();
}
function pause() {
  const wasPlaying = playing;
  playing = false;
  cancelAnimationFrame(raf);
  movie()?.pause();
  if (wasPlaying) updateTimeline();
  setPlayIcon(false);
}
function startMovie(t = 0) {
  const m = movie();
  if (!m) return;
  m.currentTime = secondsFor(m, t);
  if (!S.loopVideo && t >= m.duration - S.trim) return;
  m.play().catch((err) => {
    if (err.name !== 'AbortError' && playing) tip('@theBrowserPausedTheVideoStart');
  });
}
function play() {
  if (rendering || playing) return;
  $('selection').hidden = true;
  if (frame >= count() - 1) frame = 0;
  playing = true;
  origin = performance.now() - (frame * 1000) / fps();
  setPlayIcon(true);
  startMovie(frame / fps());
  function tick(now) {
    if (!playing) return;
    let f = Math.max(0, Math.floor(((now - origin) * fps()) / 1000));
    if (f >= count()) {
      if (!loop) {
        frame = count() - 1;
        clock();
        draw();
        pause();
        return;
      }
      f = f % count();
      origin = now - (f * 1000) / fps();
      startMovie(f / fps());
    }
    if (f !== frame) {
      frame = f;
      const v = movie();
      if (v && v.readyState >= 2 && S.loopVideo && v.ended) startMovie(f / fps());
      clock();
      draw();
    }
    raf = requestAnimationFrame(tick);
  }
  draw();
  clock();
  raf = requestAnimationFrame(tick);
}
function step(n) {
  if (rendering) return;
  pause();
  seekTo(frame + n);
}
$('seek').oninput = (e) => {
  pause();
  seekTo(+e.target.value);
};
$('play').onclick = () => (playing ? pause() : play());
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
$('first').onclick = () => step(-count());
$('last').onclick = () => step(count());
$('repeat').onchange = () => {
  loop = $('repeat').checked;
};
$('safe').onchange = () => {
  $('guides').hidden = !$('safe').checked;
};
async function full() {
  const stage = $('stage');
  if (document.fullscreenElement) {
    await document.exitFullscreen();
    return;
  }
  if (stage.classList.contains('expanded')) {
    stage.classList.remove('expanded');
    return;
  }
  try {
    await stage.requestFullscreen();
  } catch {
    stage.classList.add('expanded');
  }
}
$('full').onclick = $('exitFull').onclick = full;
document.onkeydown = (e) => {
  if (dlg.open || rendering) return;
  if (e.key === 'Escape') {
    $('stage').classList.remove('expanded');
    menu(false);
    return;
  }
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
    e.preventDefault();
    $('save').click();
    return;
  }
  if (['TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
  if (e.altKey && e.key.startsWith('Arrow') && e.target.tagName !== 'INPUT') {
    e.preventDefault();
    pause();
    const l = layer(),
      v = e.key === 'ArrowLeft' || e.key === 'ArrowRight',
      k = v ? 'x' : 'y';
    if (v ? horiz(l) : vert(l)) return;
    const delta = ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 1;
    setKey(k, clamp(Math.round((l[k] + (delta * 100) / (v ? 720 : spec().h)) * 1000) / 1000, -50, 150), true);
    syncInputs(k);
    highlight();
    return;
  }
  if (e.altKey) return;
  if (e.key === ' ' && e.target.tagName === 'BUTTON' && e.target.id !== 'play') return;
  if (
    e.target.tagName === 'INPUT' &&
    (e.target.type !== 'range' || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
  )
    return;
  if (e.metaKey || e.ctrlKey) {
    if (e.key.toLowerCase() === 'z') {
      e.preventDefault();
      $(e.shiftKey ? 'redo' : 'undo').click();
    }
    return;
  }
  const id = {
    ' ': 'play',
    ArrowLeft: 'prev',
    ArrowRight: 'next',
    Home: 'first',
    End: 'last',
    g: 'safe',
    f: 'full',
    l: 'repeat',
  }[e.key];
  if (id) {
    e.preventDefault();
    $(id).click();
  }
};

function anchorLayer(code) {
  const l = layer(),
    d = layout(l),
    cx = code % 3,
    cy = Math.floor(code / 3);
  remember();
  if (!horiz(l)) {
    l.align = ['left', 'center', 'right'][cx];
    l.x = [10, 50, 90][cx];
  }
  if (!vert(l))
    l.y = clamp(
      Math.round([10 + (d.block * 50) / spec().h, 50, 90 - (d.block * 50) / spec().h][cy] * 10) / 10,
      -50,
      150
    );
  refresh();
  highlight();
}
