// A clip occupies [start, end) in frame units. finish=0 follows the scene end.
const laneRoot = $('lanes');
let laneGesture = null,
  lastTimeline = '';
function moveLayer(index, to) {
  to = clamp(to, 0, S.items.length - 1);
  if (to === index) return;
  remember();
  const [moved] = S.items.splice(index, 1);
  S.items.splice(to, 0, moved);
  S.active = to;
  refresh();
  highlight();
  revealLane();
}
function revealLane() {
  const row = laneRoot.querySelector('.current');
  if (!row) return;
  const dy = row.getBoundingClientRect().top - laneRoot.getBoundingClientRect().top;
  if (dy < 0) laneRoot.scrollTop += dy;
  if (dy + row.offsetHeight > laneRoot.clientHeight)
    laneRoot.scrollTop += dy + row.offsetHeight - laneRoot.clientHeight;
}
function laneUpdate(node, l, index) {
  const [a, b, n] = framesOf(l),
    bar = node.querySelector('.clip');
  node.classList.toggle('current', index === S.active);
  node.classList.toggle('muted', !l.visible);
  node
    .querySelector('.visibility')
    .setAttribute('aria-label', `${t(l.visible ? 'Ukryj' : 'Pokaż')} · ${layerName(l)}`);
  const label = `${layerName(l)} · ${timecode(a)} – ${timecode(b)}`;
  bar.style.left = (100 * a) / n + '%';
  bar.style.width = (100 * (b - a)) / n + '%';
  bar.title = label + ' · ' + t('Przeciągnij pasek lub jego krawędzie');
  bar.setAttribute('aria-label', label);
  bar.querySelector('.clipLabel').textContent = l.text.trim().replace(/\s+/g, ' ').slice(0, 125);
  node.querySelector('.name').textContent = layerName(l);
  node.querySelector('.name').title = layerName(l) + ' · ' + t('Wybierz warstwę');
  node.querySelector('.name').setAttribute('aria-pressed', String(index === S.active));
}
function updateTimeline() {
  const n = count(),
    total = S.items.length;
  $('timeline').style.setProperty('--pos', (100 * frame) / n + '%');
  $('seek').setAttribute('aria-valuetext', timecode(frame));
  if (laneGesture || (playing && lastTimeline)) return;
  const key = [lang, n, S.system, ...S.items.map((l) => +l.visible)].join('|');

  if (lastTimeline !== key) {
    const scroll = laneRoot.scrollTop;
    lastTimeline = key;
    $('ticks').innerHTML = Array.from(
      { length: 6 },
      (_, i) =>
        `<span>${n < fps() * 3 ? timecode(Math.round((n * i) / 5)).slice(3) : formatNum(+((n * i) / fps() / 5).toFixed(1)) + 's'}</span>`
    ).join('');
    laneRoot.innerHTML = S.items
      .map(
        (l, i) => `<div class="lane" data-index="${i}">
    <div class="laneTitle">
     <button class="reorder" title="${esc(t('Przeciągnij, aby zmienić kolejność'))}" aria-label="${esc(t('Kolejność warstwy'))} ${i + 1}">${icon('GripVertical')}</button>
     <button class="visibility" title="${esc(t(l.visible ? 'Ukryj' : 'Pokaż'))}">${icon(l.visible ? 'Eye' : 'EyeOff')}</button>
     <button class="name"></button>
    </div>
    <div class="slot">
     <div class="clip" tabindex="0" role="button"><i data-edge="start"></i><span class="clipLabel"></span><i data-edge="end"></i></div>
    </div>
   </div>`
      )
      .reverse()
      .join('');
    laneRoot.scrollTop = scroll;
  }
  for (const node of laneRoot.children) laneUpdate(node, S.items[+node.dataset.index], +node.dataset.index);
  $('raise').disabled = S.active === total - 1;
  $('lower').disabled = S.active === 0;
  $('newTrack').disabled = total >= 16;
  $('timeline').style.setProperty('--scrollbar', laneRoot.offsetWidth - laneRoot.clientWidth + 'px');
}
function selectTrack(i, goTo = false) {
  // A pointer press can precede the focused control's final change event.
  // Commit it while the inspector still belongs to the previous layer.
  const field = document.activeElement;
  if (panel.contains(field) && field.matches('textarea, input')) field.blur();
  S.active = i;
  lastMutation = '';
  if (!['text', 'motion', 'clip'].includes(mode)) mode = 'text';
  if (goTo) {
    const [a, b] = framesOf(layer());
    if (frame < a || frame >= b || !bounds[i]) seekTo(Math.floor((a + b) / 2));
  }
  pane();
  updateTimeline();
  highlight();
}
$('raise').onclick = () => moveLayer(S.active, S.active + 1);
$('lower').onclick = () => moveLayer(S.active, S.active - 1);
$('newTrack').onclick = () => {
  mode = 'text';
  pane();
  $('add').click();
  revealLane();
};
laneRoot.onclick = (e) => {
  const b = e.target.closest('button');
  if (!b || b.classList.contains('reorder')) return;
  pause();
  const i = +b.closest('.lane').dataset.index;
  // A visibility toggle must leave the inspector and playhead in place.
  // This also permits an A/B comparison at an individual dropout frame.
  if (b.classList.contains('visibility')) {
    remember();
    S.items[i].visible = !S.items[i].visible;
    refresh();
    return;
  }
  selectTrack(i, true);
};
laneRoot.onpointerdown = (e) => {
  if (e.button !== 0 || rendering || laneGesture) return;
  const node = e.target.closest('.lane'),
    slot = e.target.closest('.slot'),
    handle = e.target.closest('.reorder');
  if (!node || (!slot && !handle)) return;
  pause();
  const i = +node.dataset.index,
    l = S.items[i],
    bar = e.target.closest('.clip');
  selectTrack(i, !slot);
  const rect = node.querySelector('.slot').getBoundingClientRect();
  const pixelFrame = (x) => clamp(Math.round(((x - rect.left) * count()) / rect.width), 0, count() - 1);
  const kind = handle ? 'layer' : !bar ? 'seek' : e.target.dataset.edge || 'move';
  if (kind === 'seek') seekTo(pixelFrame(e.clientX));
  if (bar) {
    bar.focus({ preventScroll: true });
    if (!bounds[i]) seekTo(pixelFrame(e.clientX));
  }
  const [a, b, n] = framesOf(l);
  laneGesture = {
    node,
    i,
    l,
    kind,
    x: e.clientX,
    y: e.clientY,
    a,
    b,
    n,
    width: rect.width,
    pixelFrame,
    anchor: frame,
    changed: false,
    target: i,
  };
  laneRoot.setPointerCapture(e.pointerId);
  e.preventDefault();
};
laneRoot.onpointermove = (e) => {
  const g = laneGesture;
  if (!g) return;
  const { node, i, l, kind, a, b, n } = g;
  if (kind === 'seek') {
    seekTo(g.pixelFrame(e.clientX));
    return;
  }
  if (kind === 'layer') {
    const rect = laneRoot.getBoundingClientRect();
    if (e.clientY < rect.top + 9) laneRoot.scrollTop -= 10;
    if (e.clientY > rect.bottom - 9) laneRoot.scrollTop += 10;
    const hit = document
      .elementFromPoint(e.clientX, clamp(e.clientY, rect.top + 1, rect.bottom - 1))
      ?.closest('.lane');
    if (hit) {
      g.target = +hit.dataset.index;
      for (const row of laneRoot.children) row.classList.toggle('moveTarget', row === hit && row !== node);
    }
    return;
  }
  const dx = Math.round(((e.clientX - g.x) * n) / g.width);
  if (!dx && !g.changed) return;
  if (!g.changed) {
    remember();
    g.changed = true;
  }
  const start = kind === 'start' ? clamp(a + dx, 0, b - 1) : kind === 'end' ? a : clamp(a + dx, 0, n - b + a);
  const end = kind === 'start' ? b : kind === 'end' ? clamp(b + dx, a + 1, n) : start + b - a;
  placeClip(l, start, end);
  laneUpdate(node, l, i);
  seekTo(kind === 'start' ? start : kind === 'end' ? end - 1 : start + clamp(g.anchor - a, 0, b - a - 1));
  tip(`${layerName(l)}  ${timecode(start)} – ${timecode(end)}`, 1050);
};
function finishGesture(e) {
  const g = laneGesture;
  if (!g) return;
  laneGesture = null;
  for (const row of laneRoot.children) row.classList.remove('moveTarget');
  if (g.kind === 'layer' && g.target !== g.i && e.type !== 'pointercancel') moveLayer(g.i, g.target);
  else if (g.changed) {
    pane();
    updateTimeline();
    highlight();
  }
}
laneRoot.onpointerup = laneRoot.onpointercancel = laneRoot.onlostpointercapture = finishGesture;
laneRoot.onkeydown = (e) => {
  const b = e.target.closest('.clip,.reorder');
  if (!b) return;
  const i = +b.closest('.lane').dataset.index,
    l = S.items[i];
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(e.key)) return;
  e.preventDefault();
  e.stopPropagation();
  pause();
  selectTrack(i, true);
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    moveLayer(i, i + (e.key === 'ArrowUp' ? 1 : -1));
    laneRoot.querySelector('.current .clip')?.focus({ preventScroll: true });
    return;
  }
  if (e.key === 'Enter' || e.key === ' ') return;
  const [a, bEnd, n] = framesOf(l);
  const delta = e.key === 'ArrowLeft' ? -1 : 1;
  remember('timing' + i);
  if (e.shiftKey) placeClip(l, a, bEnd + delta);
  else if (e.altKey) placeClip(l, clamp(a + delta, 0, bEnd - 1), bEnd);
  else {
    const d = clamp(delta, -a, n - bEnd);
    placeClip(l, a + d, bEnd + d);
  }
  pane();
  updateTimeline();
  draw();
};
